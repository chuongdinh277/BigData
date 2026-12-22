const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");

const OUT = process.argv[2] || path.join(__dirname, "..", "HeartGuard_AI_Nhom11.pptx");
const ROOT = path.join(__dirname, "..");
const FIG = (...p) => path.join(ROOT, "figures", ...p);
const ASSET = (f) => path.join(__dirname, "assets", f);
const pngWH = (p) => { const b = fs.readFileSync(p); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

const K = {
  indigo: "2E2B9F", ink: "1B1A5E", tint: "ECEBF7", text: "1F2233", muted: "6B7280", line: "C9CBD6",
  red: "B3261E", redTint: "FBECEB", orange: "C9781A", orangeTint: "FBF1E4", teal: "1F6F6A", tealTint: "E5F1EF",
  green: "2E7D32", greenTint: "E8F3E9", grey: "6B7280", greyTint: "EEF0F3", white: "FFFFFF",
};
const FONT = "Calibri";
const F = { body: 15, cap: 12, lead: 17, stat: 20 };
const W = 13.333;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.title = "HeartGuard AI - Nhóm 11";
pres.author = "Nhóm 11";

pres.defineSlideMaster({
  title: "FRAME",
  background: { color: K.white },
  objects: [
    { rect: { x: 0, y: 0, w: W, h: 0.78, fill: { color: K.indigo } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.45, y: 0.06, w: 12.4, h: 0.66, fontSize: 26, bold: true, color: K.white, fontFace: FONT, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { rect: { x: 0, y: 7.22, w: 4.4, h: 0.28, fill: { color: K.ink } } },
    { rect: { x: 4.4, y: 7.22, w: W - 4.4, h: 0.28, fill: { color: K.indigo } } },
    { text: { text: "Nhóm 11 · HeartGuard AI", options: { x: 0.3, y: 7.22, w: 4.0, h: 0.28, fontSize: 11, color: K.white, fontFace: FONT, align: "center", valign: "middle", margin: 0 } } },
    { text: { text: "Tháng 12, 2026", options: { x: 8.6, y: 7.22, w: 2.4, h: 0.28, fontSize: 11, color: K.white, fontFace: FONT, align: "center", valign: "middle", margin: 0 } } },
  ],
});
pres.defineSlideMaster({ title: "PLAIN", background: { color: K.white }, objects: [] });

let n = 0;
const id = (p) => `${p}-${++n}`;
const T = (s, t, o) => s.addText(t, { isTextBox: true, fontFace: FONT, color: K.text, valign: "top", margin: 0.05, objectName: id("t"), fontSize: F.body, ...o });
const rect = (s, x, y, w, h, fill, line) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: line ? { color: line, width: 1 } : { type: "none" }, objectName: id("r") });
const rrect = (s, x, y, w, h, fill, line, lw = 1.25) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: fill }, line: line ? { color: line, width: lw } : { type: "none" }, objectName: id("rr") });
const label = (s, t, x, y, w, color = K.indigo) => T(s, t, { x, y, w, h: 0.32, fontSize: F.body, bold: true, color, margin: 0 });
const takeaway = (s, msg, y = 6.55) => {
  rect(s, 0.55, y, 0.08, 0.5, K.indigo);
  T(s, msg, { x: 0.75, y, w: 12.0, h: 0.5, fontSize: F.lead, bold: true, valign: "middle", margin: 0 });
};
const table = (s, head, rows, o = {}) => {
  const al = (j) => (j === 0 || (o.leftCols || []).includes(j) ? "left" : (o.align || "center"));
  const hdr = head.map((h, j) => ({ text: h, options: { bold: true, color: K.white, fill: { color: o.head || K.indigo }, align: al(j), valign: "middle" } }));
  const body = rows.map((r, i) => r.map((c, j) => {
    const cell = typeof c === "object" && c !== null ? c : { text: String(c) };
    return { text: cell.text, options: { color: cell.color || K.text, bold: !!cell.bold || (o.boldFirst && j === 0), valign: "middle",
      fill: { color: (o.highlight || []).includes(i) ? (o.hiColor || K.tealTint) : K.white }, align: al(j) } };
  }));
  s.addTable([hdr, ...body], { x: o.x ?? 0.55, y: o.y ?? 1.2, w: o.w ?? 12.2, colW: o.colW, fontFace: FONT, fontSize: o.fs || F.body,
    border: { type: "solid", color: K.line, pt: 0.75 }, margin: [2, 6, 2, 6], rowH: o.rowH || 0.42, objectName: id("tbl") });
};
const chip = (s, x, y, w, big, lab, color = K.indigo, h = 0.72, bw0) => {
  const bw = bw0 || Math.min(1.7, w * 0.42);
  rect(s, x, y, bw, h, color);
  T(s, big, { x, y, w: bw, h, fontSize: F.stat, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, x + bw, y, w - bw, h, K.greyTint);
  T(s, lab, { x: x + bw + 0.1, y, w: w - bw - 0.15, h, fontSize: F.body, valign: "middle", margin: 0 });
};
const box = (s, x, y, w, h, title, sub, color = K.indigo, fill = K.white, fs = F.body) => {
  rrect(s, x, y, w, h, fill, color, 1.5);
  const t = sub ? [{ text: title, options: { bold: true, fontSize: fs, breakLine: true } }, { text: sub, options: { fontSize: F.cap, color: K.muted } }] : title;
  T(s, t, { x: x + 0.04, y, w: w - 0.08, h, fontSize: fs, bold: !sub, align: "center", valign: "middle", margin: 0.03 });
};
const arr = (s, x1, y1, x2, y2, color = K.indigo) => s.addShape(pres.shapes.LINE, { x: x1, y: y1, w: x2 - x1, h: y2 - y1, line: { color, width: 1.75, endArrowType: "triangle" }, objectName: id("ar") });
const img = (s, file, x, y, w, alt) => { const [a, b] = pngWH(file); const h = w * b / a; s.addImage({ path: file, x, y, w, h, objectName: id("img"), altText: alt }); return h; };
const imgH = (s, file, x, y, h, alt) => { const [a, b] = pngWH(file); const w = h * a / b; s.addImage({ path: file, x, y, w, h, objectName: id("img"), altText: alt }); return w; };
const fcard = (s, x, y, w, rows, k = 1.45, color = K.indigo) => {
  const hs = rows.map(([nm]) => pngWH(ASSET(nm + ".png"))[1] / 600 * k);
  const h = hs.reduce((a, v) => a + v + 0.42, 0.12);
  rrect(s, x, y, w, h, K.white, color, 1);
  let yy = y + 0.1;
  rows.forEach(([nm, cap], i) => {
    const [pw] = pngWH(ASSET(nm + ".png"));
    s.addImage({ path: ASSET(nm + ".png"), x: x + 0.18, y: yy, w: pw / 600 * k, h: hs[i], objectName: id("fx"), altText: "Công thức" });
    T(s, cap, { x: x + 0.18, y: yy + hs[i] + 0.04, w: w - 0.3, h: 0.3, fontSize: F.cap, italic: true, color: K.muted, margin: 0 });
    yy += hs[i] + 0.42;
  });
  return y + h;
};

const bars = (s, x, y, w, title, items, color, max, fmt) => {
  T(s, title, { x, y, w, h: 0.32, fontSize: F.body, bold: true, color, margin: 0 });
  const LW = 1.75, VW = 1.0, bw = w - LW - VW, rh = 0.56;
  items.forEach(([lab, v], i) => {
    const yy = y + 0.45 + i * rh;
    T(s, lab, { x, y: yy, w: LW - 0.1, h: rh - 0.12, fontSize: F.body, align: "right", valign: "middle", margin: 0 });
    rect(s, x + LW, yy + 0.06, Math.max(0.04, bw * v / max), rh - 0.24, color);
    T(s, fmt(v), { x: x + LW + Math.max(0.04, bw * v / max) + 0.08, y: yy, w: VW, h: rh - 0.12, fontSize: F.body, bold: true, valign: "middle", margin: 0 });
  });
};
const vc = (v, d = 1) => v.toFixed(d).replace(".", ",");

const REQ = [
  ["1", "Dữ liệu lớn"], ["2", "Mô hình"], ["3", "Đánh giá"], ["4", "Giải thích"], ["5", "Thay đổi"], ["6", "Nhóm BN"], ["7", "Duyệt ca"],
];
const REQC = { 1: K.teal, 2: K.orange, 3: K.orange, 4: K.indigo, 5: K.red, 6: K.red, 7: K.green };
const tag = (s, k, name) => {
  REQ.forEach(([kk, nm], i) => {
    const x = 0.55 + i * 1.04, on = kk === k;
    rect(s, x, 0.88, 1.0, 0.28, on ? REQC[kk] : K.greyTint);
    T(s, `${kk} ${nm}`, { x, y: 0.88, w: 1.0, h: 0.28, fontSize: 10, bold: on, color: on ? K.white : K.muted, align: "center", valign: "middle", margin: 0 });
  });
  if (name) T(s, [{ text: "Trình bày: ", options: { color: K.muted } }, { text: name, options: { bold: true, color: K.indigo } }], { x: 8.0, y: 0.86, w: 4.8, h: 0.32, fontSize: F.cap, align: "right", margin: 0 });
};
const S = (title, k, who) => {
  const s = pres.addSlide({ masterName: "FRAME" });
  s.addText(title, { placeholder: "title" });
  s.addText(String(pres._slides.length), { x: 11.3, y: 7.22, w: 1.75, h: 0.28, fontSize: 11, color: K.white, fontFace: FONT, align: "right", valign: "middle", margin: 0 });
  tag(s, k, who);
  return s;
};
const Y0 = 1.32;

let s;

s = pres.addSlide({ masterName: "PLAIN" });
rect(s, 0, 0, W, 2.55, K.indigo);
T(s, "HeartGuard AI", { x: 0.8, y: 0.45, w: 11.7, h: 0.8, fontSize: 40, bold: true, color: K.white, align: "center", valign: "middle" });
T(s, "Dự đoán nguy cơ đáng tin cậy cho bệnh nhân suy tim trên MIMIC-IV với pipeline Spark phân tán", { x: 0.8, y: 1.3, w: 11.7, h: 0.9, fontSize: 22, color: K.white, align: "center", valign: "middle" });
T(s, "Nhóm 11", { x: 1.2, y: 3.0, w: 5, h: 0.45, fontSize: 20, bold: true, color: K.indigo });
T(s, ["Đinh Văn Quốc Chưởng (trưởng nhóm)", "Đoàn Thái Hùng", "Tôn Thiện Khoẻ", "Đặng Thái Hà", "Bùi Anh Chiến"].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: 1.2, y: 3.5, w: 5.4, h: 2.3, fontSize: 18 });
T(s, "Học phần", { x: 7.2, y: 3.0, w: 5, h: 0.45, fontSize: 20, bold: true, color: K.indigo });
T(s, [{ text: "Kỹ thuật và công nghệ dữ liệu lớn, INT3229", options: { bullet: true, breakLine: true } }, { text: "Đề tài 4: Trustworthy Heart Failure Risk Intelligence", options: { bullet: true } }], { x: 7.2, y: 3.5, w: 5.6, h: 1.2, fontSize: 18 });
T(s, "Dữ liệu và nền tảng", { x: 7.2, y: 4.8, w: 5, h: 0.45, fontSize: 20, bold: true, color: K.indigo });
T(s, [{ text: "MIMIC-IV v3.1, Apache Spark trên AWS", options: { bullet: true } }], { x: 7.2, y: 5.3, w: 5.6, h: 0.5, fontSize: 18 });
T(s, "Tháng 12, 2026", { x: 0.55, y: 6.55, w: 12.2, h: 0.4, fontSize: 16, color: K.muted, align: "center" });
s.addNotes("Kính chào thầy cô. Nhóm 11 trình bày đề tài HeartGuard AI, dự đoán nguy cơ đáng tin cậy cho bệnh nhân suy tim trên MIMIC-IV.");

