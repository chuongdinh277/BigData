"""Sinh ảnh cho slide nộp: công thức của báo cáo và hình kiến trúc.

Dùng đúng preamble toán của report/main.tex (T5, tgtermes, newtxmath) nên công thức trên slide giống hệt trong báo cáo.
    python report/slides/make_slide_assets.py      # cần pdflatex và pdftoppm (MiKTeX)
Kết quả trong report/slides/assets/: <tên công thức>.png (600 dpi, cỡ chữ 10pt) và architecture.png (Hình 1 của báo cáo).
"""
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

OUT = Path(__file__).with_name("assets")
ARCH = Path(__file__).resolve().parents[1] / "figures" / "architecture.pdf"
DPI = 600

F = {
    "feature": r"x_i^k = g^k\big(\{e \in \mathcal{E}_i : \tau(e) \ge t_i^{\mathrm{win}},\ s(e) \le t_i^k\}\big)",
    "objective": r"\max_{f^k, c^k}\ \mathrm{AP}\big(y^k, \hat p^k(x^k)\big) \ \text{ với }\ |\mathrm{O/E} - 1| \le \varepsilon",
    "noleak": r"x_{ij} \neq \varnothing \Rightarrow \exists\, e \text{ hợp lệ sinh ra } x_{ij}, \qquad "
              r"\mathcal{G}_{\mathrm{train}} \cap \mathcal{G}_{\mathrm{test}} = \varnothing",
    "select": r"\Delta_b = \mathrm{AP}_A(S_b) - \mathrm{AP}_B(S_b),\ b = 1..1000; \qquad "
              r"\text{chọn } A \iff 0 \notin \mathrm{CI}_{95\%}(\Delta)",
    "calib": r"\mathrm{O/E} = \bar y / \bar p, \qquad \mathrm{logit}\,P(y=1) = \alpha + \beta\,\mathrm{logit}(p)",
    "shap": r"\big|\phi_0 + \textstyle\sum_j \phi_j - \mathrm{logit}(p)\big| < 10^{-3}",
    "conformal": r"P\big(y \in \mathcal{C}(x) \mid y = c\big) \ge 1 - \alpha, \quad c \in \{0, 1\}",
    "psi": r"\mathrm{PSI} = \sum_{k} (b_k - a_k)\ln\frac{b_k}{a_k}",
    "psi_null": r"T = Q_{0{,}99}\Big(\max_j \mathrm{PSI}_j^{(b)}/m_j\Big), \qquad \tau_j = T\, m_j",
    "ap": r"\mathrm{AP} = \sum_k (R_k - R_{k-1})\, P_k, \qquad \mathrm{lift} = \mathrm{AP}/\bar y",
    "brier": r"\mathrm{BS} = \frac{1}{N}\sum_i (p_i - y_i)^2",
    "ece": r"\mathrm{ECE} = \sum_{b=1}^{B} \frac{|S_b|}{N}\, \big|\, \bar y_{S_b} - \bar p_{S_b} \big|",
    "scaling": r"S(n) = T(1)/T(n), \qquad E(n) = S(n)/n",
}

TEX = r"""\documentclass[10pt,border=1pt]{standalone}
\usepackage[utf8]{inputenc}
\usepackage[T5]{fontenc}
\usepackage{amsmath}
\usepackage{tgtermes}
\usepackage{newtxmath}
\begin{document}
$\displaystyle %s$
\end{document}
"""


def main():
    OUT.mkdir(exist_ok=True)
    sizes = {}
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        for name, body in F.items():
            (tmp / f"{name}.tex").write_text(TEX % body, encoding="utf-8")
            subprocess.run(["pdflatex", "-interaction=nonstopmode", "-halt-on-error", f"{name}.tex"],
                           cwd=tmp, check=True, capture_output=True)
            subprocess.run(["pdftoppm", "-png", "-r", str(DPI), "-singlefile", f"{name}.pdf", name], cwd=tmp, check=True)
            shutil.copy(tmp / f"{name}.png", OUT / f"{name}.png")
            w, h = Image.open(OUT / f"{name}.png").size
            sizes[name] = [round(w / DPI, 4), round(h / DPI, 4)]
        shutil.copy(ARCH, tmp / "arch.pdf")
        subprocess.run(["pdftoppm", "-png", "-r", "250", "-singlefile", "arch.pdf", "architecture"], cwd=tmp, check=True)
        shutil.copy(tmp / "architecture.png", OUT / "architecture.png")
    print(len(sizes), "formulas + architecture ->", OUT)


if __name__ == "__main__":
    main()
