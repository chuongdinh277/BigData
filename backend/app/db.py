"""Kết nối CSDL ứng dụng (PostgreSQL) và 4 bảng: dự đoán, hàng đợi review, nhật ký review, kết cục thật.

Chỉ lưu ca demo/giả lập đã khử định danh. KHÔNG lưu dữ liệu MIMIC thật (DUA PhysioNet).
"""
from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import JSON, DateTime, Float, ForeignKey, Integer, String, Text, create_engine, event
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, sessionmaker

from .config import settings


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class Prediction(Base):
    __tablename__ = "predictions"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    case_id: Mapped[str] = mapped_column(String(64), index=True)
    task: Mapped[str] = mapped_column(String(4), index=True)
    model_version: Mapped[str] = mapped_column(String(128))
    features_json: Mapped[dict] = mapped_column(JSON)
    probability: Mapped[float] = mapped_column(Float)
    calibrated_probability: Mapped[float] = mapped_column(Float)
    uncertainty_std: Mapped[float] = mapped_column(Float)
    risk_level: Mapped[str] = mapped_column(String(8), index=True)
    review_flag: Mapped[int] = mapped_column(Integer, default=0)
    result_json: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, index=True)
    review: Mapped["Review | None"] = relationship(back_populates="prediction", uselist=False)
    outcome: Mapped["PredictionOutcome | None"] = relationship(back_populates="prediction", uselist=False)


class Review(Base):
    __tablename__ = "reviews"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    prediction_id: Mapped[int] = mapped_column(ForeignKey("predictions.id"), unique=True)
    trigger_reasons: Mapped[list] = mapped_column(JSON)
    priority: Mapped[int] = mapped_column(Integer, index=True)
    status: Mapped[str] = mapped_column(String(16), default="PENDING", index=True)
    reviewer: Mapped[str | None] = mapped_column(String(64), nullable=True)
    decision: Mapped[str | None] = mapped_column(String(16), nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    prediction: Mapped[Prediction] = relationship(back_populates="review")
    events: Mapped[list["ReviewAudit"]] = relationship(back_populates="review", order_by="ReviewAudit.id")


class ReviewAudit(Base):
    """Nhật ký bất biến: mỗi lần đổi trạng thái thêm MỘT dòng, không bao giờ sửa/xóa."""
    __tablename__ = "review_audit"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    review_id: Mapped[int] = mapped_column(ForeignKey("reviews.id"), index=True)
    old_status: Mapped[str | None] = mapped_column(String(16), nullable=True)
    new_status: Mapped[str] = mapped_column(String(16))
    actor: Mapped[str] = mapped_column(String(64))
    decision: Mapped[str | None] = mapped_column(String(16), nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
    review: Mapped[Review] = relationship(back_populates="events")


class PredictionOutcome(Base):
    """Kết cục THẬT của một dự đoán, ghi khi biết (P1: lúc ra viện; P2: sau 30 ngày; P3: sau 90 ngày).

    Bảng riêng (không thêm cột vào `predictions`) để CSDL đã có chỉ cần create_all, và để tách rõ
    "mô hình nói gì lúc dự đoán" với "điều gì đã xảy ra sau đó". Dùng cho giám sát drift mô hình.
    """
    __tablename__ = "prediction_outcomes"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    prediction_id: Mapped[int] = mapped_column(ForeignKey("predictions.id"), unique=True, index=True)
    label: Mapped[int] = mapped_column(Integer)
    recorded_by: Mapped[str] = mapped_column(String(64))
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    prediction: Mapped[Prediction] = relationship(back_populates="outcome")


@event.listens_for(ReviewAudit, "before_update")
@event.listens_for(ReviewAudit, "before_delete")
def _audit_is_append_only(*_args):
    raise PermissionError("review_audit chỉ được thêm dòng, không được sửa/xóa")


# Chặn ở tầng CSDL (kể cả SQL viết tay, không qua ORM): trigger từ chối UPDATE/DELETE trên review_audit
_AUDIT_TRIGGERS = {
    "sqlite": [
        "CREATE TRIGGER IF NOT EXISTS review_audit_no_update BEFORE UPDATE ON review_audit "
        "BEGIN SELECT RAISE(ABORT, 'review_audit append-only'); END",
        "CREATE TRIGGER IF NOT EXISTS review_audit_no_delete BEFORE DELETE ON review_audit "
        "BEGIN SELECT RAISE(ABORT, 'review_audit append-only'); END",
    ],
    "postgresql": [
        "CREATE OR REPLACE FUNCTION review_audit_append_only() RETURNS trigger AS $$ "
        "BEGIN RAISE EXCEPTION 'review_audit append-only'; END; $$ LANGUAGE plpgsql",
        "DROP TRIGGER IF EXISTS review_audit_no_change ON review_audit",
        "CREATE TRIGGER review_audit_no_change BEFORE UPDATE OR DELETE ON review_audit "
        "FOR EACH ROW EXECUTE FUNCTION review_audit_append_only()",
    ],
}


_kw = {"connect_args": {"check_same_thread": False}} if settings.database_url.startswith("sqlite") else {"pool_pre_ping": True}
engine = create_engine(settings.database_url, **_kw)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def init_db() -> None:
    if settings.database_url.startswith("sqlite"):
        from pathlib import Path
        Path(settings.database_url.removeprefix("sqlite:///")).parent.mkdir(parents=True, exist_ok=True)
    stmts = _AUDIT_TRIGGERS.get(engine.dialect.name, [])
    if engine.dialect.name != "postgresql":
        Base.metadata.create_all(engine)
        if stmts:
            with engine.begin() as conn:
                for sql in stmts:
                    conn.exec_driver_sql(sql)
        return
    # Nhiều worker uvicorn khởi động cùng lúc: tạo bảng/trigger đồng thời gây "tuple concurrently updated".
    # Khoá advisory theo giao dịch → các worker tạo lần lượt (khoá tự nhả khi commit).
    with engine.begin() as conn:
        conn.exec_driver_sql("SELECT pg_advisory_xact_lock(724311)")
        Base.metadata.create_all(conn)
        for sql in stmts:
            conn.exec_driver_sql(sql)


def get_session():
    s = SessionLocal()
    try:
        yield s
    finally:
        s.close()