s = S("Nội dung trình bày", "0", "Đinh Văn Quốc Chưởng");
const AG = [
  ["01", "Đặt vấn đề", "", "3–5", "Chưởng", K.ink, K.tint,
    ["Ba bài toán P1, P2, P3 và vì sao khó", "Giải pháp cho bảy yêu cầu của đề", "Kiến trúc toàn hệ thống"]],
  ["02", "Xử lý dữ liệu lớn", "Yêu cầu 1", "6–8", "Hùng, Chưởng", K.teal, K.tealTint,
    ["Data lake Bronze, Silver, Gold trên S3", "Tạo đặc trưng bằng Spark", "Hiệu năng và mở rộng trên EC2, EMR"]],
  ["03", "Mô hình và đánh giá", "Yêu cầu 2, 3", "9–11", "Khoẻ, Hà", K.orange, K.orangeTint,
    ["So sánh logistic, XGBoost, LightGBM", "ROC-AUC, PR-AUC, F1 trên tập test", "Hiệu chuẩn xác suất"]],
  ["04", "Giải thích và thay đổi dữ liệu", "Yêu cầu 4, 5", "12–14", "Khoẻ, Chiến, Chưởng", K.indigo, K.tint,
    ["Giải thích SHAP cho từng bệnh nhân", "Thay đổi dữ liệu và mô hình theo thời gian", "Giám sát chất lượng từng lô Gold"]],
  ["05", "Nhóm bệnh nhân và xem xét thủ công", "Yêu cầu 6, 7", "15–16", "Chiến, Hà", K.red, K.redTint,
    ["Hiệu quả trên 13 trục nhóm bệnh nhân", "Bảy lý do đưa ca vào hàng đợi", "Hàng đợi theo năng lực người duyệt"]],
  ["06", "Kết luận", "", "17–18", "Chưởng", K.ink, K.tint,
    ["Kết quả theo bảy yêu cầu", "Hạn chế và hướng phát triển", "Phân công công việc"]],
];
AG.forEach(([no, title, req, pg, who, c, tint, items], i) => {
  const cw = 3.93, ch = 2.7, x = 0.55 + (i % 3) * (cw + 0.205), y = 1.38 + Math.floor(i / 3) * (ch + 0.2);
  rect(s, x, y, cw, ch, K.white, K.line);
  rect(s, x, y, cw, 0.62, c);
  T(s, no, { x: x + 0.1, y, w: 0.62, h: 0.62, fontSize: 24, bold: true, color: K.white, valign: "middle", margin: 0 });
  T(s, title, { x: x + 0.72, y, w: cw - 0.8, h: 0.62, fontSize: 16, bold: true, color: K.white, valign: "middle", margin: 0 });
  rect(s, x, y + 0.62, cw, 0.36, tint);
  T(s, [req, "trang " + pg].filter(Boolean).join(" · "), { x: x + 0.15, y: y + 0.62, w: 1.9, h: 0.36, fontSize: 12, bold: true, color: c, valign: "middle", margin: 0 });
  T(s, who, { x: x + 1.9, y: y + 0.62, w: cw - 2.05, h: 0.36, fontSize: 12, color: K.muted, align: "right", valign: "middle", margin: 0 });
  T(s, items.map((t, j) => ({ text: t, options: { bullet: { indent: 14 }, breakLine: j < items.length - 1, paraSpaceAfter: 5 } })), { x: x + 0.15, y: y + 1.1, w: cw - 0.3, h: ch - 1.2, fontSize: 15, color: K.text, margin: 0 });
});
s.addNotes("Bài trình bày gồm sáu phần, đi theo bảy yêu cầu của đề. Phần một đặt vấn đề: bài toán, giải pháp và kiến trúc. Phần hai là xử lý dữ liệu lớn. Phần ba là mô hình và đánh giá, gồm hiệu chuẩn. Phần bốn là giải thích và phát hiện thay đổi dữ liệu. Phần năm là tính nhất quán giữa các nhóm bệnh nhân và quy trình xem xét thủ công. Cuối cùng là kết luận và phân công.");

