"""Chế độ chạy trên máy cá nhân (HG_DATA_ROOT): mọi đường dẫn bucket đổi sang thư mục cục bộ, không cần AWS."""
import importlib
import json
import subprocess
import sys
from pathlib import Path

import pandas as pd
import pytest

REPO = Path(__file__).resolve().parents[1]


@pytest.fixture(autouse=True)
def _restore_config():
    yield
    import os
    import ml.common.config as cfg
    saved = {k: os.environ.pop(k) for k in ("HG_DATA_ROOT", "HG_BUCKET", "HG_SMOKE") if k in os.environ}
    importlib.reload(cfg)   # các test khác thấy lại cấu hình mặc định
    os.environ.update(saved)


def _reload_config(monkeypatch, **env):
    for k in ("HG_DATA_ROOT", "HG_BUCKET", "HG_SMOKE"):
        monkeypatch.delenv(k, raising=False)
    for k, v in env.items():
        monkeypatch.setenv(k, v)
    import ml.common.config as cfg
    return importlib.reload(cfg)


def test_bucket_path_maps_to_local_root(monkeypatch, tmp_path):
    cfg = _reload_config(monkeypatch, HG_DATA_ROOT=str(tmp_path) + "/")
    root = str(tmp_path)
    assert cfg.data_root() == root
    assert cfg.bucket_path("s3://heartguard-mimic-group11/gold/p1/v1/") == f"{root}/gold/p1/v1/"
    assert cfg.bucket_path("s3a://heartguard-mimic-group11/splits/p1/v1/x.json") == f"{root}/splits/p1/v1/x.json"
    assert cfg.is_real_data(f"{root}/gold/p1/v1_1/")
    assert not cfg.is_real_data(str(REPO / "sample_data/gold_p1_fake.csv"))
    monkeypatch.setenv("HG_SMOKE", "1")
    assert not cfg.is_real_data(f"{root}/gold/p1/v1_1/")


def test_bucket_path_unchanged_without_root(monkeypatch):
    cfg = _reload_config(monkeypatch)
    assert cfg.data_root() == "s3://heartguard-mimic-group11"
    assert cfg.bucket_path("s3://heartguard-mimic-group11/gold/") == "s3://heartguard-mimic-group11/gold/"
    assert cfg.is_real_data("s3://heartguard-mimic-group11/gold/p1/v1/")
    cfg = _reload_config(monkeypatch, HG_BUCKET="other-bucket")
    assert cfg.bucket_path("s3://heartguard-mimic-group11/gold/") == "s3://other-bucket/gold/"


def test_load_yaml_rewrites_paths(monkeypatch, tmp_path):
    pytest.importorskip("pyspark")
    from data_spark.common.io import load_yaml
    monkeypatch.setenv("HG_DATA_ROOT", str(tmp_path))
    paths = load_yaml("configs/data.yaml")["paths"]
    assert all(str(v).startswith(str(tmp_path)) for v in paths.values()), paths
    assert paths["bronze"] == f"{tmp_path}/bronze/mimiciv/3.1"


def test_upload_bundle_copies_locally(tmp_path):
    from trustworthy_ai.bundle import upload_bundle
    src = tmp_path / "bundle"
    src.mkdir()
    (src / "a.json").write_text("{}", encoding="utf-8")
    dest = tmp_path / "root" / "model-artifacts" / "p1" / "v"
    upload_bundle(src, str(dest) + "/")
    assert (dest / "a.json").read_text(encoding="utf-8") == "{}"


def test_split_check_locked_rejects_and_does_not_write(tmp_path):
    gold = tmp_path / "gold.csv"
    subprocess.run([sys.executable, str(REPO / "tools/make_synthetic_gold.py"), "--rows", "400", "--out", str(gold)],
                   check=True, capture_output=True)
    out = tmp_path / "split.json"
    r = subprocess.run([sys.executable, "-m", "ml.common.split", "--gold", str(gold), "--out", str(out), "--check-locked"],
                       cwd=REPO, capture_output=True, text=True, env={**__import__("os").environ, "HG_TASK": "p1"})
    assert r.returncode != 0 and "khác bản đã khóa" in r.stderr
    assert not out.exists()
    r = subprocess.run([sys.executable, "-m", "ml.common.split", "--gold", str(gold), "--out", str(out)],
                       cwd=REPO, capture_output=True, text=True)
    assert r.returncode == 0 and json.loads(out.read_text(encoding="utf-8"))["sha256"]
    assert len(pd.read_csv(gold)) == 400
