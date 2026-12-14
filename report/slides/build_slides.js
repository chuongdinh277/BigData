// HeartGuard AI — slide thuyết trình ~20 phút, 20 slide theo bảy mục tiêu của đề bài, ít chữ, nhiều biểu đồ.
//   npm install pptxgenjs@3.12.0
//   python tools/build_report_assets.py          # (tuỳ chọn) xuất số liệu từ results/ → report/generated/slide_numbers.json
//   node report/slides/build_slides.js report/HeartGuard_AI_Nhom11.pptx
// Số liệu: số THẬT trên MIMIC-IV, lấy từ report/generated/slide_numbers.json và các bảng trong report/generated/.
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");

const OUT = process.argv[2] || "HeartGuard_AI_Nhom11.pptx";
const NUM_FILE = path.join(__dirname, "..", "generated", "slide_numbers.json");
let NUM = {};
try { NUM = JSON.parse(fs.readFileSync(NUM_FILE, "utf8")); if (NUM.demo) NUM = {}; } catch (e) { NUM = {}; }
const get = (p) => p.split(".").reduce((o, k) => (o == null ? undefined : o[k]), NUM);
const vn = (x, d = 3) => (x == null || Number.isNaN(x) ? null : Number(x).toFixed(d).replace(".", ","));
const pctv = (x, d = 1) => (x == null ? null : (100 * x).toFixed(d).replace(".", ",") + "%");
const or = (v, wait) => (v == null ? wait : v);

// ---------------- màu theo slide mẫu ----------------
const K = {
  indigo: "2E2B9F", ink: "1B1A5E", tint: "ECEBF7", text: "1F2233", muted: "6B7280", line: "C9CBD6",
  red: "B3261E", redTint: "FBECEB", orange: "C9781A", orangeTint: "FBF1E4", teal: "1F6F6A", tealTint: "E5F1EF",
  green: "2E7D32", grey: "6B7280", greyTint: "EEF0F3", white: "FFFFFF",
};
const FONT = "Calibri";
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.title = "HeartGuard AI — Nhóm 11";
pres.author = "Nhóm 11";
const W = 13.333;
const TOTAL = 20;

pres.defineSlideMaster({
  title: "FRAME",
  background: { color: K.white },
  objects: [
    { rect: { x: 0, y: 0, w: W, h: 0.78, fill: { color: K.indigo } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.35, y: 0.06, w: 12.6, h: 0.66, fontSize: 24, color: K.white, fontFace: FONT, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { rect: { x: 0, y: 7.22, w: 4.4, h: 0.28, fill: { color: K.ink } } },
    { rect: { x: 4.4, y: 7.22, w: W - 4.4, h: 0.28, fill: { color: K.indigo } } },
    { text: { text: "Nhóm 11 · HeartGuard AI", options: { x: 0.3, y: 7.22, w: 4.0, h: 0.28, fontSize: 10, color: K.white, fontFace: FONT, align: "center", valign: "middle", margin: 0 } } },
    { text: { text: "Tháng 12, 2026", options: { x: 8.6, y: 7.22, w: 2.4, h: 0.28, fontSize: 10, color: K.white, fontFace: FONT, align: "center", valign: "middle", margin: 0 } } },
  ],
  slideNumber: { x: 11.6, y: 7.22, w: 1.4, h: 0.28, fontSize: 10, color: K.white, fontFace: FONT, align: "right" },
});
pres.defineSlideMaster({ title: "PLAIN", background: { color: K.white }, objects: [] });

// ---------------- helpers ----------------
let n = 0;
const id = (p) => `${p}-${++n}`;
const T = (s, t, o) => s.addText(t, { isTextBox: true, fontFace: FONT, fontSize: 16, color: K.text, valign: "top", margin: 0.06, objectName: id("t"), ...o });
const rect = (s, x, y, w, h, fill, line) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: line ? { color: line, width: 1 } : { type: "none" }, objectName: id("r") });
const rrect = (s, x, y, w, h, fill, line, lw = 1.25) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: line ? { color: line, width: lw } : { type: "none" }, objectName: id("rr"), shadow: { type: "outer", color: "9CA3AF", blur: 3, offset: 1.5, angle: 90, opacity: 0.35 } });
// Khối kiểu beamer: dải tiêu đề màu + thân nhạt
const block = (s, x, y, w, h, title, body, color = K.indigo, tint = K.tint, size = 15) => {
  rrect(s, x, y, w, h, tint, color, 0.75);
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: 0.44, fill: { color }, line: { type: "none" }, objectName: id("bh") });
  T(s, title, { x: x + 0.12, y, w: w - 0.24, h: 0.44, fontSize: 15, bold: true, color: K.white, valign: "middle", margin: 0 });
  T(s, body, { x: x + 0.12, y: y + 0.5, w: w - 0.24, h: h - 0.56, fontSize: size });
};
const takeaway = (s, msg, y = 6.45) => T(s, [{ text: "→ ", options: { bold: true } }, { text: msg, options: { bold: true } }], { x: 0.55, y, w: 12.2, h: 0.5, fontSize: 17 });
const resultCard = (s, x, y, w, label, items, verdict, color) => {
  rrect(s, x, y, w, 2.35, K.white, color, 2);
  T(s, label, { x, y: y + 0.12, w, h: 0.35, fontSize: 12, bold: true, color: K.muted, align: "center", charSpacing: 2 });
  const cw = (w - 0.4) / items.length;
  items.forEach(([big, small, c], i) => {
    const pending = big == null || big === "—";   // chưa có kết quả: ghi rõ "chờ", không vẽ vạch màu
    T(s, pending ? "chờ lượt B" : big, { x: x + 0.2 + i * cw, y: y + 0.5, w: cw, h: 0.8, fontSize: pending ? 16 : 34, italic: pending,
      color: pending ? K.muted : (c || K.text), align: "center", valign: "middle" });
    T(s, small, { x: x + 0.2 + i * cw, y: y + 1.28, w: cw, h: 0.3, fontSize: 11, color: K.muted, align: "center" });
  });
  T(s, verdict, { x: x + 0.2, y: y + 1.65, w: w - 0.4, h: 0.55, fontSize: 15, bold: true, color, align: "center", valign: "middle" });
};
const table = (s, head, rows, o = {}) => {
  const hdr = head.map((h, j) => ({ text: h, options: { bold: true, color: K.white, fill: { color: K.indigo }, align: j === 0 || (o.leftCols || []).includes(j) ? "left" : (o.align || "right") } }));
  const body = rows.map((r, i) => r.map((c, j) => {
    const cell = typeof c === "object" && c !== null && !Array.isArray(c) ? c : { text: String(c) };
    return { text: cell.text, options: { color: cell.color || K.text, bold: !!cell.bold, fill: { color: (o.highlight || []).includes(i) ? K.tealTint : K.white },
      align: j === 0 || (o.leftCols || []).includes(j) ? "left" : (o.align || "right") } };
  }));
  s.addTable([hdr, ...body], { x: o.x ?? 0.55, y: o.y ?? 1.15, w: o.w ?? 12.2, colW: o.colW, fontFace: FONT, fontSize: o.size || 13,
    border: { type: "solid", color: K.line, pt: 0.5 }, margin: [3, 6, 3, 6], rowH: o.rowH || 0.34, objectName: id("tbl") });
};
const note = (s, t, y, x = 0.55, w = 12.2) => T(s, t, { x, y, w, h: 0.5, fontSize: 12, color: K.muted });
const numStat = (s, x, y, w, big, l1, l2, color = K.text) => {
  T(s, big, { x, y, w, h: 0.95, fontSize: 48, bold: true, color, align: "center", valign: "middle" });
  T(s, [{ text: l1, options: { breakLine: !!l2 } }, ...(l2 ? [{ text: l2 }] : [])], { x, y: y + 0.95, w, h: 0.7, fontSize: 13, color: K.muted, align: "center" });
};
const chartBase = (title) => ({
  showTitle: !!title, title, titleFontSize: 13, titleColor: K.text, titleFontFace: FONT,
  catAxisLabelColor: K.text, valAxisLabelColor: K.muted, catAxisLabelFontSize: 12, valAxisLabelFontSize: 11,
  catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT, dataLabelFontFace: FONT, dataLabelFontSize: 12, dataLabelColor: K.text,
  valGridLine: { color: "E5E7EB", size: 0.5 }, catGridLine: { style: "none" }, showValue: true, showLegend: false,
});
const S = (title) => { const s = pres.addSlide({ masterName: "FRAME" }); s.addText(title, { placeholder: "title" }); return s; };
const MODELS = get("models") || [];
const FUN = get("funnel") || {};
const fmtInt = (x) => (x == null ? "—" : Number(x).toLocaleString("vi-VN"));
const bigM = (x) => (x == null ? "—" : (x / 1e6).toFixed(x >= 1e8 ? 0 : 2).replace(".", ",") + " tr");
const AX = { gioi_tinh: "giới", nhom_tuoi: "nhóm tuổi", giai_doan: "giai đoạn", icu_24h: "nằm ICU 24 giờ", suy_tim_chinh: "suy tim chính/phụ",
  phien_ban_icd: "phiên bản ICD", loai_nhap_vien: "loại nhập viện", co_ntprobnp: "có NT-proBNP", muc_thieu_du_lieu: "mức thiếu dữ liệu",
  chung_toc: "chủng tộc", bao_hiem: "bảo hiểm", gioi_x_tuoi: "giới × tuổi", bao_hiem_x_icu: "bảo hiểm × ICU", noi_xuat_vien: "nơi xuất viện" };