s = S("Bài toán", "0", "Đinh Văn Quốc Chưởng");
label(s, "BỆNH NHÂN SUY TIM NHẬP VIỆN: BÁC SĨ CẦN QUYẾT ĐỊNH Ở HAI THỜI ĐIỂM", 0.55, Y0, 12.2, K.indigo);
[["P1", "Giờ thứ 24 sau nhập viện", "Tử vong trong viện", "4,86%"],
 ["P2", "Lúc ra viện", "Tái nhập viện trong 30 ngày", "24,49%"],
 ["P3", "Lúc ra viện", "Tử vong trong 90 ngày", "10,06%"]].forEach(([k, t, d, p], i) => {
  const x = 0.55 + i * 4.1;
  rect(s, x, 1.75, 0.75, 1.3, K.indigo);
  T(s, k, { x, y: 1.75, w: 0.75, h: 1.3, fontSize: 22, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, x + 0.75, 1.75, 3.15, 1.3, K.tint);
  T(s, [{ text: d, options: { bold: true, breakLine: true } }, { text: t, options: { color: K.muted, breakLine: true } }, { text: "Tỷ lệ dương: " + p, options: { bold: true, color: K.indigo } }], { x: x + 0.88, y: 1.75, w: 2.95, h: 1.3, fontSize: F.body, valign: "middle", margin: 0 });
});
label(s, "VÌ SAO KHÓ", 0.55, 3.35, 6.0, K.red);
[["606,6 tr", "dòng trong 10 bảng MIMIC-IV; pandas hết bộ nhớ khi đọc labevents"],
 ["0,656", "ROC-AUC của thang điểm GWTG-HF, chỉ tính đủ cho 18,4% số lượt"],
 ["AUC", "cao chưa đủ: xác suất có thể lệch, kém ở một nhóm bệnh nhân"]].forEach(([b, t], i) =>
  chip(s, 0.55, 3.72 + i * 0.85, 6.0, b, t, K.red, 0.75, 1.45));
label(s, "ĐẦU VÀO VÀ ĐẦU RA", 6.95, 3.35, 5.8, K.teal);
[["Đầu vào", "80.746 lượt nhập viện của 31.423 bệnh nhân; chỉ dùng dữ liệu có trước mốc dự đoán"],
 ["Đầu ra", "xác suất đã hiệu chuẩn, mức nguy cơ, 5 yếu tố giải thích, cờ xem xét"]].forEach(([b, t], i) =>
  chip(s, 6.95, 3.72 + i * 1.28, 5.8, b, t, K.teal, 1.12, 1.3));
takeaway(s, "Câu hỏi của dự án: ca nào cần ưu tiên, với xác suất tin được, và khi nào cần người xem lại.");
s.addNotes("Bệnh nhân suy tim nhập viện, bác sĩ cần quyết định ở hai thời điểm: giờ thứ 24 và lúc ra viện. Từ đó nhóm em đặt ba bài toán P1, P2, P3 với tỷ lệ dương 4,86%, 24,49% và 10,06%. Bài toán khó vì ba lý do: dữ liệu lớn, 606,6 triệu dòng, pandas không đọc nổi; thang điểm lâm sàng GWTG-HF chỉ đạt ROC-AUC 0,656 và chỉ tính được cho 18,4% số lượt; và AUC cao chưa đủ để dùng trong lâm sàng.");

s = S("Giải pháp: bảy yêu cầu của đề và cách nhóm giải quyết", "0", "Đinh Văn Quốc Chưởng");
const rq = (k, t) => ({ text: k + ". " + t, bold: true, color: REQC[k] });
table(s, ["Yêu cầu của đề", "Giải pháp của nhóm", "Kết quả chính"], [
  [rq("1", "Xử lý dữ liệu phân tán"), "PySpark trên S3: Bronze → Silver → Gold; EC2 và EMR", { text: "606,6 tr dòng; nhanh 3,51× với 8 lõi", bold: true }],
  [rq("2", "Huấn luyện, so sánh mô hình"), "Hồi quy logistic, XGBoost, LightGBM; CV 5 fold theo bệnh nhân", { text: "chọn bằng bootstrap ghép cặp", bold: true }],
  [rq("3", "ROC-AUC, PR-AUC, F1, hiệu chuẩn"), "Tập test mở một lần; hiệu chuẩn cross-fit", { text: "ROC-AUC P1 0,856; O/E 1,00–1,02", bold: true }],
  [rq("4", "Giải thích cấp bệnh nhân"), "SHAP: 5 yếu tố cho mỗi ca; 4 phép kiểm", { text: "ổn định 0,94–0,98", bold: true }],
  [rq("5", "Thay đổi dữ liệu và mô hình"), "PSI có ngưỡng null; phân loại miền; O/E theo giai đoạn", { text: "O/E 1,26 → 1,16 sau hiệu chỉnh", bold: true }],
  [rq("6", "Nhất quán giữa các nhóm"), "13 trục bệnh nhân; hiệu chỉnh Holm", { text: "42 → 6 chênh lệch", bold: true }],
  [rq("7", "Xem xét thủ công"), "7 lý do gắn cờ; conformal; hàng đợi theo năng lực", { text: "10% ca duyệt chứa 54,9% ca tử vong P1", bold: true }],
], { y: Y0, colW: [3.75, 4.95, 3.5], rowH: 0.62, leftCols: [1, 2], head: K.indigo });
takeaway(s, "Mỗi yêu cầu có một khâu trong hệ thống và một số đo trên dữ liệu thật.");
s.addNotes("Bảng này là toàn bộ giải pháp. Mỗi dòng là một yêu cầu của đề, cách nhóm em giải quyết và kết quả đo được. Các phần sau đi lần lượt qua bảy dòng này.");

s = S("Kiến trúc toàn hệ thống", "0", "Đinh Văn Quốc Chưởng");
{
  const CX0 = 2.55, BW = 1.55, GAP = 0.2, BH = 0.95;
  const cx = (c) => CX0 + c * (BW + GAP);
  const RY = [1.42, 3.0, 4.58];
  const tiers = [
    ["Tầng dữ liệu", "PySpark trên EC2, EMR\nlưu trên Amazon S3", K.teal, K.tealTint],
    ["Tầng mô hình\nvà độ tin cậy", "chạy theo lượt", K.orange, K.orangeTint],
    ["Tầng ứng dụng", "Docker Compose\nchạy liên tục", K.green, K.greenTint],
  ];
  tiers.forEach(([t, d, c, f], r) => {
    rect(s, 0.55, RY[r] - 0.13, 12.2, BH + 0.26, f);
    rect(s, 0.55, RY[r] - 0.13, 1.8, BH + 0.26, c);
    T(s, [{ text: t, options: { bold: true, fontSize: 15, breakLine: true } }, { text: d, options: { fontSize: 11 } }], { x: 0.6, y: RY[r] - 0.13, w: 1.7, h: BH + 0.26, color: K.white, align: "center", valign: "middle", margin: 0 });
  });
  const badge = (x, y, t, c) => {
    const w = 0.2 + 0.13 * t.length;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + BW - w + 0.06, y: y - 0.14, w, h: 0.28, rectRadius: 0.14, fill: { color: c }, line: { color: K.white, width: 1 }, objectName: id("bd") });
    T(s, t, { x: x + BW - w + 0.06, y: y - 0.14, w, h: 0.28, fontSize: 11, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  };
  const node = (c, r, t, d, col, req, dash) => {
    const x = cx(c), y = RY[r];
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: BW, h: BH, rectRadius: 0.06, fill: { color: K.white }, line: { color: col, width: 1.5, dashType: dash ? "dash" : "solid" }, objectName: id("nd") });
    T(s, [{ text: t, options: { bold: true, fontSize: 14, breakLine: true } }, { text: d, options: { fontSize: 11, color: K.muted } }], { x: x + 0.04, y, w: BW - 0.08, h: BH, align: "center", valign: "middle", margin: 0.02 });
    if (req) badge(x, y, req, REQC[req[0]]);
  };
  const hA = (c1, c2, r, col, both) => {
    const y = RY[r] + BH / 2, x1 = c1 < c2 ? cx(c1) + BW : cx(c1), x2 = c1 < c2 ? cx(c2) : cx(c2) + BW;
    s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y, w: Math.abs(x2 - x1), h: 0, flipH: c1 > c2, line: { color: col, width: 1.75, endArrowType: "triangle", ...(both ? { beginArrowType: "triangle" } : {}) }, objectName: id("ar") });
  };
  const vA = (c, r1, r2, col) => s.addShape(pres.shapes.LINE, { x: cx(c) + BW / 2, y: RY[r1] + BH, w: 0, h: RY[r2] - RY[r1] - BH, line: { color: col, width: 1.75, endArrowType: "triangle" }, objectName: id("ar") });

  node(0, 0, "MIMIC-IV v3.1", "PhysioNet, 10 bảng", K.grey);
  node(1, 0, "Bronze", "csv.gz gốc, chỉ đọc", K.teal, "1");
  node(2, 0, "Silver", "Parquet, lược đồ", K.teal, "1");
  node(3, 0, "Processed", "cohort, nhãn P1–P3", K.teal, "1");
  node(4, 0, "Cổng chất lượng", "lineage, cột cấm", K.red, null, true);
  node(5, 0, "Gold", "114–146 đặc trưng", K.teal, "1");
  [0, 1, 2, 3, 4].forEach((c) => hA(c, c + 1, 0, K.teal));
  node(5, 1, "Chia tập", "theo bệnh nhân", K.orange);
  node(4, 1, "Huấn luyện", "3 họ, CV 5 fold", K.orange, "2");
  node(3, 1, "Đánh giá", "AUC, F1, hiệu chuẩn", K.orange, "3");
  node(2, 1, "Độ tin cậy", "SHAP, drift, nhóm BN", K.red, "4–6");
  node(1, 1, "Gói mô hình", "trên S3, SHA256", K.orange);
  node(0, 1, "Giám sát lô Gold", "Data SLO, 6 trụ cột", K.red, "5", true);
  vA(5, 0, 1, K.orange);
  [[5, 4], [4, 3], [3, 2], [2, 1]].forEach(([a, b]) => hA(a, b, 1, K.orange));
  node(1, 2, "API FastAPI", "dự đoán, giải thích", K.green, "4");
  node(0, 2, "PostgreSQL", "dự đoán, nhật ký", K.green);
  node(2, 2, "Gắn cờ", "7 lý do, conformal", K.green, "7");
  node(3, 2, "Hàng đợi duyệt", "theo năng lực", K.green, "7");
  node(4, 2, "Web React", "thẻ tin cậy", K.green);
  node(5, 2, "Bác sĩ, người duyệt", "xem, duyệt ca", K.grey);
  vA(1, 1, 2, K.green);
  hA(1, 0, 2, K.green, true);
  [[1, 2], [2, 3], [3, 4]].forEach(([a, b]) => hA(a, b, 2, K.green));
  hA(4, 5, 2, K.green, true);
  T(s, "nạp một lần", { x: cx(1) + BW / 2 + 0.06, y: RY[1] + BH + 0.02, w: 1.3, h: 0.26, fontSize: 11, italic: true, color: K.muted, margin: 0 });
  T(s, "Số trên góc mỗi khối: yêu cầu của đề mà khối đó đáp ứng", { x: 0.55, y: 5.85, w: 12.2, h: 0.3, fontSize: F.cap, italic: true, color: K.muted, align: "right", margin: 0 });
}
takeaway(s, "Phần chạy theo lượt và phần chạy liên tục chỉ gặp nhau ở S3; Gold chỉ được ghi khi cổng chất lượng đạt.", 6.3);
s.addNotes("Hệ thống có bốn tầng. Tầng dữ liệu chạy PySpark trên EC2 hoặc EMR, lưu trên S3 theo Bronze, Silver, Gold, có cổng chất lượng trước khi ghi Gold. Tầng mô hình và tầng độ tin cậy chạy theo lượt: chia tập theo bệnh nhân, huấn luyện, kiểm chứng rồi đóng gói mô hình có mã SHA256. Tầng ứng dụng gồm PostgreSQL, API FastAPI và web React, nạp gói mô hình một lần. Hai phần chạy theo lượt và chạy liên tục chỉ gặp nhau ở S3.");

