"""Nhật ký giám sát DEMO: chạy đúng cổng giám sát của pipeline (observability/gate.py) trên các lô Gold GIẢ.

    python tools/observability_demo.py        # → artifacts/demo_observability/{p1,p2,p3}.json

Trang quản trị "Giám sát dữ liệu" dùng các tệp này khi chưa có lượt chạy thật trong results/observability/pipeline/
và ghi rõ nhãn DEMO. Mỗi bài toán có một lô làm mốc, vài lô sạch và vài lô bị gài sự cố đã biết trước.
"""
from __future__ import annotations

import shutil
import sys
import tempfile
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from observability import gate  # noqa: E402
from observability.contract import Contract  # noqa: E402
from observability.simulate import SCENARIOS, clean_batch  # noqa: E402

OUT = ROOT / "artifacts/demo_observability"
PLAN = {"p1": [None, None, "unit_change", None, "partial_load", None],
        "p2": [None, None, "source_missing"],
        "p3": [None, None, None]}


def main(out: Path = OUT, rows: int = 1500, slos: dict | None = None) -> None:
    inject = {s.name: s.fn for s in SCENARIOS}
    shutil.rmtree(out, ignore_errors=True)
    with tempfile.TemporaryDirectory() as tmp:
        for task, plan in PLAN.items():
            contract, store = Contract.load(task), gate.JsonStore(Path(tmp) / task)
            for k, name in enumerate(plan):
                df, man, _ = clean_batch(contract, k, 11, rows)
                if name:
                    df, man = inject[name](df, man, np.random.default_rng(k))
                res = gate.assess(df, task=task, store=store, steps=man["steps"], stage_rows=man["stage_rows"],
                                  version="demo", slos=slos)
                gate.finalize(res, store=store, key=task, published=not res["blocked"], quality_status="PASSED",
                              public_dir=out)


if __name__ == "__main__":
    main()