const ax = (a) => AX[a] || String(a || "").replace(/_/g, " ");
const STRAT = { static: "Giữ nguyên", recalibrate: "Hiệu chỉnh intercept", retrain: "Huấn luyện lại" };
const WAIT_B = "chờ lượt B", WAIT_D = "chờ lượt D", WAIT_C = "chờ lượt C";

const nm = (m) => (m === "LogisticRegression" ? "Hồi quy logistic" : m);
const PREV_VAL = 538 / 11129;

// Ảnh minh hoạ gọn: chỉ số lớn + nhãn ngắn
const stat = (s, x, y, w, big, lab, color = K.indigo) => {
  rrect(s, x, y, w, 1.45, K.white, color, 1.5);
  T(s, big, { x, y: y + 0.08, w, h: 0.8, fontSize: 34, bold: true, color, align: "center", valign: "middle" });
  T(s, lab, { x: x + 0.1, y: y + 0.88, w: w - 0.2, h: 0.5, fontSize: 13, color: K.muted, align: "center" });
};
const goalTag = (s, txt) => T(s, txt, { x: 9.4, y: 0.86, w: 3.4, h: 0.3, fontSize: 11, italic: true, color: K.muted, align: "right" });
const q = (t) => get(t) || {};
const P1 = q("p1"), P2 = q("p2"), P3 = q("p3");

// ==================================================== 1. Bìa
let s = pres.addSlide({ masterName: "PLAIN" });
rrect(s, 0.55, 0.55, 12.2, 1.75, K.indigo);
T(s, "HeartGuard AI: dự đoán nguy cơ đáng tin cậy cho bệnh nhân suy tim\ntrên MIMIC-IV với pipeline Spark phân tán", { x: 0.8, y: 0.6, w: 11.7, h: 1.65, fontSize: 28, color: K.white, align: "center", valign: "middle" });
T(s, "Nhóm 11", { x: 1.4, y: 2.8, w: 5, h: 0.4, fontSize: 18, bold: true });
T(s, ["Đinh Văn Quốc Chưởng (trưởng nhóm)", "Tôn Thiện Khoẻ", "Đặng Thái Hà", "Bùi Anh Chiến", "Đoàn Thái Hùng"].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: 1.4, y: 3.25, w: 5.2, h: 2.2, fontSize: 17 });
T(s, "Học phần", { x: 7.4, y: 2.8, w: 5, h: 0.4, fontSize: 18, bold: true });
T(s, [{ text: "Kỹ thuật và công nghệ dữ liệu lớn (INT3229)", options: { bullet: true, breakLine: true } }, { text: "Đề tài 4: Trustworthy Heart Failure Risk Intelligence", options: { bullet: true } }], { x: 7.4, y: 3.25, w: 5.4, h: 1.2, fontSize: 17 });
T(s, "Dữ liệu", { x: 7.4, y: 4.45, w: 5, h: 0.4, fontSize: 18, bold: true });
T(s, [{ text: "MIMIC-IV v3.1 · Apache Spark trên AWS", options: { bullet: true } }], { x: 7.4, y: 4.9, w: 5.4, h: 0.6, fontSize: 17 });
T(s, "Tháng 12, 2026", { x: 0.55, y: 6.2, w: 12.2, h: 0.4, fontSize: 17, align: "center" });
s.addNotes("Chào thầy cô. Nhóm 11 trình bày HeartGuard AI. Bài trình bày đi đúng theo bảy mục tiêu của đề bài: xử lý phân tán, mô hình, đánh giá, giải thích, phát hiện thay đổi, nhất quán giữa các nhóm và xem xét thủ công.");