s = S("Xử lý dữ liệu phân tán: data lake trên S3", "1", "Đoàn Thái Hùng");
[["Bronze", "csv.gz gốc, chỉ đọc", "10 bảng · 6,2 GB"], ["Silver", "Parquet, lược đồ khai báo", "3,5 GB"], ["Processed", "cohort, nhãn P1–P3", "80.746 lượt"], ["Gold", "ghi qua cổng chất lượng", "114–146 đặc trưng"]].forEach(([t, d, v], i) => {
  const x = 0.55 + i * 3.1;
  box(s, x, Y0, 2.7, 1.0, t, d, K.teal, i === 3 ? K.tealTint : K.white, 17);
  T(s, v, { x, y: Y0 + 1.04, w: 2.7, h: 0.32, fontSize: F.body, bold: true, color: K.teal, align: "center", margin: 0 });
  if (i < 3) arr(s, x + 2.72, Y0 + 0.5, x + 3.08, Y0 + 0.5, K.teal);
});
bars(s, 0.55, 2.9, 6.3, "QUY MÔ CÁC BẢNG NGUỒN LỚN NHẤT (TRIỆU DÒNG)", [["chartevents", 433.0], ["labevents", 158.37], ["omr", 7.75], ["diagnoses_icd", 6.36], ["admissions", 0.55]], K.teal, 433, (v) => vc(v));
label(s, "PHỄU CHỌN COHORT (LƯỢT NHẬP VIỆN)", 7.2, 2.9, 5.55, K.teal);
[["546.028", "toàn bộ lượt nhập viện"], ["80.767", "có mã suy tim"], ["80.746", "thời gian hợp lệ, tuổi ≥ 18"]].forEach(([v, t], i) => {
  const w = 5.55 - i * 0.6, x = 7.2 + i * 0.3, y = 3.3 + i * 0.62;
  rect(s, x, y, w, 0.54, i === 0 ? K.greyTint : K.tealTint);
  T(s, [{ text: v + "  ", options: { bold: true, color: K.teal } }, { text: t, options: { color: K.text } }], { x, y, w, h: 0.54, fontSize: F.body, align: "center", valign: "middle", margin: 0 });
});
chip(s, 7.2, 5.3, 5.55, "31.423", "bệnh nhân suy tim; chia tập theo bệnh nhân", K.teal, 0.72, 1.6);
takeaway(s, "Tổng 606,6 triệu dòng; mỗi tầng chỉ sinh từ tầng trước, dữ liệu thật không rời S3.");
s.addNotes("Dữ liệu được tổ chức trên S3 theo các tầng. Bronze là bản csv.gz gốc, chỉ đọc. Silver chuyển sang Parquet với lược đồ khai báo trước, dung lượng giảm từ 6,2 xuống 3,5 GB. Processed chứa cohort và nhãn. Gold là bảng đặc trưng, chỉ được ghi khi cổng chất lượng đạt. Hai bảng lớn nhất là chartevents 433 triệu dòng và labevents 158 triệu dòng. Từ 546 nghìn lượt nhập viện, cohort còn 80.746 lượt của 31.423 bệnh nhân suy tim.");

s = S("Xử lý dữ liệu phân tán: tạo đặc trưng bằng Spark", "1", "Đinh Văn Quốc Chưởng");
label(s, "NHÁNH XÉT NGHIỆM CỦA P1, SỐ DÒNG SAU TỪNG BƯỚC", 0.55, Y0, 12.2, K.teal);
[["labevents", "nguồn", "158,37 tr"], ["Lọc 20 itemid", "đẩy lọc xuống Parquet", "61,94 tr"], ["Join cohort", "broadcast", "20,27 tr"], ["Cửa sổ thời gian", "[−6h, +24h] theo storetime", "2,59 tr"], ["Tổng hợp", "đầu, min, max, cuối", "1 dòng / lượt"]].forEach(([t, d, v], i) => {
  const x = 0.55 + i * 2.48;
  box(s, x, 1.72, 2.15, 1.0, t, d, i === 0 ? K.grey : K.teal);
  T(s, v, { x, y: 2.76, w: 2.15, h: 0.32, fontSize: F.body, bold: true, color: K.teal, align: "center", margin: 0 });
  if (i < 4) arr(s, x + 2.17, 2.22, x + 2.46, 2.22, K.teal);
});
label(s, "NĂM NHÓM ĐẶC TRƯNG (P1: 114 CỘT; P2, P3: 146 CỘT)", 0.55, 3.35, 7.0, K.teal);
table(s, ["Nhóm", "Bảng nguồn", "Cửa sổ thời gian"], [
  ["Xét nghiệm", "labevents", "[−6h, +24h] quanh lúc vào viện"],
  ["Sinh hiệu", "chartevents", "24 giờ đầu, ca nằm ICU"],
  ["Tiền sử", "admissions", "các lượt trước đã kết thúc"],
  ["Ngoại trú", "omr", "365 ngày trước khi vào viện"],
  ["Nhân khẩu", "patients", "tại lúc vào viện"],
], { x: 0.55, y: 3.72, w: 7.0, colW: [1.7, 1.9, 3.4], rowH: 0.44, leftCols: [1, 2], head: K.teal, boldFirst: true });
label(s, "TỐI ƯU ĐO ĐƯỢC", 7.95, 3.35, 4.8, K.orange);
chip(s, 7.95, 3.72, 4.8, "−61%", "số dòng đọc nhờ lọc itemid trước khi join", K.orange, 0.7, 1.35);
chip(s, 7.95, 4.52, 4.8, "+28%", "thời gian chạy nếu tắt broadcast", K.red, 0.7, 1.35);
chip(s, 7.95, 5.32, 4.8, "4 → 2", "số bước Exchange trong physical plan", K.indigo, 0.7, 1.35);
takeaway(s, "Mọi cửa sổ kết thúc trước mốc dự đoán; lineage ghi nguồn của từng giá trị để chặn rò rỉ.");
s.addNotes("Đây là luồng tạo đặc trưng xét nghiệm của P1, kèm số dòng đo sau từng bước. Chỉ đọc 20 loại xét nghiệm cần dùng nên từ 158 triệu còn 62 triệu dòng. Bảng cohort nhỏ được broadcast nên không phải trộn bảng lớn qua mạng; tắt broadcast thì thời gian tăng 28%. Cửa sổ thời gian dùng storetime, tức thời điểm kết quả được lưu, nên đặc trưng chỉ chứa thông tin bác sĩ đã thấy trước mốc dự đoán.");

