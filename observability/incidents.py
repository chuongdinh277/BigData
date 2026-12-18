"""Nhật ký sự cố: mốc xảy ra, phát hiện, chẩn đoán → MTTD (Mean Time To Detect) và MTTDiag (Mean Time To Diagnose)."""
from __future__ import annotations

from dataclasses import asdict, dataclass, field

import numpy as np
import pandas as pd


@dataclass
class Incident:
    incident_id: str
    scenario: str
    true_cause: str
    occurred_at: pd.Timestamp
    detected_at: pd.Timestamp | None = None
    diagnosed_at: pd.Timestamp | None = None
    detect_check: str | None = None
    top_causes: list[str] = field(default_factory=list)
    impact: dict | None = None
    remediation: list[str] = field(default_factory=list)

    @property
    def ttd_min(self) -> float | None:
        return None if self.detected_at is None else (self.detected_at - self.occurred_at).total_seconds() / 60

    @property
    def ttdiag_min(self) -> float | None:
        if self.detected_at is None or self.diagnosed_at is None:
            return None
        return (self.diagnosed_at - self.detected_at).total_seconds() / 60

    @property
    def correct_top1(self) -> bool:
        return bool(self.top_causes) and self.top_causes[0] == self.true_cause

    @property
    def correct_top3(self) -> bool:
        return self.true_cause in self.top_causes[:3]

    def to_dict(self) -> dict:
        d = asdict(self)
        for k in ("occurred_at", "detected_at", "diagnosed_at"):
            d[k] = None if d[k] is None else pd.Timestamp(d[k]).isoformat()
        d.update(ttd_min=self.ttd_min, ttdiag_min=self.ttdiag_min, correct_top1=self.correct_top1,
                 correct_top3=self.correct_top3)
        return d


class IncidentLog:
    def __init__(self):
        self.items: list[Incident] = []

    def add(self, inc: Incident) -> Incident:
        self.items.append(inc)
        return inc

    def summary(self, by: str | None = "scenario") -> pd.DataFrame:
        rows = [i.to_dict() for i in self.items]
        df = pd.DataFrame(rows)
        if df.empty:
            return df

        def agg(g):
            det = g["ttd_min"].notna()
            return pd.Series({
                "n": len(g), "detected": float(det.mean()),
                "mttd_min": float(g.loc[det, "ttd_min"].mean()) if det.any() else np.nan,
                "p90_ttd_min": float(g.loc[det, "ttd_min"].quantile(.9)) if det.any() else np.nan,
                "mttdiag_s": float(g.loc[det, "ttdiag_min"].mean() * 60) if det.any() else np.nan,
                "top1": float(g.loc[det, "correct_top1"].mean()) if det.any() else np.nan,
                "top3": float(g.loc[det, "correct_top3"].mean()) if det.any() else np.nan,
            })
        if by:
            return df.groupby(by).apply(agg, include_groups=False).reset_index()
        return agg(df).to_frame().T
