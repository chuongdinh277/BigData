"""Bảng điểm lâm sàng phải khớp bài gốc (đối chiếu: Hà, 28/11/2026).

GWTG-HF: Peterson 2010 Hình 2 · HOSPITAL: Donzé 2013 Bảng 3 · LACE: van Walraven 2010 Bảng 3.
"""
from __future__ import annotations

import numpy as np
import pandas as pd
import pytest

from ml.baselines import gwtg_hf, hospital_score, lace_score

BASE = {"age": 15, "bun_first": 5, "sodium_first": 145, "hx_copd": 0, "race_group": "BLACK",
        "sbp_min": 250, "hr_mean": 60}


def _gwtg_points(field: str, values: list, reduced: bool = True) -> list[float]:
    df = pd.DataFrame([{**BASE, field: v} for v in values])
    return gwtg_hf(df, reduced=reduced).tolist()


@pytest.mark.parametrize("field, values, points", [
    ("sodium_first", [130, 131, 133, 134, 136, 137, 138, 139], [4, 3, 3, 2, 2, 1, 1, 0]),
    ("bun_first", [9, 10, 19, 50, 59, 140, 149, 150, 300], [0, 2, 2, 9, 9, 27, 27, 28, 28]),
    ("age", [19, 20, 59, 60, 89, 90, 109, 110], [0, 3, 11, 14, 19, 22, 25, 28]),
    ("race_group", ["BLACK", "WHITE", "ASIAN", "HISPANIC", "OTHER"], [0, 3, 3, 3, 3]),
    ("hx_copd", [0, 1], [0, 2]),
])
def test_gwtg_table(field, values, points):
    assert _gwtg_points(field, values) == points


def test_gwtg_sbp_hr_and_missing():
    sbp = _gwtg_points("sbp_min", [49, 50, 59, 60, 199, 200], reduced=False)
    assert np.isnan(sbp[0]) and sbp[1:] == [28, 28, 26, 2, 0]   # SBP < 50 ngoài bảng gốc → không chấm
    assert _gwtg_points("hr_mean", [79, 80, 84, 85, 104, 105], reduced=False) == [0, 1, 1, 3, 6, 8]
    assert np.isnan(_gwtg_points("race_group", ["UNKNOWN"])[0])   # chủng tộc không rõ → thiếu
    assert np.isnan(_gwtg_points("bun_first", [np.nan])[0])


def _hospital(**kw) -> float:
    row = {"hemoglobin_last": 13, "sodium_last": 140, "admission_type_group": "ELECTIVE",
           "n_prior_adm_365d": 0, "los_days": 1, **kw}
    return float(hospital_score(pd.DataFrame([row])).iloc[0])


def test_hospital_table():
    assert _hospital() == 0
    assert _hospital(hemoglobin_last=11.9) == 1 and _hospital(hemoglobin_last=12) == 0
    assert _hospital(sodium_last=134.9) == 1 and _hospital(sodium_last=135) == 0
    assert _hospital(admission_type_group="EMERGENCY") == 1
    assert [_hospital(n_prior_adm_365d=k) for k in (0, 1, 2, 5, 6)] == [0, 0, 2, 2, 5]
    assert _hospital(los_days=4.9) == 0 and _hospital(los_days=5) == 2
    assert np.isnan(_hospital(hemoglobin_last=np.nan))           # không thay bằng Hb thấp nhất
    assert np.isnan(_hospital(admission_type_group="UNKNOWN"))


def _lace(**kw) -> float:
    row = {"los_days": 0.5, "admission_type_group": "ELECTIVE", "n_prior_adm_365d": 0, "dx_ckd": 0, "dx_copd": 0, **kw}
    return float(lace_score(pd.DataFrame([row])).iloc[0])


def test_lace_table():
    assert [_lace(los_days=d) for d in (0.5, 1, 2, 3, 4, 6, 7, 13, 14)] == [0, 1, 2, 3, 4, 4, 5, 5, 7]
    assert _lace(admission_type_group="URGENT") == 3
    assert _lace(dx_ckd=1) == 1 and _lace(dx_ckd=1, dx_copd=1) == 2
    assert [_lace(n_prior_adm_365d=k) for k in (0, 3, 4, 9)] == [0, 3, 4, 4]
    assert np.isnan(_lace(dx_ckd=np.nan))