s = S("Xử lý dữ liệu phân tán: hiệu năng và khả năng mở rộng", "1", "Đoàn Thái Hùng");
img(s, FIG("benchmark", "scaling.png"), 0.55, Y0, 6.6, "Strong và weak scaling");
table(s, ["Cấu hình", "Thời gian", "Speedup", "Hiệu suất"], [
  ["EC2, 1 lõi", "678,7 s", "1,00", "100%"],
  ["EC2, 2 lõi", "391,3 s", "1,73", "87%"],
  ["EC2, 4 lõi", "250,2 s", "2,71", "68%"],
  [{ text: "EC2, 8 lõi", bold: true }, { text: "193,4 s", bold: true }, { text: "3,51", bold: true }, "44%"],
  ["EMR, 1 node", "445,2 s", "1,00", "100%"],
  [{ text: "EMR, 2 node", bold: true }, { text: "269,3 s", bold: true }, { text: "1,65", bold: true }, "83%"],
], { x: 7.5, y: Y0, w: 5.25, colW: [1.65, 1.3, 1.15, 1.15], rowH: 0.4, head: K.teal, highlight: [3, 5] });
chip(s, 7.5, 4.3, 5.25, "Hết RAM", "pandas đọc labevents trên máy 32 GB, sau 245 s", K.red, 0.72, 1.45);
chip(s, 7.5, 5.15, 5.25, "s ≈ 0,18", "phần tuần tự theo Amdahl; weak scaling còn 61%", K.indigo, 0.72, 1.45);
T(s, "Job tạo đặc trưng P1 trên toàn cohort, trung vị ba lần chạy; EMR: node m4.large.", { x: 0.55, y: Y0 + 3.7, w: 6.6, h: 0.32, fontSize: F.cap, italic: true, color: K.muted, margin: 0 });
takeaway(s, "Spark xử lý được dữ liệu mà pandas không đọc nổi; thêm lõi và thêm node đều rút ngắn thời gian.");
s.addNotes("Đối chứng là pandas: đọc labevents trên máy 32 GB thì hết bộ nhớ sau 245 giây. Với Spark, tăng từ 1 lên 8 lõi, thời gian giảm từ 678,7 xuống 193,4 giây, nhanh hơn 3,51 lần; không đạt 8 lần vì phần tuần tự khoảng 18% theo định luật Amdahl. Trên cụm EMR, từ một lên hai node, thời gian giảm từ 445,2 xuống 269,3 giây, nhanh hơn 1,65 lần. Cùng một mã chạy được trên máy cá nhân, EC2 và EMR.");

s = S("Huấn luyện và so sánh các mô hình cơ bản", "2", "Tôn Thiện Khoẻ");
label(s, "BA HỌ MÔ HÌNH × BA CẤU HÌNH × BA BÀI TOÁN = 27 CẤU HÌNH", 0.55, Y0, 6.2, K.orange);
table(s, ["Họ mô hình", "Cấu hình thử"], [
  ["Hồi quy logistic", "mặc định · trọng số lớp · Optuna"],
  ["XGBoost", "mặc định · trọng số lớp · Optuna"],
  ["LightGBM", "mặc định · trọng số lớp · Optuna"],
], { x: 0.55, y: 1.72, w: 6.2, colW: [2.2, 4.0], rowH: 0.44, leftCols: [1], head: K.orange, boldFirst: true });
label(s, "QUY TRÌNH CHỌN, ĐẶT TRƯỚC KHI XEM KẾT QUẢ", 0.55, 3.65, 6.2, K.orange);
[["CV 5 fold", "theo bệnh nhân"], ["PR-AUC", "chỉ số chọn"], ["Bootstrap", "1.000 lần, ghép cặp"], ["Mở test", "một lần"]].forEach(([t, d], i) => {
  const x = 0.55 + i * 1.58;
  box(s, x, 4.05, 1.38, 0.95, t, d, K.orange);
  if (i < 3) arr(s, x + 1.4, 4.52, x + 1.56, 4.52, K.orange);
});
T(s, "Mô hình phức tạp hơn chỉ được chọn khi CI 95% của chênh lệch PR-AUC không chứa 0.", { x: 0.55, y: 5.15, w: 6.2, h: 0.6, fontSize: F.body, italic: true, color: K.muted, margin: 0 });
label(s, "BOOTSTRAP GHÉP CẶP THEO BỆNH NHÂN (ΔPR-AUC)", 7.1, Y0, 5.65, K.orange);
table(s, ["Bài", "So sánh", "ΔPR-AUC", "Khác biệt"], [
  [{ text: "P1", bold: true }, "XGBoost − LightGBM", "+0,0079", { text: "có", bold: true, color: K.teal }],
  ["", "XGBoost − Logistic", "+0,0137", { text: "có", bold: true, color: K.teal }],
  [{ text: "P2", bold: true }, "LightGBM − XGBoost", "−0,0002", { text: "không", bold: true, color: K.red }],
  ["", "LightGBM − Logistic", "+0,0068", { text: "có", bold: true, color: K.teal }],
  [{ text: "P3", bold: true }, "XGBoost − LightGBM", "+0,0069", { text: "có", bold: true, color: K.teal }],
  ["", "XGBoost − Logistic", "+0,0198", { text: "có", bold: true, color: K.teal }],
], { x: 7.1, y: 1.72, w: 5.65, colW: [0.6, 2.45, 1.3, 1.3], rowH: 0.42, leftCols: [1], head: K.orange });
chip(s, 7.1, 4.85, 5.65, "Chọn", "P1: XGBoost · P2: LightGBM · P3: XGBoost", K.orange, 0.72, 1.2);
takeaway(s, "Trọng số lớp làm Brier tăng tới 4 lần nên không dùng; mất cân bằng lớp xử lý bằng ngưỡng.");
s.addNotes("Em so ba họ mô hình, mỗi họ ba cấu hình, trên ba bài toán, tổng 27 cấu hình. Kiểm định chéo 5 fold theo bệnh nhân để một bệnh nhân không nằm ở cả hai phía. Luật chọn đặt trước: mô hình phức tạp hơn chỉ được chọn khi khoảng tin cậy bootstrap ghép cặp của chênh lệch PR-AUC không chứa 0. Kết quả: P1 và P3 chọn XGBoost; ở P2, LightGBM và XGBoost ngang nhau.");

s = S("Đánh giá ROC-AUC, PR-AUC, F1 trên tập test", "3", "Tôn Thiện Khoẻ");
const hl = (t) => ({ text: t, bold: true });
table(s, ["Bài", "Mô hình", "PR-AUC", "ROC-AUC", "F1", "Brier"], [
  [hl("P1"), hl("XGBoost"), hl("0,344"), hl("0,856"), hl("0,380"), hl("0,0382")],
  ["", "LightGBM", "0,327", "0,853", "0,369", "0,0385"],
  ["", "Hồi quy logistic", "0,303", "0,835", "0,349", "0,0394"],
  [hl("P2"), hl("LightGBM"), hl("0,415"), hl("0,681"), hl("0,457"), hl("0,1709")],
  ["", "XGBoost", "0,414", "0,680", "0,455", "0,1711"],
  ["", "Hồi quy logistic", "0,408", "0,673", "0,453", "0,1721"],
  [hl("P3"), hl("XGBoost"), hl("0,353"), hl("0,802"), hl("0,385"), hl("0,0777")],
  ["", "LightGBM", "0,332", "0,798", "0,379", "0,0784"],
  ["", "Hồi quy logistic", "0,302", "0,783", "0,355", "0,0802"],
], { x: 0.55, y: Y0, w: 7.2, colW: [0.7, 2.1, 1.1, 1.1, 1.0, 1.2], rowH: 0.47, leftCols: [1], head: K.orange, highlight: [0, 3, 6], hiColor: K.orangeTint });
label(s, "SO VỚI THANG ĐIỂM LÂM SÀNG, CÙNG BỆNH NHÂN", 8.1, Y0, 4.65, K.orange);
table(s, ["Bài", "Thang điểm", "Mô hình"], [
  [hl("P1"), "GWTG-HF: 0,656", hl("0,776")],
  [hl("P2"), "HOSPITAL: 0,643", hl("0,680")],
  [hl("P2"), "LACE: 0,607", hl("0,680")],
], { x: 8.1, y: 1.72, w: 4.65, colW: [0.65, 2.4, 1.6], rowH: 0.44, leftCols: [1], head: K.orange });
T(s, "ROC-AUC trên dự đoán ngoài fold của tập phát triển", { x: 8.1, y: 3.5, w: 4.65, h: 0.3, fontSize: F.cap, italic: true, color: K.muted, margin: 0 });
chip(s, 8.1, 4.0, 4.65, "×7,1", "PR-AUC P1 so với tỷ lệ nền 4,86%", K.orange, 0.72, 1.25);
chip(s, 8.1, 4.85, 4.65, "0,681", "ROC-AUC P2: tái nhập viện khó dự đoán nhất", K.red, 0.72, 1.25);
takeaway(s, "Mô hình được chọn hơn hồi quy logistic ở cả ba bài và hơn mọi thang điểm lâm sàng trên cùng bệnh nhân.");
s.addNotes("Đây là kết quả trên tập test, chỉ mở một lần sau khi chốt mô hình. P1 đạt ROC-AUC 0,856, PR-AUC 0,344, gấp khoảng bảy lần tỷ lệ nền 4,86%. P3 đạt ROC-AUC 0,802. P2 khó nhất, ROC-AUC 0,681. So với thang điểm lâm sàng trên cùng bệnh nhân, mô hình của nhóm em cao hơn: 0,776 so với 0,656 của GWTG-HF ở P1, 0,680 so với 0,643 của HOSPITAL ở P2.");

