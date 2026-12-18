"""Hợp đồng Gold + nguồn gốc từng cột: cột nào sinh từ bảng nguồn nào, ở tầng nào của pipeline."""
from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]

# Tầng pipeline theo thứ tự xuôi dòng; chẩn đoán tìm tầng đầu tiên có dấu hiệu lệch.
STAGES = ["bronze", "silver", "cohort", "features", "gold"]


@dataclass
class Contract:
    task: str
    columns: dict[str, str]                       # tên cột → kiểu khai báo (long, int, double, string, timestamp)
    label: str
    primary_key: list[str]
    forbidden: list[str]
    features: list[str]
    ranges: dict[str, tuple[float, float]] = field(default_factory=dict)
    source: dict[str, str] = field(default_factory=dict)   # cột → bảng nguồn MIMIC-IV
    family: dict[str, str] = field(default_factory=dict)   # cột → họ đặc trưng (creatinine, hr, hx_...)

    @classmethod
    def load(cls, task: str = "p1") -> "Contract":
        c = json.loads((ROOT / f"contracts/gold_schema_{task}.json").read_text(encoding="utf-8"))
        cols: dict[str, str] = {}
        for grp in ("id_columns", "label_columns", "subgroup_only_columns"):
            cols.update({x["name"]: x["type"] for x in c[grp]})
        fc = c["feature_columns"]
        feats: list[str] = []
        source: dict[str, str] = {}
        family: dict[str, str] = {}
        for grp in ("demographic_admission", "history", "stay", "vitals_icu"):
            for x in fc.get(grp, []):
                cols[x["name"]] = x["type"]
                feats.append(x["name"])
                n = x["name"]
                if grp == "vitals_icu":
                    source[n], family[n] = "chartevents", n.split("_")[0]
                elif n.startswith("omr_"):
                    source[n], family[n] = "omr", n
                elif n.startswith(("hx_", "n_prior", "first_adm", "days_since")):
                    source[n], family[n] = "admissions+diagnoses_icd", "history"
                elif n.startswith("dx_") or n == "n_diagnoses":
                    source[n], family[n] = "diagnoses_icd", "diagnoses"
                else:
                    source[n], family[n] = "admissions+patients", n
        for lab in fc["labs"]["items"]:
            for suf, typ in fc["labs"]["suffixes"].items():
                cols[lab + suf] = typ
                feats.append(lab + suf)
                source[lab + suf], family[lab + suf] = "labevents", lab
        for x in fc["labs"]["extra"]:
            cols[x["name"]] = x["type"]
            feats.append(x["name"])
            source[x["name"]], family[x["name"]] = "labevents", "lab_count"
        items = yaml.safe_load((ROOT / "configs/feature_items.yaml").read_text(encoding="utf-8"))
        ranges = {}
        for lab, spec in items["labs"].items():
            for suf in ("_first", "_min", "_max", "_last"):
                if lab + suf in cols:
                    ranges[lab + suf] = tuple(spec["valid_range"])
        for spec in items["vitals"].values():
            for col in spec["feature_columns"]:
                if col in cols:
                    ranges[col] = tuple(spec["valid_range"])
        return cls(task=task, columns=cols, label=c["label"], primary_key=c["primary_key"],
                   forbidden=c.get("forbidden_columns", []), features=feats, ranges=ranges,
                   source=source, family=family)

    def numeric(self) -> list[str]:
        return [c for c, t in self.columns.items() if t in ("double", "int", "long") and c not in self.primary_key
                and c not in ("subject_id",)]

    def categorical(self) -> list[str]:
        return [c for c, t in self.columns.items() if t == "string"]


def tasks_using(column: str) -> list[str]:
    """Các bài toán có cột này trong hợp đồng — dùng để ước tính tác động xuôi dòng."""
    out = []
    for t in ("p1", "p2", "p3"):
        if column in Contract.load(t).columns:
            out.append(t.upper())
    return out
