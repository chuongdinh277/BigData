"""Hằng số dùng chung, đọc từ contracts/gold_schema_<task>.json để không lệch với Gold.

Bài toán chọn bằng biến môi trường HG_TASK = p1 (mặc định) | p2 | p3, ví dụ:
    HG_TASK=p2 python -m ml.trust.run --gold s3://.../gold/p2/v1/ --split ...
"""
import json
import os
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
TASK = os.environ.get("HG_TASK", "p1").lower()
if TASK not in ("p1", "p2", "p3"):
    raise ValueError(f"HG_TASK phải là p1, p2 hoặc p3 (đang là {TASK!r})")
SCHEMA = json.loads((REPO_ROOT / "contracts" / f"gold_schema_{TASK}.json").read_text(encoding="utf-8"))

# Bucket S3 của nhóm; đổi bằng HG_BUCKET khi chạy trên tài khoản AWS khác (tên bucket là duy nhất toàn cầu)
DEFAULT_BUCKET = "heartguard-mimic-group11"
BUCKET = os.environ.get("HG_BUCKET", DEFAULT_BUCKET)


# Chạy trên máy cá nhân, không AWS: HG_DATA_ROOT=/home/<user>/hg-data (thư mục có bronze/, silver/, processed/,
# gold/, splits/, model-artifacts/ giống hệt cấu trúc bucket). Mọi đường dẫn s3(a)://<bucket>/... đổi sang thư mục này.
DATA_ROOT = (os.environ.get("HG_DATA_ROOT") or "").rstrip("/") or None


def data_root() -> str:
    """Gốc dữ liệu đang dùng: thư mục cục bộ (HG_DATA_ROOT) hoặc s3://<bucket>."""
    return DATA_ROOT or f"s3://{BUCKET}"


def bucket_path(path: str) -> str:
    """Đổi đường dẫn s3(a)://<bucket mặc định>/... sang bucket đang dùng (HG_BUCKET) hoặc HG_DATA_ROOT."""
    if not isinstance(path, str):
        return path
    for b in {DEFAULT_BUCKET, BUCKET}:
        for pre in ("s3a://", "s3://"):
            if DATA_ROOT and path.startswith(f"{pre}{b}/"):
                return DATA_ROOT + path[len(f"{pre}{b}"):]
    return path.replace(f"//{DEFAULT_BUCKET}/", f"//{BUCKET}/")


def is_real_data(path) -> bool:
    """Đường dẫn trỏ tới dữ liệu MIMIC thật: trên S3, hoặc nằm dưới HG_DATA_ROOT."""
    if os.environ.get("HG_SMOKE") == "1":   # tools/local/smoke_test.sh: MIMIC giả đặt trong HG_DATA_ROOT
        return False
    p = str(path)
    if p.startswith(("s3://", "s3a://")):
        return True
    if DATA_ROOT:
        try:
            return Path(p).resolve().is_relative_to(Path(DATA_ROOT).resolve())
        except OSError:
            return False
    return False


SEED = 42
RATIOS = (0.70, 0.15, 0.15)            # train / validation / test, chia theo bệnh nhân
LABEL = SCHEMA["label"]                 # label_mortality | label_readmit30 | label_mort90
GROUP_KEY = SCHEMA["group_key"]         # subject_id

ID_COLUMNS = [c["name"] for c in SCHEMA["id_columns"]]
SUBGROUP_COLUMNS = [c["name"] for c in SCHEMA["subgroup_only_columns"]]
# Không bao giờ đưa vào mô hình: định danh, thời gian, nhãn, cột chỉ dùng đánh giá nhóm con.
NON_FEATURE_COLUMNS = set(ID_COLUMNS) | set(SUBGROUP_COLUMNS) | {LABEL}

RESULT_COLUMNS = [
    "case_id", "member", "strategy", "model", "params", "data_version", "split_seed",
    "roc_auc", "pr_auc", "positive_rate", "f1", "threshold", "brier", "seconds", "note",
]


def locked_split_sha256(task: str = TASK) -> str | None:
    """Mã băm bản chia tập đã khóa của bài toán, đọc từ configs/splits.yaml (một nguồn duy nhất)."""
    import yaml
    cfg = yaml.safe_load((REPO_ROOT / "configs" / "splits.yaml").read_text(encoding="utf-8"))
    return (cfg.get(task) or {}).get("sha256")


def split_manifest_path(task: str = TASK) -> str | None:
    import yaml
    cfg = yaml.safe_load((REPO_ROOT / "configs" / "splits.yaml").read_text(encoding="utf-8"))
    return bucket_path((cfg.get(task) or {}).get("manifest"))
