"""Phân quyền hai cổng: cổng NGƯỜI DÙNG (dự đoán, giải thích) mở; cổng QUẢN TRỊ (hàng đợi review chứa đầu vào
ca bệnh, nhật ký kiểm toán, danh mục mô hình, cấu hình) cần khoá trong header `X-Admin-Token`.

Hai loại khoá:
- REVIEWER_TOKENS="ha:khoa1,chuong:khoa2": khoá riêng từng người duyệt → danh tính `reviewer:<tên>`; nhật ký review
  ghi đúng tên này (người duyệt không thể ghi thay người khác).
- ADMIN_TOKEN: khoá chung → danh tính `admin`; tên người duyệt khi đó do client gửi, nhật ký ghi kèm "[tự khai]".
Cả hai đều trống (máy cá nhân, test) thì không khoá, và /admin/whoami báo rõ điều đó. Đây vẫn là kiểm soát truy cập
tối thiểu cho nguyên mẫu nghiên cứu, không thay cho đăng nhập SSO của bệnh viện.
"""
from __future__ import annotations

import hmac

from fastapi import Header, HTTPException

from .config import settings

UNLOCKED = "admin (chưa bật khoá)"


def _eq(a: str, b: str) -> bool:
    return hmac.compare_digest(a.encode(), b.encode())


def auth_enabled() -> bool:
    return bool(settings.admin_token or settings.reviewer_tokens)


def require_admin(x_admin_token: str | None = Header(default=None)) -> str:
    if not auth_enabled():
        return UNLOCKED
    if x_admin_token:
        for name, tok in settings.reviewer_tokens.items():   # duyệt hết để thời gian không lộ vị trí khoá
            if _eq(x_admin_token, tok):
                return f"reviewer:{name}"
        if settings.admin_token and _eq(x_admin_token, settings.admin_token):
            return "admin"
    raise HTTPException(401, "Cần khoá quản trị hợp lệ (header X-Admin-Token)")


def optional_admin(x_admin_token: str | None = Header(default=None)) -> bool:
    """Như require_admin nhưng không chặn: True nếu người gọi có quyền quản trị (hoặc máy chủ chưa bật khoá).
    Dùng cho endpoint mở cho cổng người dùng nhưng chỉ trả phần nhạy cảm (đầu vào ca bệnh) cho quản trị."""
    try:
        require_admin(x_admin_token)
        return True
    except HTTPException:
        return False


def audit_actor(identity: str, claimed: str) -> str:
    """Tên ghi vào nhật ký: tên đã xác thực nếu có khoá riêng, ngược lại là tên tự khai được đánh dấu."""
    if identity.startswith("reviewer:"):
        return identity.split(":", 1)[1][:64]
    return f"[tự khai] {claimed}"[:64]
