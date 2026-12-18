"""Spark thật cho kiểm thử quality/leakage; không truy cập S3."""
import os
import sys

import pytest


def _short(path):
    """Đường dẫn 8.3 thuần ASCII: script .cmd của Spark làm hỏng ký tự như 'Dự Án'."""
    import ctypes
    buf = ctypes.create_unicode_buffer(1024)
    n = ctypes.windll.kernel32.GetShortPathNameW(str(path), buf, len(buf))
    return buf.value if 0 < n < len(buf) else str(path)


def _windows_spark_env():
    import importlib.util
    spec = importlib.util.find_spec("pyspark")
    if spec is None:
        return
    spark_home = os.path.dirname(spec.origin)
    os.environ.setdefault("SPARK_HOME", _short(spark_home))
    os.environ.setdefault("PYSPARK_PYTHON", _short(sys.executable))
    os.environ.setdefault("PYSPARK_DRIVER_PYTHON", os.environ["PYSPARK_PYTHON"])
    shim = _short(os.path.join(os.path.dirname(__file__), "spark_win"))
    os.environ["PYTHONPATH"] = os.pathsep.join(p for p in (shim, os.environ.get("PYTHONPATH")) if p)


# Đặt ở mức module để cả tiến trình con (test_local_mode, test_pipeline_runner) kế thừa.
if sys.platform == "win32":
    _windows_spark_env()


@pytest.fixture(scope="session")
def spark():
    from pyspark.sql import SparkSession

    os.environ.setdefault("PYSPARK_PYTHON", sys.executable)
    os.environ.setdefault("SPARK_LOCAL_IP", "127.0.0.1")
    session = (SparkSession.builder.master("local[2]").appName("quality-tests")
               .config("spark.sql.shuffle.partitions", "2")
               .config("spark.sql.session.timeZone", "UTC")
               .config("spark.ui.enabled", "false").getOrCreate())
    session.sparkContext.setLogLevel("ERROR")
    yield session
    session.stop()