s = S("Đánh giá hiệu chuẩn: xác suất có khớp thực tế không", "3", "Đặng Thái Hà");
{
  const h = 4.55, w = imgH(s, FIG("p1", "reliability.png"), 0.55, Y0, h, "Đồ thị độ tin cậy P1");
  T(s, "P1: tỷ lệ tử vong quan sát theo thập phân vị xác suất dự đoán", { x: 0.55, y: Y0 + h + 0.05, w, h: 0.32, fontSize: F.cap, italic: true, color: K.muted, margin: 0 });
}
label(s, "CHỌN CÁCH HIỆU CHUẨN BẰNG CROSS-FIT", 6.4, Y0, 6.35, K.orange);
table(s, ["Bài", "Cách chọn", "Brier", "ECE", "Slope", "O/E"], [
  [hl("P1"), "không hiệu chuẩn", "0,0392", "0,0028", "1,02", "1,02"],
  [hl("P2"), "không hiệu chuẩn", "0,1689", "0,0045", "1,02", "1,00"],
  [hl("P3"), "Platt", "0,0775", "0,0032", "1,00", "1,00"],
], { x: 6.4, y: 1.72, w: 6.35, colW: [0.6, 1.95, 0.95, 0.95, 0.9, 1.0], rowH: 0.44, leftCols: [1], head: K.orange });
fcard(s, 6.4, 3.65, 6.35, [["calib", "O/E: số ca quan sát chia số ca dự đoán; slope: độ dốc hiệu chuẩn"]], 1.4, K.orange);
label(s, "BRIER P1: TRỌNG SỐ LỚP LÀM XÁC SUẤT LỆCH", 6.4, 4.6, 6.35, K.orange);
table(s, ["Mô hình", "Mặc định", "Trọng số lớp", "Tăng"], [
  ["Hồi quy logistic", "0,0396", { text: "0,1578", bold: true, color: K.red }, "×4,0"],
  ["LightGBM", "0,0396", { text: "0,1120", bold: true, color: K.red }, "×2,8"],
  ["XGBoost", "0,0432", { text: "0,0791", bold: true, color: K.red }, "×1,8"],
], { x: 6.4, y: 4.95, w: 6.35, colW: [2.15, 1.4, 1.6, 1.2], rowH: 0.34, leftCols: [0], head: K.orange, fs: 14 });
takeaway(s, "Trên tập test O/E đạt 1,00–1,02 ở cả ba bài; xác suất hiển thị cho bác sĩ khớp với thực tế.");
s.addNotes("Hiệu chuẩn cho biết khi mô hình nói 20% thì có đúng khoảng 20% bệnh nhân gặp biến cố không. Đồ thị bên trái của P1 nằm sát đường chéo cả trên dự đoán ngoài fold và trên tập test. Em so ba cách: không hiệu chuẩn, Platt và isotonic, bằng cross-fit để không dùng lại dữ liệu đã học, rồi chọn cách có Brier thấp nhất. Trên tập test, O/E từ 1,00 đến 1,02. Huấn luyện có trọng số lớp làm Brier tăng 2 đến 4 lần, nên nhóm em không dùng.");

s = S("Giải thích mô hình ở cấp độ bệnh nhân", "4", "Tôn Thiện Khoẻ");
label(s, "MỖI CA NHẬN 5 YẾU TỐ ẢNH HƯỞNG NHẤT", 0.55, Y0, 6.0, K.indigo);
[["Xác suất", "đã hiệu chuẩn, mức nguy cơ"], ["SHAP", "TreeSHAP, thang log-odds"], ["Top 5", "giá trị, chiều tăng/giảm"], ["Thẻ tin cậy", "hiển thị trên web"]].forEach(([t, d], i) => {
  const x = 0.55 + i * 1.53;
  box(s, x, 1.72, 1.35, 1.0, t, d, K.indigo);
  if (i < 3) arr(s, x + 1.37, 2.22, x + 1.51, 2.22, K.indigo);
});
fcard(s, 0.55, 3.0, 6.0, [["shap", "Tổng đóng góp các đặc trưng bằng đúng đầu ra của mô hình cho ca đó"]], 1.45, K.indigo);
label(s, "BỐN PHÉP KIỂM GIẢI THÍCH", 6.95, Y0, 5.8, K.indigo);
table(s, ["Phép kiểm", "P1", "P2", "P3"], [
  ["Sai số tính cộng", "< 10⁻⁵", "< 10⁻⁵", "< 10⁻⁵"],
  ["Ổn định giữa 5 fold", "0,97", "0,94", "0,98"],
  ["Che top-5 so với ngẫu nhiên", "6,1×", "11,6×", "7,1×"],
  ["Đúng chiều y văn", "35/41", "40/53", "43/53"],
], { x: 6.95, y: 1.72, w: 5.8, colW: [2.8, 1.0, 1.0, 1.0], rowH: 0.46, head: K.indigo, boldFirst: true });
chip(s, 6.95, 4.25, 5.8, "0,94–0,98", "tương quan hạng SHAP giữa 5 mô hình fold", K.indigo, 0.72, 1.6);
label(s, "YẾU TỐ ẢNH HƯỞNG LỚN NHẤT (TRUNG BÌNH |SHAP|)", 0.55, 4.3, 6.0, K.indigo);
table(s, ["Bài", "Yếu tố 1", "Yếu tố 2"], [
  [hl("P1"), "tuổi (0,29)", "số xét nghiệm 24h (0,27)"],
  [hl("P2"), "số lần nhập viện 365 ngày (0,25)", "số ngày từ lần ra viện trước (0,15)"],
  [hl("P3"), "tuổi (0,38)", "nơi xuất viện (0,32)"],
], { x: 0.55, y: 4.67, w: 6.0, colW: [0.6, 2.6, 2.8], rowH: 0.4, leftCols: [1, 2], head: K.indigo, fs: 13 });
takeaway(s, "Giải thích phản ánh đúng mô hình: che 5 yếu tố SHAP lớn nhất làm dự đoán đổi gấp 6–12 lần che ngẫu nhiên.");
s.addNotes("Với mỗi bệnh nhân, hệ thống tính SHAP trên thang log-odds và hiển thị năm yếu tố ảnh hưởng nhất kèm giá trị và chiều tác động. Để chắc giải thích đáng tin, em kiểm bốn tính chất. Tính cộng: tổng đóng góp bằng đúng đầu ra. Ổn định giữa năm mô hình fold từ 0,94 đến 0,98. Che năm yếu tố SHAP lớn nhất làm dự đoán đổi gấp 6 đến 12 lần so với che ngẫu nhiên. Phần lớn đặc trưng có chiều tác động đúng với y văn.");