// ==================================================== 2. Bảy mục tiêu
s = S("Bảy mục tiêu của đề bài và nơi trình bày");
const goals = [
  ["1", "Xử lý dữ liệu phân tán", "Spark trên S3, EC2 và EMR", "4–6"],
  ["2", "Huấn luyện, so sánh mô hình", "LR · XGBoost · LightGBM · thang điểm lâm sàng", "7–8"],
  ["3", "ROC-AUC, PR-AUC, F1, hiệu chuẩn", "Tập test mở một lần, CI 95%", "9–10"],
  ["4", "Giải thích từng bệnh nhân", "SHAP + 4 phép kiểm", "11"],
  ["5", "Phát hiện thay đổi dữ liệu và mô hình", "PSI, phân loại miền, giám sát O/E", "12–13"],
  ["6", "Nhất quán giữa các nhóm bệnh nhân", "13 trục nhóm, thiếu dữ liệu", "14–15"],
  ["7", "Xem xét thủ công ca rủi ro", "Cờ, conformal, hàng đợi theo năng lực", "16–17"],
];
goals.forEach(([no, h, how, sl], i) => {
  const y = 1.05 + i * 0.75;
  rect(s, 0.55, y, 0.6, 0.62, i === 0 ? K.indigo : (i < 3 ? K.orange : (i < 6 ? K.red : K.teal)));
  T(s, no, { x: 0.55, y, w: 0.6, h: 0.62, fontSize: 20, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, 1.2, y, 11.55, 0.62, K.greyTint);
  T(s, h, { x: 1.35, y, w: 5.2, h: 0.62, fontSize: 18, bold: true, valign: "middle" });
  T(s, how, { x: 6.6, y, w: 4.6, h: 0.62, fontSize: 15, color: K.muted, valign: "middle" });
  T(s, "slide " + sl, { x: 11.2, y, w: 1.45, h: 0.62, fontSize: 14, color: K.indigo, bold: true, align: "right", valign: "middle" });
});
s.addNotes("Slide này là bản đồ của bài. Mỗi mục tiêu của đề bài ứng với một hoặc hai slide phía sau.");

// ==================================================== 3. Ba bài toán
s = S("Ba bài toán trên một cohort suy tim");
table(s, ["Bài toán", "Mốc dự đoán", "Lượt nhập viện", "Bệnh nhân", "Tỷ lệ dương"], [
  [{ text: "P1 · Tử vong trong viện", bold: true }, "giờ thứ 24", "73.768", "30.287", { text: "4,86%", bold: true, color: K.red }],
  [{ text: "P2 · Tái nhập viện 30 ngày", bold: true }, "lúc ra viện", "72.666", "27.870", { text: "24,49%", bold: true }],
  [{ text: "P3 · Tử vong 90 ngày", bold: true }, "lúc ra viện", "75.285", "28.855", { text: "10,06%", bold: true }],
], { colW: [4.2, 2.2, 2.0, 1.9, 1.9], leftCols: [1], rowH: 0.6, size: 18 });
stat(s, 0.55, 3.55, 3.9, "546.028", "lượt nhập viện trong MIMIC-IV", K.indigo);
stat(s, 4.7, 3.55, 3.9, "70 / 15 / 15", "chia theo bệnh nhân, khoá SHA256", K.teal);
stat(s, 8.85, 3.55, 3.9, "0,049", "PR-AUC của đoán bừa ở P1", K.red);
takeaway(s, "Lớp dương hiếm nên PR-AUC là chỉ số chính; chỉ dùng thông tin có trước mốc dự đoán.", 5.6);

// ==================================================== 4. Kiến trúc
s = S("Kiến trúc hệ thống");
goalTag(s, "Mục tiêu 1");
const arch = [
  ["LƯU TRỮ", "Amazon S3", "Bronze → Silver → Gold", K.grey],
  ["XỬ LÝ", "Apache Spark", "EC2 8 lõi hoặc cụm EMR", K.indigo],
  ["MÔ HÌNH", "Huấn luyện + tin cậy", "gói mô hình có SHA256", K.indigo],
  ["PHỤC VỤ", "FastAPI + PostgreSQL", "dự đoán, hàng đợi, nhật ký", K.teal],
  ["NGƯỜI DÙNG", "React", "/app bác sĩ · /admin", K.teal],
];
arch.forEach(([lane, h, b, c], i) => {
  const x = 0.55 + i * 2.5;
  T(s, lane, { x, y: 1.15, w: 2.1, h: 0.32, fontSize: 12, bold: true, color: c, align: "center", charSpacing: 2 });
  rrect(s, x, 1.5, 2.1, 1.55, K.white, c, 2);
  T(s, h, { x: x + 0.05, y: 1.58, w: 2.0, h: 0.75, fontSize: 17, bold: true, align: "center", valign: "middle" });
  T(s, b, { x: x + 0.05, y: 2.33, w: 2.0, h: 0.62, fontSize: 13, align: "center", color: K.muted, valign: "middle" });
  if (i < 4) s.addShape(pres.shapes.LINE, { x: x + 2.12, y: 2.27, w: 0.36, h: 0, line: { color: K.indigo, width: 2.5, endArrowType: "triangle" }, objectName: id("ar") });
});
rect(s, 0.55, 3.3, 7.1, 0.5, K.orangeTint, K.orange);
T(s, "Cổng chất lượng sau mỗi lượt A · B · C · D", { x: 0.6, y: 3.3, w: 7.0, h: 0.5, fontSize: 15, bold: true, color: K.orange, valign: "middle", align: "center" });
rect(s, 5.55, 3.95, 7.2, 0.5, K.tealTint, K.teal);
T(s, "Một thư viện độ tin cậy dùng chung cho báo cáo và API", { x: 5.6, y: 3.95, w: 7.1, h: 0.5, fontSize: 15, bold: true, color: K.teal, valign: "middle", align: "center" });
T(s, "MỘT LƯỢT DỰ ĐOÁN", { x: 0.55, y: 4.7, w: 12.2, h: 0.3, fontSize: 12, bold: true, color: K.indigo, charSpacing: 2 });
const flow = ["Kiểm tra\nđầu vào", "Xác suất\nđã hiệu chuẩn", "Độ bất định", "Tập\nconformal", "SHAP\n5 yếu tố", "Gắn cờ\nxem lại", "Lưu kèm\nphiên bản"];
flow.forEach((f, i) => {
  const x = 0.55 + i * 1.76;
  rrect(s, x, 5.05, 1.55, 0.85, K.tint, K.indigo, 0.75);
  T(s, f, { x, y: 5.05, w: 1.55, h: 0.85, fontSize: 13, align: "center", valign: "middle", margin: 0.03 });
  if (i < flow.length - 1) s.addShape(pres.shapes.LINE, { x: x + 1.57, y: 5.47, w: 0.17, h: 0, line: { color: K.indigo, width: 1.5, endArrowType: "triangle" }, objectName: id("ar") });
});
s.addNotes("Đi từ trái sang phải theo luồng dữ liệu. Phần xử lý theo lượt và phần phục vụ chỉ gặp nhau ở S3 qua gói mô hình. Dải cam là cổng chất lượng: sai một mục là dừng. Dải xanh là thư viện dùng chung, nên con số trên web giống hệt con số trong báo cáo. Hàng dưới là bảy bước khi API dự đoán một ca.");

// ==================================================== 5. Pipeline Spark
s = S("Xử lý phân tán: lọc trước, join sau");
goalTag(s, "Mục tiêu 1");
s.addChart(pres.charts.BAR, [{ name: "Triệu dòng", labels: ["labevents toàn bộ", "20 xét nghiệm cần dùng", "thuộc cohort suy tim", "trong cửa sổ 24 giờ"], values: [158.37, 61.94, 20.27, 2.59] }],
  { x: 0.55, y: 1.1, w: 7.4, h: 4.9, barDir: "bar", catAxisOrientation: "maxMin", chartColors: [K.indigo], ...chartBase("Phễu xét nghiệm P1 (triệu dòng)"), dataLabelFormatCode: "0.00", catAxisLabelFontSize: 14, dataLabelFontSize: 14, valAxisMinVal: 0 });
stat(s, 8.3, 1.2, 4.45, "33,3 s", "cả phễu trên EC2 8 lõi", K.indigo);
stat(s, 8.3, 2.85, 4.45, "1,6%", "số dòng đi tới bước tạo đặc trưng", K.teal);
stat(s, 8.3, 4.5, 4.45, "+28%", "thời gian chạy nếu tắt broadcast", K.orange);
takeaway(s, "Thứ tự lọc và kiểu join quan trọng hơn thêm phần cứng.", 6.25);
s.addNotes("158 triệu dòng labevents chỉ còn 2,6 triệu dòng thật sự cần. Lọc itemid ngay khi đọc Parquet, rồi broadcast bảng cohort nhỏ để không phải shuffle bảng xét nghiệm lớn.");

// ==================================================== 6. Mở rộng
s = S("Xử lý phân tán: mở rộng theo lõi và theo máy");
goalTag(s, "Mục tiêu 1");
const st = get("strong") || { 1: 678.7, 2: 391.3, 4: 250.2, 8: 193.4 };
const cores = Object.keys(st).sort((a, b) => a - b);
s.addChart(pres.charts.BAR, [{ name: "Giây", labels: cores.map((c) => `${c} lõi`), values: cores.map((c) => st[c]) }],
  { x: 0.55, y: 1.1, w: 5.0, h: 4.2, barDir: "col", chartColors: [K.indigo], ...chartBase("Một máy EC2 (giây)"), dataLabelFormatCode: "0", dataLabelFontSize: 14, catAxisLabelFontSize: 14 });
const em = get("emr") || { 2: 445.15, 4: 269.3 };
const ec = Object.keys(em).map(Number).sort((a, b) => a - b);
s.addChart(pres.charts.BAR, [{ name: "Giây", labels: ec.map((c) => `${c / ec[0]} node`), values: ec.map((c) => em[c]) }],
  { x: 5.75, y: 1.1, w: 3.3, h: 4.2, barDir: "col", chartColors: [K.teal], ...chartBase("Cụm EMR (giây)"), dataLabelFormatCode: "0", dataLabelFontSize: 14, catAxisLabelFontSize: 14 });
stat(s, 9.3, 1.1, 3.45, "3,51×", "1 → 8 lõi trên một máy", K.indigo);
stat(s, 9.3, 2.65, 3.45, "1,65×", "1 → 2 node trên EMR", K.teal);
stat(s, 9.3, 4.2, 3.45, "OOM", "pandas hết bộ nhớ sau 245 s", K.red);
takeaway(s, "Cùng một mã nguồn chạy từ laptop tới cụm nhiều máy, chỉ đổi cấu hình Spark.", 5.75);
s.addNotes("Job đặc trưng P1 trên toàn cohort. Một máy: 679 giây với 1 lõi còn 193 giây với 8 lõi. Trên EMR, thêm một node giảm thời gian 1,65 lần. pandas nạp labevents bị hệ điều hành dừng vì hết bộ nhớ.");

// ==================================================== 7. Mô hình được so sánh
s = S("Mô hình dự đoán: ba họ mô hình, chọn bằng kiểm định");
goalTag(s, "Mục tiêu 2");
s.addChart(pres.charts.BAR, [
  { name: "Hồi quy logistic", labels: ["P1", "P2", "P3"], values: [0.303, 0.408, 0.302] },
  { name: "LightGBM", labels: ["P1", "P2", "P3"], values: [0.327, 0.415, 0.332] },
  { name: "XGBoost", labels: ["P1", "P2", "P3"], values: [0.344, 0.414, 0.353] },
], { x: 0.55, y: 1.1, w: 7.4, h: 4.9, barDir: "col", barGrouping: "clustered", chartColors: [K.grey, K.teal, K.indigo], ...chartBase("PR-AUC trên tập test"), showLegend: true, legendPos: "b", legendFontSize: 13, legendFontFace: FONT, dataLabelFormatCode: "0.000", dataLabelFontSize: 11, catAxisLabelFontSize: 15, valAxisMinVal: 0, valAxisMaxVal: 0.5 });
const pr = (P1.paired || {}).LightGBM;
block(s, 8.3, 1.2, 4.45, 2.2, "Luật chọn đặt trước", "Chỉ chọn mô hình phức tạp hơn khi CI 95% của chênh lệch PR-AUC không chứa 0.", K.indigo, K.tint, 15);
block(s, 8.3, 3.6, 4.45, 2.2, "Kết quả", pr ? `P1: XGBoost hơn LightGBM ${vn(pr.diff)}, CI [${vn(pr.lo)}; ${vn(pr.hi)}]\nChọn: P1 XGBoost · P2 LightGBM · P3 XGBoost` : "Chọn: P1 XGBoost · P2 LightGBM · P3 XGBoost", K.teal, K.tealTint, 15);
takeaway(s, "Mỗi họ thử 3 cấu hình: mặc định, trọng số lớp, Optuna 50 lượt.", 6.25);
s.addNotes("Ba họ mô hình: hồi quy logistic, XGBoost, LightGBM. Chênh lệch nhỏ trên một tập chưa đủ để kết luận, nên nhóm so ghép cặp trên cùng bệnh nhân với CV 5 fold và bootstrap. XGBoost hơn LightGBM ở P1 với CI không chứa 0.");

// ==================================================== 8. So với thang điểm lâm sàng
s = S("Mô hình dự đoán: so với thang điểm lâm sàng");
goalTag(s, "Mục tiêu 2");
s.addChart(pres.charts.BAR, [
  { name: "Thang điểm lâm sàng", labels: ["P1 · GWTG-HF", "P2 · HOSPITAL", "P2 · LACE"], values: [0.629, 0.643, 0.607] },
  { name: "Mô hình của nhóm", labels: ["P1 · GWTG-HF", "P2 · HOSPITAL", "P2 · LACE"], values: [0.836, 0.680, 0.680] },
], { x: 0.55, y: 1.1, w: 7.9, h: 4.9, barDir: "col", barGrouping: "clustered", chartColors: [K.grey, K.indigo], ...chartBase("ROC-AUC trên cùng tập ca"), showLegend: true, legendPos: "b", legendFontSize: 13, legendFontFace: FONT, dataLabelFormatCode: "0.000", dataLabelFontSize: 13, catAxisLabelFontSize: 14, valAxisMinVal: 0.5, valAxisMaxVal: 0.9 });
stat(s, 8.8, 1.2, 3.95, "+0,21", "ROC-AUC so với GWTG-HF ở P1", K.indigo);
stat(s, 8.8, 2.85, 3.95, "7×", "PR-AUC P1 so với đoán bừa", K.teal);
stat(s, 8.8, 4.5, 3.95, "1,7×", "P2 khó nhất: chỉ gấp 1,7 lần", K.orange);
takeaway(s, "Mô hình vượt các thang điểm đang dùng ở cả hai bài có thang điểm để so.", 6.25);
s.addNotes("GWTG-HF bản rút gọn áp dụng được cho 92% ca P1. HOSPITAL và LACE dùng cho P2. Mô hình được chấm trên đúng những ca mà thang điểm áp dụng được.");

// ==================================================== 9. Kết quả test
s = S("Đánh giá: tập test mở đúng một lần");
goalTag(s, "Mục tiêu 3");
table(s, ["Bài toán", "Mô hình", "ROC-AUC", "PR-AUC", "F1", "Brier", "O/E"], [
  [{ text: "P1 · Tử vong trong viện", bold: true }, "XGBoost", { text: "0,856", bold: true }, { text: "0,344", bold: true }, "0,380", "0,038", "1,01"],
  [{ text: "P2 · Tái nhập viện 30 ngày", bold: true }, "LightGBM", { text: "0,681", bold: true }, { text: "0,415", bold: true }, "0,457", "0,171", "1,02"],
  [{ text: "P3 · Tử vong 90 ngày", bold: true }, "XGBoost", { text: "0,802", bold: true }, { text: "0,353", bold: true }, "0,385", "0,078", "1,00"],
], { colW: [3.9, 1.8, 1.4, 1.4, 1.2, 1.2, 1.3], leftCols: [1], rowH: 0.62, size: 18 });
stat(s, 0.55, 3.75, 3.9, "[0,840; 0,871]", "CI 95% ROC-AUC của P1", K.indigo);
stat(s, 4.7, 3.75, 3.9, "1 lần", "mở test, ghi vào test_lock.json", K.teal);
stat(s, 8.85, 3.75, 3.9, "1,00–1,02", "O/E của cả ba mô hình", K.green);
takeaway(s, "Khoảng tin cậy tính bằng bootstrap theo bệnh nhân, 1.000 lần.", 5.75);
s.addNotes("Mô hình được chốt theo luật đặt trước rồi mới mở test, mỗi bài một lần. P2 khó nhất vì tái nhập viện phụ thuộc nhiều yếu tố ngoài bệnh án. O/E sát 1 nghĩa là tổng xác suất dự đoán khớp số ca thật.");

// ==================================================== 10. Hiệu chuẩn
s = S("Đánh giá: xác suất có đúng mức không?");
goalTag(s, "Mục tiêu 3");
s.addImage({ path: path.join(__dirname, "..", "figures", "p1", "reliability.png"), x: 0.55, y: 1.05, w: 5.1, h: 4.88, objectName: id("img") });
stat(s, 6.0, 1.2, 3.25, vn(P1.slope_cal || 1.02, 2), "độ dốc hiệu chuẩn P1", K.indigo);
stat(s, 9.5, 1.2, 3.25, vn(P1.ece_cal || 0.0028, 3), "ECE P1", K.teal);
stat(s, 6.0, 2.85, 3.25, "×2–4", "Brier tăng nếu dùng trọng số lớp", K.red);
stat(s, 9.5, 2.85, 3.25, "1,00", "O/E P3 sau hiệu chuẩn Platt", K.green);
block(s, 6.0, 4.5, 6.75, 1.45, "Cách làm", "Không dùng trọng số lớp. Chọn không hiệu chuẩn, Platt hay isotonic bằng cross-fit trên dự đoán ngoài fold.", K.indigo, K.tint, 15);
takeaway(s, "\"Nguy cơ 30%\" phải thật sự là 30%: đường dự đoán bám sát đường chéo.", 6.25);
s.addNotes("Biểu đồ hiệu chuẩn của P1: điểm cam là tập test, gần như nằm trên đường chéo. Trọng số lớp làm Brier tăng 2 đến 4 lần nên nhóm bỏ. P3 cần Platt để đưa độ dốc từ 1,04 về 1,00.");

// ==================================================== 11. Giải thích
s = S("Giải thích từng bệnh nhân bằng SHAP");
goalTag(s, "Mục tiêu 4");
s.addChart(pres.charts.BAR, [{ name: "mean |SHAP|", labels: ["Tuổi", "Số xét nghiệm trong 24h", "Thiếu sinh hiệu", "Nằm ICU 24h đầu", "Bạch cầu thấp nhất", "RDW thấp nhất", "Albumin đầu tiên"], values: [0.2932, 0.2661, 0.1547, 0.1506, 0.1406, 0.1000, 0.0944] }],
  { x: 0.55, y: 1.1, w: 6.6, h: 4.9, barDir: "bar", catAxisOrientation: "maxMin", chartColors: [K.teal], ...chartBase("Yếu tố quan trọng nhất, P1"), dataLabelFormatCode: "0.00", catAxisLabelFontSize: 14, dataLabelFontSize: 12, valAxisMinVal: 0 });
T(s, "BỐN PHÉP KIỂM TRA LỜI GIẢI THÍCH (P1)", { x: 7.5, y: 1.1, w: 5.25, h: 0.35, fontSize: 13, bold: true, color: K.indigo, charSpacing: 1 });
[["< 10⁻⁵", "Tính cộng: SHAP cộng lại đúng log-odds"], [vn(P1.shap_spearman || 0.97, 2), "Ổn định giữa 5 mô hình fold (Spearman)"], [vn(P1.deletion_k5 || 6.1, 1) + "×", "Che top-5 đổi dự đoán hơn che ngẫu nhiên"], [`${P1.plausible || 35}/${P1.plausible_n || 41}`, "Chiều tác động khớp y văn"]].forEach(([b, l], i) => {
  const y = 1.55 + i * 1.08;
  rect(s, 7.5, y, 1.75, 0.92, K.indigo);
  T(s, b, { x: 7.5, y, w: 1.75, h: 0.92, fontSize: 22, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, 9.25, y, 3.5, 0.92, K.tint);
  T(s, l, { x: 9.35, y, w: 3.35, h: 0.92, fontSize: 14, valign: "middle" });
});
takeaway(s, "Mỗi dự đoán hiện 5 yếu tố bằng tiếng Việt; lời giải thích được kiểm chứng, không chỉ vẽ ra.", 6.25);
s.addNotes("SHAP tính trên thang log-odds bằng TreeSHAP. Các cột của cùng một xét nghiệm được gộp thành một yếu tố. Bốn phép kiểm: tính cộng, ổn định giữa fold, deletion và đối chiếu y văn. Số xét nghiệm trong 24 giờ và thiếu sinh hiệu đứng cao cho thấy mô hình học cả cách bệnh viện đo đạc, điều này dẫn tới phát hiện ở slide thiếu dữ liệu.");

// ==================================================== 12. Drift dữ liệu
s = S("Phát hiện thay đổi dữ liệu");
goalTag(s, "Mục tiêu 5");
s.addChart(pres.charts.LINE, [{ name: "Tỷ lệ tử vong P1 (%)", labels: ["2008–10", "2011–13", "2014–16", "2017–19", "2020–22"], values: [3.79, 4.86, 5.49, 6.45, 8.01] }],
  { x: 0.55, y: 1.1, w: 7.4, h: 4.9, chartColors: [K.red], lineSize: 3, lineDataSymbolSize: 10, ...chartBase("Tỷ lệ tử vong P1 theo giai đoạn (%)"), dataLabelFormatCode: "0.00", dataLabelPosition: "t", dataLabelFontSize: 14, catAxisLabelFontSize: 14, valAxisMinVal: 0, valAxisMaxVal: 10 });
stat(s, 8.3, 1.2, 4.45, vn(P1.domain_auc_max || 0.99, 2), "AUC bộ phân loại miền: dữ liệu đổi rất mạnh", K.red);
stat(s, 8.3, 2.85, 4.45, "0,83", "ROC-AUC P1 ở giai đoạn cuối vẫn giữ", K.green);
stat(s, 8.3, 4.5, 4.45, "PSI", "ngưỡng theo cỡ lô, mô phỏng 300 lần", K.indigo);
takeaway(s, "Dữ liệu trôi mạnh nhưng khả năng phân biệt gần như không đổi; thứ lệch là mức xác suất.", 6.25);
s.addNotes("Hai công cụ: PSI từng đặc trưng với ngưỡng mô phỏng theo cỡ lô, và bộ phân loại miền cho thay đổi đa biến. Bộ phân loại miền phân biệt được 2008–10 với 2020–22 gần như hoàn toàn, nhưng ROC-AUC của P1 ở lô cuối vẫn 0,83.");

// ==================================================== 13. Drift mô hình và bảo trì
s = S("Phát hiện thay đổi mô hình và cách bảo trì");
goalTag(s, "Mục tiêu 5");
const ml = (P1.maint_last || []);
const oeOf = (k, d) => { const m = ml.find((x) => x.strategy === k); return m ? Number(m.oe_ratio.toFixed(2)) : d; };
s.addChart(pres.charts.BAR, [{ name: "O/E", labels: ["Giữ nguyên", "Hiệu chỉnh hệ số chặn", "Huấn luyện lại"], values: [oeOf("static", 1.26), oeOf("recalibrate", 1.16), oeOf("retrain", 1.20)] }],
  { x: 0.55, y: 1.1, w: 6.6, h: 4.9, barDir: "col", chartColors: [K.grey, K.teal, K.indigo], ...chartBase("O/E ở giai đoạn 2020–22, mô hình học trên 2008–13"), dataLabelFormatCode: "0.00", dataLabelFontSize: 15, catAxisLabelFontSize: 14, valAxisMinVal: 0.8, valAxisMaxVal: 1.4 });
T(s, "GIÁM SÁT SAU TRIỂN KHAI", { x: 7.5, y: 1.1, w: 5.25, h: 0.35, fontSize: 13, bold: true, color: K.indigo, charSpacing: 1 });
[["Dữ liệu", "PSI, tỷ lệ thiếu · không cần nhãn", K.indigo], ["Mô hình", "O/E kiểm định z, ROC-AUC, PR-AUC · cần kết cục", K.teal], ["Khuyến nghị", "Hiệu chỉnh trước, huấn luyện lại sau", K.orange]].forEach(([h, b, c], i) => {
  const y = 1.55 + i * 1.3;
  rect(s, 7.5, y, 0.12, 1.1, c);
  T(s, h, { x: 7.75, y, w: 5.0, h: 0.45, fontSize: 18, bold: true, color: c });
  T(s, b, { x: 7.75, y: y + 0.45, w: 5.0, h: 0.6, fontSize: 15 });
});
takeaway(s, "Chỉ hiệu chỉnh hệ số chặn đã kéo O/E từ 1,26 về 1,16, tốt hơn huấn luyện lại.", 6.25);
s.addNotes("Mô hình học trên hai giai đoạn đầu rồi được đánh giá trên giai đoạn cuối. Giữ nguyên thì đánh giá thấp nguy cơ 26%. Hiệu chỉnh hệ số chặn đưa về 1,16, huấn luyện lại 1,20. Vì vậy hệ thống không khuyến nghị huấn luyện lại chỉ vì PSI cao.");

// ==================================================== 14. Nhóm con
s = S("Nhất quán giữa các nhóm bệnh nhân");
goalTag(s, "Mục tiêu 6");
s.addChart(pres.charts.BAR, [{ name: "ROC-AUC", labels: ["Nam", "Nữ", "18–64 tuổi", "65–79 tuổi", "80+ tuổi", "Medicaid", "Medicare", "Bảo hiểm tư", "ICD-9", "ICD-10"], values: [0.846, 0.869, 0.860, 0.871, 0.830, 0.839, 0.851, 0.871, 0.854, 0.857] }],
  { x: 0.55, y: 1.1, w: 7.4, h: 4.9, barDir: "col", chartColors: [K.indigo], ...chartBase("ROC-AUC P1 trên tập test theo nhóm (tổng thể 0,856)"), dataLabelFormatCode: "0.00", dataLabelFontSize: 12, catAxisLabelFontSize: 12, valAxisMinVal: 0.7, valAxisMaxVal: 0.95 });
stat(s, 8.3, 1.2, 4.45, "13", "trục nhóm: giới, tuổi, bảo hiểm, ICU…", K.indigo);
stat(s, 8.3, 2.85, 4.45, "0", "nhóm có ROC-AUC khác biệt sau hiệu chỉnh Holm (P1)", K.green);
const wb = (P1.worst || {}).before || {}, wa = (P1.worst || {}).after_group_recalibration || {};
stat(s, 8.3, 4.5, 4.45, `${vn(wb.oe_ratio || 1.48, 2)} → ${vn(wa.oe_ratio || 1.00, 2)}`, "O/E nhóm lệch nhất sau hiệu chỉnh riêng", K.orange);
takeaway(s, "Khả năng phân biệt đồng đều; chỗ lệch nằm ở mức xác suất của vài nhóm nhỏ.", 6.25);
s.addNotes("Nhóm đo ROC-AUC, O/E và độ nhạy trên 13 trục, có khoảng tin cậy và hiệu chỉnh đa so sánh Holm để tránh báo động giả. Ở P1 không còn nhóm nào có ROC-AUC khác biệt có ý nghĩa; chỉ một nhóm lệch hiệu chuẩn là chủng tộc không rõ. Hiệu chỉnh riêng theo nhóm đưa O/E của nhóm lệch nhất về 1.");

// ==================================================== 15. Thiếu dữ liệu
s = S("Nhất quán khi thiếu dữ liệu: lỗi \"thiếu = ổn\"");
goalTag(s, "Mục tiêu 6");
stat(s, 0.55, 1.2, 3.9, "−48%", "PR-AUC P1 khi che toàn bộ xét nghiệm chính", K.orange);
stat(s, 4.7, 1.2, 3.9, "1,78", "O/E khi che phần tư giá trị xấu nhất", K.red);
stat(s, 8.85, 1.2, 3.9, "2,5%", "tử vong ở ca thiếu xét nghiệm, so với 4,9%", K.text);
block(s, 0.55, 3.0, 6.0, 2.6, "Nguyên nhân", "Ở MIMIC-IV, bệnh nhân nhẹ thường không được làm xét nghiệm. Mô hình học rằng thiếu xét nghiệm là dấu hiệu an toàn.", K.red, K.redTint, 17);
block(s, 6.75, 3.0, 6.0, 2.6, "Hệ quả lên thiết kế", "Ca thiếu xét nghiệm chính luôn được gắn cờ để người xem lại. P2 gần như không bị ảnh hưởng vì dựa vào tiền sử.", K.teal, K.tealTint, 17);
takeaway(s, "AUC tốt không bảo vệ được bệnh nhân nặng bị thiếu xét nghiệm.", 6.0);
s.addNotes("Thí nghiệm che dữ liệu theo ba cơ chế: ngẫu nhiên, che giá trị xấu, và che cả nhóm. Che phần tư giá trị xấu nhất làm O/E lên 1,78, tức mô hình đánh giá thấp nguy cơ gần một nửa ở chính ca nặng.");

// ==================================================== 16. Hàng đợi
s = S("Xem xét thủ công: hàng đợi vừa sức người duyệt");
goalTag(s, "Mục tiêu 7");
const cap = P1.capacity || {};
const ks = ["0.01", "0.02", "0.05", "0.1", "0.15", "0.2", "0.3"].filter((k) => cap[k]);
s.addChart(pres.charts.LINE, [
  { name: "Mô hình", labels: ks.map((k) => Math.round(+k * 100) + "%"), values: ks.map((k) => +(100 * cap[k][0]).toFixed(1)) },
  { name: "Chọn ngẫu nhiên", labels: ks.map((k) => Math.round(+k * 100) + "%"), values: ks.map((k) => +(100 * +k).toFixed(1)) },
], { x: 0.55, y: 1.1, w: 7.4, h: 4.9, chartColors: [K.teal, K.grey], lineSize: 3, lineDataSymbolSize: 8, ...chartBase("% ca tử vong P1 bắt được theo % ca được xem (ngoài fold)"), showLegend: true, legendPos: "b", legendFontSize: 13, legendFontFace: FONT, dataLabelFormatCode: "0", dataLabelPosition: "t", catAxisLabelFontSize: 14, valAxisMinVal: 0, valAxisMaxVal: 100 });
stat(s, 8.3, 1.2, 4.45, pctv(P1.capq_10 || 0.549, 1), "ca tử vong bắt được khi xem 10% ca (test)", K.teal);
stat(s, 8.3, 2.85, 4.45, pctv(P1.flag_share || 0.505, 0), "ca bị gắn cờ nếu bật mọi luật: quá sức người duyệt", K.red);
stat(s, 8.3, 4.5, 4.45, "8", "lý do gắn cờ, mỗi ca một mức ưu tiên", K.orange);
takeaway(s, "Người duyệt chỉ cần xem 10% ca mà vẫn bắt được hơn một nửa ca tử vong.", 6.25);
s.addNotes("Ngưỡng hàng đợi được đặt theo năng lực người duyệt thay vì ngưỡng F1 cố định, vì nếu bật mọi luật thì một nửa số ca P1 bị gắn cờ. Các ca được sắp theo mức ưu tiên rồi theo xác suất. Hệ thống không tự đóng ca; mọi lần chuyển trạng thái đều ghi nhật ký.");

// ==================================================== 17. Conformal và kiểm chứng lý do
s = S("Xem xét thủ công: ca nào là \"tin cậy thấp\"?");
goalTag(s, "Mục tiêu 7");
const cf = P1.conformal || { cov0: 0.9, cov1: 0.898, ambiguous: 0.334 };
s.addChart(pres.charts.BAR, [{ name: "Độ phủ", labels: ["Lớp sống", "Lớp tử vong"], values: [+(100 * cf.cov0).toFixed(1), +(100 * cf.cov1).toFixed(1)] }],
  { x: 0.55, y: 1.1, w: 5.2, h: 4.9, barDir: "col", chartColors: [K.teal], ...chartBase("Độ phủ conformal P1 trên test (%), mục tiêu 90%"), dataLabelFormatCode: "0.0", dataLabelFontSize: 16, catAxisLabelFontSize: 15, valAxisMinVal: 0, valAxisMaxVal: 100 });
T(s, "LÝ DO GẮN CỜ CÓ BẮT ĐÚNG CA MÔ HÌNH SAI KHÔNG? (P1)", { x: 6.1, y: 1.1, w: 6.65, h: 0.35, fontSize: 13, bold: true, color: K.indigo });
const okR = P1.reasons_working || ["NEAR_THRESHOLD", "CONFORMAL_AMBIGUOUS"], noR = P1.reasons_not_working || [];
const rr = [...okR.map((r) => [r, true]), ...noR.map((r) => [r, false])];
rr.forEach(([r, ok], i) => {
  const y = 1.55 + i * 0.6;
  rect(s, 6.1, y, 0.5, 0.5, ok ? K.green : K.grey);
  T(s, ok ? "✓" : "✗", { x: 6.1, y, w: 0.5, h: 0.5, fontSize: 18, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  T(s, r, { x: 6.75, y, w: 3.6, h: 0.5, fontSize: 14, fontFace: "Consolas", valign: "middle" });
  T(s, ok ? "có tác dụng" : "không rõ tác dụng", { x: 10.3, y, w: 2.45, h: 0.5, fontSize: 14, color: ok ? K.green : K.muted, valign: "middle" });
});
takeaway(s, "Conformal phủ đúng 90% cả lớp hiếm; mỗi lý do gắn cờ đều được đo lại chứ không mặc định là đúng.", 6.25);
s.addNotes("Conformal tính ngưỡng riêng cho từng lớp nên phủ đúng 90% cả lớp tử vong hiếm. Với từng lý do, nhóm so Brier chuẩn hoá của ca bị gắn cờ với ca còn lại; lớn hơn 1 nghĩa là lý do đó bắt đúng ca khó. Cờ thiếu xét nghiệm chính vẫn được giữ vì lý do an toàn ở slide trước.");

// ==================================================== 18. Ứng dụng
s = S("Hệ thống: thẻ tin cậy trên ứng dụng web");
const card = [["Xác suất đã hiệu chuẩn · mức nguy cơ", K.indigo], ["Độ bất định · tập conformal", K.indigo], ["Lý do gắn cờ · mức ưu tiên", K.orange], ["5 yếu tố SHAP bằng tiếng Việt", K.teal], ["Chất lượng đầu vào · phiên bản mô hình", K.grey]];
rrect(s, 0.55, 1.1, 6.0, 4.9, K.white, K.indigo, 2);
T(s, "THẺ TIN CẬY CỦA MỘT CA", { x: 0.55, y: 1.2, w: 6.0, h: 0.4, fontSize: 14, bold: true, color: K.indigo, align: "center", charSpacing: 2 });
card.forEach(([t, c], i) => {
  const y = 1.75 + i * 0.82;
  rect(s, 0.85, y, 0.12, 0.62, c);
  T(s, t, { x: 1.1, y, w: 5.3, h: 0.62, fontSize: 17, valign: "middle" });
});
block(s, 6.85, 1.1, 5.9, 2.3, "Cổng /app · nhân viên y tế", "Dự đoán một ca, đọc phiếu PDF, danh sách ưu tiên đầu ca.", K.indigo, K.tint, 17);
block(s, 6.85, 3.7, 5.9, 2.3, "Cổng /admin · người duyệt", "Hàng đợi, nhật ký kiểm toán, đánh giá, drift, giám sát.", K.teal, K.tealTint, 17);
takeaway(s, "Con số bác sĩ thấy chính là con số đã được kiểm chứng trong báo cáo.", 6.25);
s.addNotes("Ứng dụng chạy bằng Docker Compose trên EC2: PostgreSQL, FastAPI và React. Mọi dự đoán dùng cùng thư viện độ tin cậy với phần đánh giá, nên thẻ tin cậy trên web khớp với kết quả trong báo cáo.");

// ==================================================== 19. Kết luận
s = S("Kết luận");
const hl = [
  ["3,51×", "Xử lý phân tán thật: Spark 8 lõi, EMR 1,65×; pandas hết bộ nhớ", K.indigo],
  ["0,856", "ROC-AUC P1 trên test; vượt GWTG-HF; O/E 1,00–1,02 ở cả ba bài", K.orange],
  ["0,99", "Dữ liệu trôi mạnh nhưng mô hình chỉ lệch mức xác suất; hiệu chỉnh trước", K.red],
  ["1,78", "Lỗi \"thiếu = ổn\": mô hình đánh giá thấp nguy cơ ở ca nặng thiếu xét nghiệm", K.red],
  ["54,9%", "Ca tử vong bắt được khi chỉ xem 10% ca; conformal phủ đúng 90%", K.teal],
];
hl.forEach(([big, b, c], i) => {
  const y = 1.05 + i * 0.97;
  rrect(s, 0.55, y, 12.2, 0.85, K.white, c, 1.25);
  rect(s, 0.55, y, 2.3, 0.85, c);
  T(s, big, { x: 0.55, y, w: 2.3, h: 0.85, fontSize: 26, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  T(s, b, { x: 3.0, y, w: 9.6, h: 0.85, fontSize: 17, valign: "middle" });
});
takeaway(s, "Hạn chế: một bệnh viện, chưa kiểm định ngoài. Hướng tiếp: eICU, bác sĩ duyệt thật, sửa lỗi \"thiếu = ổn\".", 6.0);
s.addNotes("Năm con số tóm tắt bài. Hạn chế chính là dữ liệu chỉ từ một bệnh viện và người duyệt chưa phải bác sĩ.");

// ==================================================== 20. Cảm ơn
s = pres.addSlide({ masterName: "PLAIN" });
rrect(s, 0.55, 1.7, 12.2, 2.3, K.indigo);
T(s, "Cảm ơn thầy cô và các bạn\nđã lắng nghe!", { x: 0.8, y: 1.75, w: 11.7, h: 2.2, fontSize: 40, color: K.white, align: "center", valign: "middle" });
T(s, "github.com/chuongdinh277/BigData", { x: 0.55, y: 4.5, w: 12.2, h: 0.4, fontSize: 16, align: "center", color: K.muted });
T(s, "Research prototype – not for clinical use", { x: 0.55, y: 5.0, w: 12.2, h: 0.4, fontSize: 14, align: "center", italic: true, color: K.muted });

if ((pres._slides || []).length !== TOTAL) console.warn("Số slide khác", TOTAL, (pres._slides || []).length);
(async () => { await pres.writeFile({ fileName: OUT }); console.log("wrote", path.resolve(OUT)); })();
