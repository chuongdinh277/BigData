"""Biên dịch đầy đủ một tài liệu LaTeX rồi lưu .aux/.bbl/.toc... vào cache/ để Overleaf chỉ cần một lượt (xem latexmkrc).

    python tools/latex_cache.py report
    python tools/latex_cache.py docs/dac_ta_giai_phap
"""
import shutil
import subprocess
import sys
from pathlib import Path

src = Path(sys.argv[1])
subprocess.run(["latexmk", "-pdf", "-interaction=batchmode", "main.tex"], cwd=src, check=True)
cache = src / "cache"
cache.mkdir(exist_ok=True)
for ext in ("aux", "bbl", "out", "toc", "lof", "lot"):
    f = src / f"main.{ext}"
    if f.exists():
        shutil.copyfile(f, cache / f"ref_{ext}.txt")
        print(f"cache/ref_{ext}.txt", f.stat().st_size)