s = S("Phát hiện thay đổi dữ liệu và thay đổi mô hình", "5", "Bùi Anh Chiến");
{
  const h = img(s, FIG("p1", "drift.png"), 0.55, Y0, 6.0, "Drift P1 theo giai đoạn");
  T(s, "P1: tỷ lệ tử vong quan sát và dự đoán; O/E trước và sau hiệu chỉnh", { x: 0.55, y: Y0 + h + 0.05, w: 6.0, h: 0.32, fontSize: F.cap, italic: true, color: K.muted, margin: 0 });
}
label(s, "P1 QUA 5 GIAI ĐOẠN (THAM CHIẾU 2008–2010)", 6.95, Y0, 5.8, K.red);
table(s, ["Giai đoạn", "Tử vong", "Cột vượt PSI", "AUC miền", "O/E"], [
  ["2011–2013", "4,9%", "54", "0,73", "1,07"],
  ["2014–2016", "5,5%", "84", "0,86", "1,00"],
  ["2017–2019", "6,6%", "90", "0,96", "1,06"],
  [hl("2020–2022"), hl("7,9%"), hl("91"), hl("0,99"), hl("1,14")],
], { x: 6.95, y: 1.72, w: 5.8, colW: [1.5, 1.05, 1.2, 1.1, 0.95], rowH: 0.42, head: K.red });
label(s, "THAY ĐỔI MÔ HÌNH, LÔ 2020–2022", 6.95, 4.0, 5.8, K.red);
table(s, ["Chiến lược", "ROC-AUC", "O/E"], [
  ["Giữ nguyên", "0,833", { text: "1,26", bold: true, color: K.red }],
  ["Hiệu chỉnh intercept", "0,833", { text: "1,16", bold: true, color: K.teal }],
  ["Huấn luyện lại", "0,833", "1,20"],
], { x: 6.95, y: 4.37, w: 5.8, colW: [2.8, 1.5, 1.5], rowH: 0.4, leftCols: [0], head: K.red });
takeaway(s, "Dữ liệu đổi rất rõ (AUC miền 0,99) nhưng thứ hạng giữ nguyên; thứ lệch là hiệu chuẩn, sửa bằng intercept.");
s.addNotes("Em chia dữ liệu thành năm giai đoạn theo năm. Thay đổi dữ liệu đo bằng PSI từng đặc trưng với ngưỡng null theo cỡ lô và bằng một bộ phân loại miền. Ở lô cuối, 91 cột vượt ngưỡng và bộ phân loại phân biệt được lô cuối với lô đầu với AUC 0,99. Thay đổi mô hình đo bằng cách huấn luyện trên 2008–2013 rồi đánh giá từng lô sau. ROC-AUC lô cuối vẫn 0,833, nhưng O/E lên 1,26: mô hình đánh giá thấp nguy cơ. Hiệu chỉnh intercept đưa O/E về 1,16 mà không cần học lại.");

s = S("Phát hiện thay đổi dữ liệu: giám sát từng lô Gold", "5", "Đinh Văn Quốc Chưởng");
label(s, "MỖI LÔ ĐI QUA NĂM BƯỚC", 0.55, Y0, 6.2, K.red);
[["Hồ sơ lô", "một lượt quét"], ["6 trụ cột", "Data SLO"], ["Chẩn đoán", "18 nguyên nhân"], ["Tác động", "bài, cột, ca"], ["Khắc phục", "hướng xử lý"]].forEach(([t, d], i) => {
  const x = 0.55 + i * 1.26;
  box(s, x, 1.72, 1.1, 0.95, t, d, K.red);
  if (i < 4) arr(s, x + 1.11, 2.2, x + 1.25, 2.2, K.red);
});
fcard(s, 0.55, 2.95, 6.2, [["psi_null", "Ngưỡng PSI từng cột lấy từ dữ liệu không drift theo cỡ lô"]], 1.35, K.red);
label(s, "170 SỰ CỐ MÔ PHỎNG, 17 KỊCH BẢN, 510 LÔ SẠCH", 0.55, 4.25, 6.2, K.red);
table(s, ["Phương pháp", "Phát hiện", "Báo động giả"], [
  ["Cổng chất lượng hiện có", "35,3%", "0,0%"],
  ["Thêm PSI > 0,25 mỗi lô", "58,8%", "0,0%"],
  [hl("Đề xuất đầy đủ"), { text: "99,4%", bold: true, color: K.teal }, "0,2%"],
], { x: 0.55, y: 4.62, w: 6.2, colW: [3.3, 1.4, 1.5], rowH: 0.4, leftCols: [0], head: K.red, highlight: [2] });
bars(s, 7.1, Y0, 5.65, "TỶ LỆ SỰ CỐ ĐƯỢC PHÁT HIỆN (%)", [["Cổng hiện có", 35.3], ["Thêm PSI 0,25", 58.8], ["Không cửa sổ", 92.4], ["Đề xuất đầy đủ", 99.4]], K.red, 100, (v) => vc(v) + "%");
chip(s, 7.1, 4.85, 2.75, "12,7 phút", "thời gian phát hiện", K.indigo, 0.72, 1.4);
chip(s, 10.0, 4.85, 2.75, "99,4%", "nguyên nhân đúng xếp đầu", K.teal, 0.72, 1.25);
takeaway(s, "Cổng chất lượng chỉ bắt 35,3% sự cố; giám sát theo Data SLO bắt 99,4% và chỉ ra nguyên nhân.");
s.addNotes("Cổng chất lượng chỉ chạy một lần khi ghi Gold. Để phát hiện thay đổi dữ liệu theo từng lô, em tóm tắt mỗi lô thành một hồ sơ thống kê rồi kiểm tra theo sáu trụ cột Data SLO. Ngưỡng PSI từng cột lấy từ dữ liệu không drift theo cỡ lô, nên ít báo động giả. Khi có vi phạm, bộ chẩn đoán xếp hạng 18 nguyên nhân. Trên 170 sự cố mô phỏng, cổng hiện có phát hiện 35,3%, cách đề xuất phát hiện 99,4% với 0,2% báo động giả. Các kịch bản do nhóm tự thiết kế trên dữ liệu giả.");

s = S("Tính nhất quán của hiệu quả dự đoán giữa các nhóm bệnh nhân", "6", "Bùi Anh Chiến");
label(s, "13 TRỤC NHÓM BỆNH NHÂN", 0.55, Y0, 5.6, K.red);
T(s, "giới, tuổi, giai đoạn, ICU, vị trí chẩn đoán suy tim, phiên bản ICD, loại nhập viện, NT-proBNP, mức thiếu dữ liệu, chủng tộc, bảo hiểm và hai trục giao nhau", { x: 0.55, y: 1.7, w: 5.6, h: 1.0, fontSize: F.body, margin: 0 });
label(s, "SỐ CHÊNH LỆCH CÓ Ý NGHĨA (ROC-AUC VÀ HIỆU CHUẨN)", 0.55, 2.9, 5.6, K.red);
table(s, ["Bài", "Số nhóm", "Thô", "Sau Holm"], [
  [hl("P1"), "46", "4", "1"],
  [hl("P2"), "53", "23", "5"],
  [hl("P3"), "51", "15", "0"],
  [hl("Tổng"), "", hl("42"), { text: "6", bold: true, color: K.teal }],
], { x: 0.55, y: 3.27, w: 5.6, colW: [1.2, 1.4, 1.4, 1.6], rowH: 0.42, head: K.red, highlight: [3] });
label(s, "NHÓM HIỆU CHUẨN KÉM NHẤT: HIỆU CHUẨN LẠI THEO NHÓM", 6.5, Y0, 6.25, K.red);
table(s, ["Bài", "Nhóm", "n", "O/E", "ECE"], [
  [hl("P1"), "Bảo hiểm khác, không ICU", "529", "1,48 → 1,00", "0,044 → 0,037"],
  [hl("P2"), "Chủng tộc không ghi nhận", "1.932", "0,41 → 1,00", "0,107 → 0,013"],
  [hl("P3"), "Chủng tộc Mỹ Latinh", "3.016", "0,81 → 1,00", "0,014 → 0,008"],
], { x: 6.5, y: 1.72, w: 6.25, colW: [0.55, 2.3, 0.75, 1.25, 1.4], rowH: 0.5, leftCols: [1], head: K.red, fs: 14 });
label(s, "CHÊNH LỆCH CÒN LẠI SAU HOLM", 6.5, 3.85, 6.25, K.red);
chip(s, 6.5, 4.22, 6.25, "P2", "nhóm tuổi 18–64, 80+ và nơi xuất viện khác (ROC-AUC)", K.orange, 0.62, 0.8);
chip(s, 6.5, 4.94, 6.25, "P1, P2", "chủng tộc không ghi nhận (hiệu chuẩn)", K.orange, 0.62, 0.8);
takeaway(s, "42 chênh lệch thô còn 6 sau hiệu chỉnh Holm; lệch O/E ở nhóm kém nhất được đưa về 1,00.");
s.addNotes("Em đánh giá hiệu năng và hiệu chuẩn trên 13 trục nhóm bệnh nhân. Vì so rất nhiều nhóm, nếu không hiệu chỉnh sẽ có nhiều chênh lệch giả. Ban đầu có 42 chênh lệch có ý nghĩa, sau hiệu chỉnh Holm còn 6, chủ yếu ở P2 theo nhóm tuổi và nơi xuất viện. Với nhóm hiệu chuẩn kém nhất của mỗi bài, hiệu chuẩn lại theo nhóm đưa O/E về 1,00.");

s = S("Quy trình xem xét thủ công: ca rủi ro cao hoặc độ tin cậy thấp", "7", "Đặng Thái Hà");
label(s, "BẢY LÝ DO GẮN CỜ VÀ CỜ CONFORMAL", 0.55, Y0, 6.0, K.green);
[["Nguy cơ cao", "Gần ngưỡng"], ["Các mô hình fold lệch nhau", "Thiếu nhiều dữ liệu"], ["Ngoài phân phối", "Ngoài khoảng sinh lý"], ["Thiếu xét nghiệm chính", "Tập conformal {0, 1}"]].forEach((row, i) =>
  row.forEach((t, j) => {
    const x = 0.55 + j * 3.05, y = 1.72 + i * 0.55;
    rect(s, x, y, 2.95, 0.47, i === 3 && j === 1 ? K.tint : K.greenTint, i === 3 && j === 1 ? K.indigo : K.green);
    T(s, t, { x, y, w: 2.95, h: 0.47, fontSize: F.body, align: "center", valign: "middle", margin: 0 });
  }));
label(s, "VÒNG ĐỜI MỘT CA DUYỆT", 0.55, 4.08, 6.0, K.green);
[["PENDING", K.grey], ["IN_REVIEW", K.indigo], ["REVIEWED", K.green]].forEach(([t, c], i) => {
  const x = 0.55 + i * 2.05;
  rect(s, x, 4.45, 1.8, 0.55, c);
  T(s, t, { x, y: 4.45, w: 1.8, h: 0.55, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  if (i < 2) arr(s, x + 1.82, 4.72, x + 2.03, 4.72, K.green);
});
T(s, "hoặc ESCALATED; mọi thay đổi ghi vào nhật ký kiểm toán chỉ cho phép ghi thêm", { x: 0.55, y: 5.08, w: 6.0, h: 0.5, fontSize: F.cap, italic: true, color: K.muted, margin: 0 });
label(s, "HÀNG ĐỢI THEO NĂNG LỰC NGƯỜI DUYỆT (TẬP TEST)", 6.95, Y0, 5.8, K.green);
table(s, ["Bài", "Duyệt 10% ca", "Duyệt 20% ca", "Độ phủ conformal"], [
  [hl("P1"), hl("54,9%"), "69,6%", "90,0% / 89,8%"],
  [hl("P2"), "19,7%", "35,4%", "90,1% / 90,5%"],
  [hl("P3"), "36,4%", "56,8%", "89,7% / 91,1%"],
], { x: 6.95, y: 1.72, w: 5.8, colW: [0.7, 1.5, 1.5, 2.1], rowH: 0.44, head: K.green });
T(s, "Tỷ lệ ca dương nằm trong hàng đợi; độ phủ conformal của lớp 0 / lớp 1", { x: 6.95, y: 3.5, w: 5.8, h: 0.3, fontSize: F.cap, italic: true, color: K.muted, margin: 0 });
chip(s, 6.95, 4.0, 5.8, "8,8% / 0,9%", "tỷ lệ tử vong P1 trong và ngoài nhóm gắn cờ", K.green, 0.72, 1.8);
chip(s, 6.95, 4.85, 5.8, "0,069 / 0,009", "Brier P1 ở ca có cờ và ca không cờ", K.indigo, 0.72, 1.8);
takeaway(s, "Duyệt 10% ca có nguy cơ cao nhất đã gặp 54,9% ca tử vong P1, so với 10% nếu chọn ngẫu nhiên.");
s.addNotes("Ca được đưa vào hàng đợi khi gặp ít nhất một trong bảy lý do, hoặc khi tập dự đoán conformal chứa cả hai lớp, nghĩa là mô hình không chắc. Hàng đợi được giới hạn theo năng lực người duyệt, 10 đến 20% số ca. Nếu duyệt 10% số ca có nguy cơ cao nhất, người duyệt đã gặp 54,9% số ca tử vong của P1. Độ phủ conformal xấp xỉ 90% ở cả hai lớp. Ca có cờ có Brier cao hơn nhiều ca không cờ, tức cờ đúng là chỉ ra ca mô hình kém tin cậy. Mỗi ca đi từ PENDING sang IN_REVIEW rồi REVIEWED hoặc ESCALATED, mọi thay đổi ghi vào nhật ký kiểm toán.");

s = S("Kết luận: bảy yêu cầu và số đo đạt được", "0", "Đinh Văn Quốc Chưởng");
[["1", "3,51×", "nhanh hơn với 8 lõi; 1,65× với 2 node EMR; 606,6 triệu dòng"],
 ["2", "27", "cấu hình so sánh; chọn bằng bootstrap ghép cặp theo bệnh nhân"],
 ["3", "0,856", "ROC-AUC P1 trên test; O/E 1,00–1,02 ở cả ba bài"],
 ["4", "0,94–0,98", "độ ổn định giải thích SHAP giữa các mô hình fold"],
 ["5", "1,26 → 1,16", "O/E P1 lô 2020–2022 sau hiệu chỉnh; 99,4% sự cố dữ liệu được phát hiện"],
 ["6", "42 → 6", "chênh lệch giữa các nhóm bệnh nhân sau hiệu chỉnh Holm"],
 ["7", "54,9%", "ca tử vong P1 nằm trong 10% ca được duyệt"]].forEach(([k, b, t], i) => {
  const y = Y0 + i * 0.56;
  rect(s, 0.55, y, 0.55, 0.48, REQC[k]);
  T(s, k, { x: 0.55, y, w: 0.55, h: 0.48, fontSize: 17, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, 1.1, y, 7.25, 0.48, K.greyTint);
  T(s, b, { x: 1.15, y, w: 1.75, h: 0.48, fontSize: 18, bold: true, color: REQC[k], align: "center", valign: "middle", margin: 0 });
  T(s, t, { x: 2.95, y, w: 5.35, h: 0.48, fontSize: 14, valign: "middle", margin: 0 });
});
[["Hạn chế", "Dữ liệu một bệnh viện; EMR mới đo hai điểm; P2 chỉ đạt ROC-AUC 0,681.", K.red, K.redTint],
 ["Hướng phát triển", "Kiểm định ngoài trên dữ liệu khác và dữ liệu Việt Nam; thử nghiệm duyệt ca cùng bác sĩ.", K.teal, K.tealTint]].forEach(([t, d, c, f], i) => {
  const y = Y0 + i * 2.0;
  rrect(s, 8.7, y, 4.05, 1.8, f, c, 1);
  rect(s, 8.7, y, 4.05, 0.45, c);
  T(s, t, { x: 8.82, y, w: 3.8, h: 0.45, fontSize: F.body, bold: true, color: K.white, valign: "middle", margin: 0 });
  T(s, d, { x: 8.82, y: y + 0.52, w: 3.8, h: 1.2, fontSize: F.body, margin: 0 });
});
takeaway(s, "HeartGuard AI không chỉ đưa ra xác suất, mà còn cho biết khi nào xác suất đó tin được.", 5.55);
T(s, "Nguyên mẫu nghiên cứu, không dùng cho mục đích lâm sàng.", { x: 0.55, y: 6.25, w: 12.2, h: 0.35, fontSize: F.cap, italic: true, color: K.muted, margin: 0 });
s.addNotes("Em tổng kết theo bảy yêu cầu của đề, mỗi yêu cầu một số đo trên dữ liệu thật. Hạn chế là dữ liệu chỉ từ một bệnh viện, cụm EMR mới đo hai điểm và P2 còn khó. Hướng tiếp theo là kiểm định ngoài và thử nghiệm duyệt ca cùng bác sĩ.");

s = S("Phân công công việc", "0", "Đinh Văn Quốc Chưởng");
table(s, ["Thành viên", "Phần việc chính", "Yêu cầu"], [
  ["Đinh Văn Quốc Chưởng", "Kiến trúc; Silver → Gold; cổng chất lượng, lineage; chia tập; giám sát sự cố dữ liệu; vận hành AWS", "1, 5"],
  ["Đoàn Thái Hùng", "Nạp Bronze; Bronze → Silver; phễu labevents; đo hiệu năng Spark trên EC2 và EMR", "1"],
  ["Tôn Thiện Khoẻ", "Ba họ mô hình; Optuna; CV và bootstrap; mở tập test; đóng gói; SHAP", "2, 3, 4"],
  ["Đặng Thái Hà", "Cohort và nhãn; thang điểm lâm sàng; hiệu chuẩn và ngưỡng; quy trình duyệt ca", "3, 7"],
  ["Bùi Anh Chiến", "Nhóm bệnh nhân; drift; phân tích độ nhạy; API, PostgreSQL, web, Docker", "5, 6"],
], { y: Y0, colW: [2.9, 7.9, 1.4], rowH: 0.78, leftCols: [1], head: K.indigo, boldFirst: true });
takeaway(s, "Em xin cảm ơn thầy cô đã lắng nghe.", 6.2);
s.addNotes("Đây là phân công của nhóm. Nhóm em xin cảm ơn thầy cô và xin nhận câu hỏi.");

pres.writeFile({ fileName: OUT }).then((f) => console.log("wrote", f, pres._slides.length, "slides"));
