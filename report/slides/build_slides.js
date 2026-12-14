// HeartGuard AI — slide thuyết trình ~30 phút, theo form slide mẫu của nhóm (thanh tiêu đề, khối màu, dòng "→" kết luận).
//   npm install pptxgenjs@3.12.0
//   python tools/build_report_assets.py          # (tuỳ chọn) xuất số liệu từ results/ → report/generated/slide_numbers.json
//   node report/slides/build_slides.js report/HeartGuard_AI_Nhom11.pptx
// Số liệu: hằng số ở đây là số THẬT đã chạy trên MIMIC-IV (results/data/verified_v1.json, lượt EC2 29/11/2026).
// Các số của lớp độ tin cậy lấy từ slide_numbers.json; chưa có (hoặc bản --demo) thì slide ghi "chờ lượt …".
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
const TOTAL = 30;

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

// ==================================================== 1. Bìa
let s = pres.addSlide({ masterName: "PLAIN" });
rrect(s, 0.55, 0.55, 12.2, 1.75, K.indigo);
T(s, "HeartGuard AI: dự đoán nguy cơ đáng tin cậy cho bệnh nhân suy tim\ntrên MIMIC-IV với pipeline Spark phân tán", { x: 0.8, y: 0.6, w: 11.7, h: 1.65, fontSize: 28, color: K.white, align: "center", valign: "middle" });
T(s, "Nhóm thực hiện (Nhóm 11)", { x: 1.4, y: 2.8, w: 5, h: 0.4, fontSize: 18, bold: true });
T(s, ["Đinh Văn Quốc Chưởng (trưởng nhóm)", "Tôn Thiện Khoẻ", "Đặng Thái Hà", "Bùi Anh Chiến", "Đoàn Thái Hùng"].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: 1.4, y: 3.25, w: 5.2, h: 2.2, fontSize: 17 });
T(s, "Học phần", { x: 7.4, y: 2.8, w: 5, h: 0.4, fontSize: 18, bold: true });
T(s, [{ text: "Dữ liệu lớn · INT3229", options: { bullet: true, breakLine: true } }, { text: "Đề tài 4: Trustworthy Heart Failure Risk Intelligence", options: { bullet: true } }], { x: 7.4, y: 3.25, w: 5.4, h: 1.2, fontSize: 17 });
T(s, "Dữ liệu", { x: 7.4, y: 4.45, w: 5, h: 0.4, fontSize: 18, bold: true });
T(s, [{ text: "MIMIC-IV v3.1 (PhysioNet, DUA) · Apache Spark trên AWS", options: { bullet: true } }], { x: 7.4, y: 4.9, w: 5.4, h: 0.6, fontSize: 17 });
T(s, "Tháng 12, 2026", { x: 0.55, y: 6.2, w: 12.2, h: 0.4, fontSize: 17, align: "center" });
s.addNotes("Chào thầy cô. Nhóm 11 trình bày HeartGuard AI. Thông điệp chính của cả bài: một mô hình có AUC 0,845 vẫn có thể không dùng được trong bệnh viện; nhóm xây một chuỗi lớp kiểm chứng, mỗi lớp bắt một lỗi mà AUC không thấy.");

// ==================================================== 2. Nội dung
s = S("Nội dung trình bày");
const agenda = [["01", "Bài toán và cách bóc tách", "Vì sao AUC chưa đủ, ba câu hỏi nguy cơ, bốn mảng A–D"], ["02", "Dữ liệu lớn (mảng A)", "MIMIC-IV, thiết kế job Spark, đo mở rộng trên một máy và cụm EMR"],
  ["03", "Thiết kế và kiểm chứng độ tin cậy", "Tám lớp, kiến trúc, quyết định thiết kế, lỗi nào xảy ra thật, \"thiếu = ổn\""], ["04", "Hệ thống và tổng kết", "Ứng dụng hai cổng, trọng tâm, đóng góp, phân công, kết luận"]];
agenda.forEach(([no, h, b], i) => {
  const x = 0.55 + (i % 2) * 6.25, y = 1.3 + Math.floor(i / 2) * 2.7;
  rrect(s, x, y, 5.95, 2.35, K.tint, K.indigo, 0.75);
  T(s, [{ text: no + "  ", options: { bold: true, color: K.indigo, fontSize: 22 } }, { text: h, options: { bold: true, fontSize: 19 } }], { x: x + 0.2, y: y + 0.12, w: 5.6, h: 0.55 });
  T(s, b, { x: x + 0.2, y: y + 0.85, w: 5.6, h: 1.3, fontSize: 17, color: K.muted });
});


// ---------------- slide chuyển phần: nói rõ đang tới phần nào ----------------
const divider = (k, sub) => {
  const d = pres.addSlide({ masterName: "PLAIN" });
  d.background = { color: K.white };
  d.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 4.6, h: 7.5, fill: { color: K.indigo }, line: { type: "none" }, objectName: id("dv") });
  T(d, "PHẦN", { x: 0.3, y: 2.0, w: 4.0, h: 0.6, fontSize: 24, bold: true, color: "C7C6EC", align: "center", charSpacing: 6 });
  T(d, agenda[k][0], { x: 0.3, y: 2.55, w: 4.0, h: 2.0, fontSize: 120, bold: true, color: K.white, align: "center", valign: "middle" });
  T(d, (k + 1) + " / " + agenda.length, { x: 0.3, y: 4.6, w: 4.0, h: 0.5, fontSize: 16, color: "C7C6EC", align: "center" });
  T(d, agenda[k][1], { x: 5.1, y: 1.0, w: 7.8, h: 0.9, fontSize: 36, bold: true, color: K.ink, valign: "middle" });
  T(d, sub, { x: 5.1, y: 1.9, w: 7.8, h: 0.9, fontSize: 17, color: K.muted });
  agenda.forEach(([no, h], i) => {
    const y = 3.1 + i * 0.62, cur = i === k, done = i < k;
    if (cur) rect(d, 5.0, y - 0.04, 7.9, 0.54, K.tint);
    if (cur) rect(d, 5.0, y - 0.04, 0.08, 0.54, K.indigo);
    T(d, [{ text: no + "   ", options: { bold: true } }, { text: h, options: { bold: cur } }, ...(done ? [{ text: "   ✓ đã trình bày", options: { fontSize: 12, color: K.muted } }] : [])],
      { x: 5.2, y, w: 7.6, h: 0.46, fontSize: cur ? 19 : 16, color: cur ? K.indigo : (done ? K.muted : K.text), valign: "middle" });
  });
  d.addShape(pres.shapes.RECTANGLE, { x: 4.6, y: 7.22, w: W - 4.6, h: 0.28, fill: { color: K.indigo }, line: { type: "none" }, objectName: id("df") });
  T(d, "Nhóm 11 · HeartGuard AI", { x: 4.8, y: 7.22, w: 4.0, h: 0.28, fontSize: 10, color: K.white, valign: "middle", margin: 0 });
  d.addNotes("Chuyển sang phần " + agenda[k][0] + ": " + agenda[k][1] + ". " + sub);
};

divider(0, "Vì sao AUC cao chưa đủ, ba câu hỏi nhóm trả lời, và cách nhóm bóc tách đề tài thành bốn mảng A–D.");

// ==================================================== 3. Vấn đề
s = S("Phân tích bài toán: vì sao AUC 0,845 vẫn chưa đủ");
T(s, "Suy tim là nguyên nhân nhập viện hàng đầu ở người cao tuổi. Ở mỗi lượt nhập viện, bác sĩ cần ước lượng sớm: bệnh nhân có tử vong trong viện không, có tái nhập viện trong 30 ngày không, có tử vong trong 90 ngày sau xuất viện không.", { x: 0.55, y: 1.1, w: 12.2, h: 1.0, fontSize: 17 });
T(s, [{ text: "Một mô hình học máy có thể ước lượng các nguy cơ này từ bệnh án điện tử. Nhưng một con số AUC cao không nói gì về những thứ bác sĩ thật sự cần. Muốn dùng được, hệ thống phải thỏa mãn " }, { text: "ba yêu cầu", options: { bold: true } }, { text: ":" }], { x: 0.55, y: 2.15, w: 12.2, h: 0.8, fontSize: 17 });
block(s, 0.55, 3.05, 3.9, 2.0, "1 · Con số đúng mức", "Bác sĩ đọc \"nguy cơ 30%\" chứ không đọc thứ hạng. Xác suất lệch mức dẫn tới quyết định sai dù AUC cao.", K.red, K.redTint);
block(s, 4.7, 3.05, 3.9, 2.0, "2 · Giải thích được", "Vì sao bệnh nhân này nguy cơ cao? Lý do phải đúng về toán và hợp lý về lâm sàng.");
block(s, 8.85, 3.05, 3.9, 2.0, "3 · Còn đúng theo thời gian", "Đúng với mọi nhóm bệnh nhân, được giám sát khi dữ liệu trôi, ca không chắc phải có người xem lại.");
takeaway(s, "Đề tài 4 không yêu cầu một mô hình tốt, mà yêu cầu một hệ thống đáng tin cậy.", 5.45);
s.addNotes("Nhấn mạnh: AUC đo khả năng xếp hạng. Nó không thấy xác suất lệch mức, không thấy lý do sai, không thấy nhóm bị kém, không thấy dữ liệu trôi.");

// ==================================================== 4. Ba bài toán
s = S("Phân tích bài toán: ba câu hỏi trên một cohort suy tim");
table(s, ["Bài toán", "Mốc dự đoán", "Lượt nhập viện", "Bệnh nhân", "Ca dương", "Tỷ lệ dương", "Đặc trưng"], [
  [{ text: "P1 · Tử vong trong viện", bold: true }, "admittime + 24 giờ", "73.768", "30.287", "3.588", { text: "4,86%", bold: true, color: K.red }, "114"],
  [{ text: "P2 · Tái nhập viện 30 ngày", bold: true }, "lúc xuất viện", "72.666", "27.870", "17.796", { text: "24,49%", bold: true }, "146"],
  [{ text: "P3 · Tử vong 90 ngày sau xuất viện", bold: true }, "lúc xuất viện", "75.285", "28.855", "7.571", { text: "10,06%", bold: true }, "146"],
], { colW: [3.5, 1.9, 1.5, 1.3, 1.2, 1.4, 1.4], leftCols: [1], rowH: 0.45, size: 15 });
block(s, 0.55, 3.1, 5.95, 2.3, "Chỉ dùng thông tin có trước mốc dự đoán", "P1 dự đoán ở giờ 24: loại 6.977 lượt đã ra viện và 417 ca tử vong trước giờ 24. Xét nghiệm chỉ được dùng nếu kết quả đã có trong hệ thống (storetime ≤ mốc).");
block(s, 6.8, 3.1, 5.95, 2.3, "Lớp dương hiếm → PR-AUC là chỉ số chính", "P1 chỉ 4,86% dương: đoán bừa đã có ROC-AUC 0,5 nhưng PR-AUC chỉ 0,049. Mọi kết quả báo kèm lift = PR-AUC / tỷ lệ nền.", K.teal, K.tealTint);
takeaway(s, "Ba bài toán dùng chung cohort, pipeline, bản chia tập và lớp độ tin cậy.", 5.75);

// ==================================================== 4b. Nhóm bóc tách đề tài → triển khai → đạt được
s = S("Bóc tách đề tài thành bốn mảng công việc");
rrect(s, 0.55, 0.98, 12.2, 0.5, K.ink);
T(s, [{ text: "Đề tài 4 · Trustworthy Heart Failure Risk Intelligence", options: { bold: true } }, { text: "   →   ba câu hỏi P1 · P2 · P3   →   bốn mảng, mỗi mảng có cách làm và con số đo được" }],
  { x: 0.7, y: 0.98, w: 11.9, h: 0.5, fontSize: 14, color: K.white, valign: "middle" });
const streams = [
  ["A · Dữ liệu lớn", "Yêu cầu 1", K.indigo, K.tint,
    "Nạp 11 bảng MIMIC-IV · cohort suy tim và nhãn P1–P3 · đặc trưng chỉ lấy trước mốc dự đoán · kiểm tra chất lượng",
    "Spark Bronze → Silver → Gold trên S3 · lọc trước, join sau · cổng chất lượng và lineage",
    "606,6 tr dòng · Spark 8 core 3,51× · EMR 1 → 2 node 1,65× · pandas hết bộ nhớ",
    "slide 8–11, 17"],
  ["B · Mô hình và đánh giá", "Yêu cầu 2–3", K.orange, K.orangeTint,
    "Chọn mô hình nền · thang điểm lâm sàng để so · quy trình đánh giá không rò rỉ",
    "LR, XGBoost, LightGBM · so với GWTG-HF, HOSPITAL, LACE · CV 5 fold theo bệnh nhân, bootstrap, test mở 1 lần",
    "P1: PR-AUC 0,344 ≈ 7 lần tỷ lệ nền · O/E 1,00–1,02 ở cả ba bài",
    "slide 18–19"],
  ["C · Độ tin cậy", "Yêu cầu 4–6", K.red, K.redTint,
    "Liệt kê 8 lỗi ẩn mà AUC không thấy → 8 lớp kiểm chứng, mỗi lớp là giả thuyết bác bỏ được",
    "Hiệu chuẩn · SHAP + 4 phép kiểm · 13 trục nhóm bệnh nhân · thử thiếu dữ liệu · PSI, phân loại miền",
    "5/8 lỗi xảy ra thật · tử vong P1 3,79% → 8,01% · \"thiếu = ổn\": O/E 1,78",
    "slide 13, 20–21, 23"],
  ["D · Hệ thống và con người", "Yêu cầu 7", K.teal, K.tealTint,
    "Ca nguy cơ cao, tin cậy thấp phải có người xem · đưa kết quả vào sản phẩm · số web khớp báo cáo",
    "7 lý do gắn cờ, conformal, hàng đợi · FastAPI + PostgreSQL + React · triển khai EC2",
    "Xem 10% ca bắt 55% ca tử vong P1 · verify_deploy PASSED trên EC2",
    "slide 22, 25"],
];
const rowsY = [2.42, 3.62, 4.82], rowsH = [1.15, 1.15, 0.9], labX = 0.55, labW = 1.35, colW4 = 2.62, gap4 = 0.1;
[["Bóc tách thành", K.ink], ["Triển khai", K.ink], ["Đạt được", K.green]].forEach(([lab, c], r) => {
  rect(s, labX, rowsY[r], labW, rowsH[r], K.greyTint);
  T(s, lab, { x: labX, y: rowsY[r], w: labW, h: rowsH[r], fontSize: 14, bold: true, color: c, align: "center", valign: "middle" });
});
streams.forEach(([h, req, c, tint, bt, tk, dd, sl], i) => {
  const x = labX + labW + 0.1 + i * (colW4 + gap4);
  s.addShape(pres.shapes.DOWN_ARROW, { x: x + colW4 / 2 - 0.15, y: 1.52, w: 0.3, h: 0.22, fill: { color: K.line }, line: { type: "none" }, objectName: id("ar") });
  rect(s, x, 1.78, colW4, 0.58, c);
  T(s, [{ text: h, options: { bold: true, breakLine: true } }, { text: req, options: { fontSize: 11 } }], { x: x + 0.08, y: 1.78, w: colW4 - 0.16, h: 0.58, fontSize: 14, color: K.white, valign: "middle", margin: 0 });
  [bt, tk, dd].forEach((txt, r) => {
    rect(s, x, rowsY[r], colW4, rowsH[r], r === 2 ? K.white : tint, r === 2 ? c : null);
    T(s, txt, { x: x + 0.06, y: rowsY[r] + 0.02, w: colW4 - 0.12, h: rowsH[r] - 0.04, fontSize: 12, bold: r === 2, color: r === 2 ? c : K.text, valign: "middle" });
  });
  T(s, "Chi tiết: " + sl, { x, y: 5.76, w: colW4, h: 0.3, fontSize: 11, italic: true, color: K.muted, align: "center" });
});
takeaway(s, "Bóc tách trước, rồi mỗi mảng đều đi đủ ba bước: chia nhỏ → triển khai → đo bằng số trên dữ liệu thật.", 6.2);
s.addNotes("Slide này trả lời: nhóm đã chia đề tài ra sao. Từ đề tài và ba câu hỏi, nhóm tách thành bốn mảng. Mảng A là phần Big Data, mảng B là mô hình và cách đánh giá, mảng C là độ tin cậy với tám lớp kiểm chứng, mảng D là đưa vào hệ thống có người xem lại. Mỗi cột đọc từ trên xuống: chia nhỏ thành gì, triển khai bằng gì, đạt được con số nào. Dòng cuối chỉ slide chi tiết của từng mảng phía sau.");

divider(1, "Mảng A: MIMIC-IV lớn tới đâu, job Spark được thiết kế thế nào, và đo mở rộng trên một máy lẫn cụm EMR.");

// ==================================================== 5. Dữ liệu lớn
s = S("A · Phân tích dữ liệu: MIMIC-IV đủ lớn, phải xử lý phân tán");
numStat(s, 0.55, 1.15, 3.0, "546.028", "lượt nhập viện", "223.452 bệnh nhân");
numStat(s, 3.6, 1.15, 3.0, "10 GB", "csv.gz nén", "22 bảng hosp + 9 bảng icu");
numStat(s, 6.65, 1.15, 3.0, bigM(FUN["labevents toàn bộ"]), "dòng labevents", "bảng lớn nhất cần lọc");
numStat(s, 9.7, 1.15, 3.0, bigM(FUN["trong cửa sổ [−6h, +24h] của lượt nhập viện"]), "phép đo xét nghiệm", "trong cửa sổ của P1 (v1.1)");
rect(s, 0.55, 3.25, 8.55, 0.62, K.ink); T(s, [{ text: "Huấn luyện 70%", options: { bold: true } }, { text: " · 21.200 bệnh nhân · 51.631 lượt" }], { x: 0.7, y: 3.25, w: 8.3, h: 0.62, color: K.white, valign: "middle", fontSize: 15 });
rect(s, 9.12, 3.25, 1.8, 0.62, K.indigo); T(s, [{ text: "Kiểm định", options: { bold: true } }, { text: " · 11.129" }], { x: 9.15, y: 3.25, w: 1.75, h: 0.62, color: K.white, valign: "middle", fontSize: 13, align: "center" });
rect(s, 10.94, 3.25, 1.81, 0.62, K.indigo); T(s, [{ text: "Kiểm tra", options: { bold: true } }, { text: " · 11.008" }], { x: 10.97, y: 3.25, w: 1.76, h: 0.62, color: K.white, valign: "middle", fontSize: 13, align: "center" });
T(s, "Bản chia P1 theo bệnh nhân, seed 42, khoá sha256 trong configs/splits.yaml (P2, P3 cũng đã khoá). Không bệnh nhân nào nằm ở hai tập. Tập kiểm tra chỉ mở một lần.", { x: 0.55, y: 4.0, w: 12.2, h: 0.75, fontSize: 15 });
T(s, "Hai bảng lớn nhất: chartevents 3,3 GB nén, labevents 2,4 GB nén. Thử nạp toàn bộ labevents bằng pandas trên cùng máy: bị hệ điều hành dừng vì hết bộ nhớ sau 245 giây (lượt C).", { x: 0.55, y: 4.8, w: 12.2, h: 0.75, fontSize: 15 });
takeaway(s, "Mọi mô hình dùng chung dữ liệu, bản chia tập khoá sha256 và cùng một quy trình đánh giá.", 5.85);

// ==================================================== 6b. Thiết kế job Spark: phễu và join
s = S("A · Thiết kế job Spark: lọc trước, join sau");
s.addChart(pres.charts.BAR, [{ name: "Triệu dòng", labels: ["labevents toàn bộ", "20 xét nghiệm dùng làm đặc trưng", "thuộc bệnh nhân cohort suy tim", "trong cửa sổ [−6h, +24h]"], values: [158.37, 61.94, 20.27, 2.59] }],
  { x: 0.55, y: 1.05, w: 6.5, h: 4.6, barDir: "bar", catAxisOrientation: "maxMin", chartColors: [K.indigo], ...chartBase("Phễu labevents trên toàn bộ dữ liệu (triệu dòng)"), dataLabelFormatCode: "0.00", catAxisLabelFontSize: 12, valAxisMinVal: 0 });
block(s, 7.3, 1.15, 5.45, 1.75, "Thứ tự phép biến đổi", "Lọc 20 itemid ngay khi đọc (đẩy điều kiện xuống Parquet) → join cohort → lọc cửa sổ thời gian → tổng hợp theo lượt. Chỉ 1,6% số dòng đi tới bước tạo đặc trưng.", K.indigo, K.tint, 13);
block(s, 7.3, 3.05, 5.45, 1.55, "Join: broadcast bảng cohort nhỏ", "Bật: BroadcastHashJoin, 2 Exchange. Tắt: SortMergeJoin, 4 Exchange (shuffle cả bảng xét nghiệm). Đo lại: broadcast tiết kiệm 28% thời gian.", K.teal, K.tealTint, 13);
block(s, 7.3, 4.75, 5.45, 1.05, "Bài học đo đạc", "Ablation lần đầu \"không đổi\" vì code vẫn gọi F.broadcast — phải đọc physical plan.", K.orange, K.orangeTint, 13);
takeaway(s, "Thiết kế đúng thứ tự lọc và kiểu join quan trọng hơn thêm phần cứng.", 6.0);
s.addNotes("Phễu cho thấy vì sao job chạy được: 158 triệu dòng labevents chỉ còn 2,6 triệu dòng thật sự cần. Broadcast bảng cohort nhỏ tránh shuffle bảng xét nghiệm lớn. Bằng chứng là physical plan trong results/benchmark/plans. Lần đo đầu bị sai vì tắt broadcast tự động nhưng code vẫn gọi broadcast tường minh — nhóm phát hiện nhờ đọc plan.");


// ==================================================== 21. Big data benchmark
s = S("A · Kết quả đo: Spark mở rộng theo core, pandas không nạp nổi");
const strong = get("strong");
if (strong && Object.keys(strong).length) {
  const cores = Object.keys(strong).sort((a, b) => a - b);
  s.addChart(pres.charts.BAR, [{ name: "Giây", labels: cores.map((c) => `${c} core`), values: cores.map((c) => strong[c]) }],
    { x: 0.55, y: 1.05, w: 6.3, h: 4.6, barDir: "col", chartColors: [K.indigo], ...chartBase("Strong scaling: job đặc trưng P1, toàn cohort (giây, trung vị)"), dataLabelFormatCode: "0" });
} else {
  s.addChart(pres.charts.BAR, [{ name: "Giây", labels: ["local[1]", "local[2]", "local[3]"], values: [77.1, 41.1, 29.3] }],
    { x: 0.55, y: 1.05, w: 6.3, h: 4.6, barDir: "col", chartColors: [K.indigo], ...chartBase("Đo sơ bộ GĐ1: tổng hợp 20 xét nghiệm, mẫu 10% (giây)"), dataLabelFormatCode: "0.0" });
}
const sc = get("strong"); const ab = get("ablation");
const spd = sc && sc["1"] && sc["8"] ? sc["1"] / sc["8"] : null;
block(s, 7.1, 1.15, 5.65, 2.35, "Kết quả đo thật (toàn cohort)", spd ? `Strong scaling: ${vn(sc["1"], 0)} s (1 core) → ${vn(sc["8"], 0)} s (8 core), speedup ${vn(spd, 2)}×, hiệu suất ${pctv(spd / 8, 0)}; phần tuần tự ≈ 18% (Amdahl). pandas nạp toàn bộ labevents: bị hệ điều hành dừng vì hết bộ nhớ sau 245 s.` : "Bản GĐ1 đo trên mẫu nhỏ nên chỉ thấy chi phí khởi động. Số đầy đủ: chờ lượt C.", K.indigo, K.tint, 14);
const wk = get("weak");
block(s, 7.1, 3.65, 5.65, 2.0, "Ablation và weak scaling (đo lại, lượt V2)", (ab && ab.no_broadcast
  ? `Tắt broadcast thật (cả gợi ý trong code): ${vn(ab.full, 0)} → ${vn(ab.no_broadcast, 0)} s (+${vn(100 * (ab.no_broadcast / ab.full - 1), 0)}%). Tắt AQE: ${vn(ab.no_aqe, 0)} s, không khác — một máy, partition đã đặt tay.`
  : "Ablation: chờ lượt V2.") + (wk && wk["2"] && wk["8"] ? ` Weak scaling 2→8 core (25%→100% dữ liệu): ${vn(wk["2"], 0)} → ${vn(wk["8"], 0)} s, hiệu suất ${pctv(wk["2"] / wk["8"], 0)}.` : ""), K.teal, K.tealTint, 12);
takeaway(s, strong ? "Spark mở rộng theo số core (đo trên một máy, nên chung đĩa và mạng S3) còn pandas không nạp nổi bảng lớn." : "GĐ1: 77,1 s → 29,3 s khi tăng 1 → 3 core; số đầy đủ thay sau lượt C.", 5.95);

// ==================================================== 21b. Scale-out trên cụm EMR + demo trực tiếp
s = S("A · Kết quả đo scale-out: cùng job trên cụm Amazon EMR");
const emr = get("emr");
if (emr && Object.keys(emr).length) {
  const ec = Object.keys(emr).map(Number).sort((a, b) => a - b);
  const per = ec[0];
  s.addChart(pres.charts.BAR, [{ name: "Giây", labels: ec.map((c) => `${c / per} node (${c} core)`), values: ec.map((c) => emr[c]) }],
    { x: 0.55, y: 1.05, w: 6.3, h: 4.6, barDir: "col", chartColors: [K.teal], ...chartBase("EMR (YARN), m4.large: job đặc trưng P1, toàn cohort (giây, trung vị)"), dataLabelFormatCode: "0" });
  const e1 = emr[ec[0]], eN = emr[ec[ec.length - 1]], nN = ec[ec.length - 1] / per;
  block(s, 7.1, 1.15, 5.65, 2.35, "Kết quả trên cụm thật", `1 → ${nN} node: ${vn(e1, 0)} s → ${vn(eN, 0)} s, speedup ${vn(e1 / eN, 2)}×, hiệu suất ${pctv(e1 / eN / nN, 0)}. Mỗi node một executor ${per} core đọc S3 qua EMRFS; cụm tự tắt khi đo xong; thêm máy mở rộng tốt hơn thêm core trong một máy (78% ở bước 2 → 4 core).`, K.teal, K.tealTint, 14);
} else {
  block(s, 0.55, 1.15, 6.3, 2.0, "Cụm EMR", "Chờ lượt đo trên EMR (deploy/emr/run_scaling.sh).", K.grey, K.greyTint);
}
block(s, 7.1, 3.65, 5.65, 2.0, "Demo trực tiếp: tools/demo_bigdata.sh", "Trên dữ liệu thật, chỉ in số tổng hợp: quy mô 607 triệu dòng → phễu labevents → chạy job P1 (≈ 200 s, 8 core, xem Spark UI) → Gold khớp 73.768 dòng, 3.588 ca dương → bảng mở rộng.", K.indigo, K.tint, 14);
takeaway(s, "Cùng mã nguồn chạy được từ laptop (dữ liệu giả) tới một máy 8 core và cụm nhiều máy: chỉ đổi HG_SPARK_MASTER.", 5.95);
s.addNotes("Slide này trả lời câu hỏi: code có chạy phân tán thật không. Cùng job đặc trưng P1 chạy trên cụm EMR với 1 rồi 2 node; mỗi node một executor. Trong buổi demo, nhóm chạy tools/demo_bigdata.sh trên EC2 để thầy cô thấy job xử lý toàn bộ dữ liệu thật và Spark UI.");


divider(2, "Tám lớp kiểm chứng, kiến trúc và các quyết định thiết kế; rồi đo trên dữ liệu thật: lỗi nào xảy ra, lớp nào bắt được.");

// ==================================================== 9. Hướng giải quyết
s = S("Thiết kế giải pháp: tám lớp kiểm chứng quanh mô hình");
const layers = [["L1", "Đọc đúng\ndữ liệu"], ["L2", "Chống\nrò rỉ"], ["L3", "So sánh\ncó kiểm định"], ["L4", "Hiệu\nchuẩn"], ["L5", "Giải thích\ncó kiểm chứng"], ["L6", "Nhóm\nbệnh nhân"], ["L7", "Giám sát\ndrift"], ["L8", "Người\nxem lại"]];
rrect(s, 0.55, 1.15, 4.55, 2.1, K.greyTint); rrect(s, 5.3, 1.15, 7.45, 2.1, K.tealTint);
layers.forEach(([c, t], i) => {
  const x = 0.75 + i * 1.5;
  rrect(s, x, 1.35, 1.3, 1.45, K.white, i < 3 ? K.indigo : K.teal, 2);
  T(s, c, { x, y: 1.42, w: 1.3, h: 0.45, fontSize: 18, bold: true, align: "center", color: i < 3 ? K.indigo : K.teal });
  T(s, t, { x, y: 1.88, w: 1.3, h: 0.85, fontSize: 12, align: "center" });
});
T(s, "trước mô hình: dữ liệu và cách đánh giá", { x: 0.55, y: 2.85, w: 4.55, h: 0.35, fontSize: 12, color: K.indigo, align: "center", bold: true });
T(s, "quanh mô hình: con số, lý do, nhóm, thời gian, con người", { x: 5.3, y: 2.85, w: 7.45, h: 0.35, fontSize: 12, color: K.teal, align: "center", bold: true });
block(s, 0.55, 3.5, 5.95, 2.1, "Nguyên tắc", "Mỗi lớp được viết như một giả thuyết về một lỗi ẩn mà AUC không thấy, đo trên dữ liệu thật. Một thư viện dùng chung cho đánh giá và ứng dụng: số trên web = số trong báo cáo.");
block(s, 6.8, 3.5, 5.95, 2.1, "Tự động mỗi lần chạy", "Cổng chất lượng sau mỗi lượt (A dữ liệu, B mô hình, C benchmark, D test). Sai một mục là dừng: ROC-AUC > 0,95 bị coi là rò rỉ, O/E phải trong [0,8; 1,25].", K.orange, K.orangeTint);
takeaway(s, "Câu hỏi của mỗi lớp: lỗi này có xảy ra thật không, và AUC có thấy nó không?", 5.95);

// ==================================================== 9b. Kiến trúc tổng thể
s = S("Thiết kế kiến trúc: từ dữ liệu thô tới thẻ tin cậy");
const arch = [
  ["Lưu trữ", "Amazon S3", "Bronze csv.gz\nSilver Parquet\nGold theo phiên bản", K.grey],
  ["Xử lý", "Apache Spark", "EC2 local[n]\nhoặc cụm EMR (YARN)\nchỉ đổi HG_SPARK_MASTER", K.indigo],
  ["Mô hình", "Huấn luyện + tin cậy", "CV, hiệu chuẩn, SHAP,\nnhóm con, drift, review\n→ gói mô hình + SHA256", K.indigo],
  ["Phục vụ", "FastAPI + PostgreSQL", "nạp gói, kiểm SHA256\nlưu dự đoán, hàng đợi,\nnhật ký kiểm toán", K.teal],
  ["Người dùng", "React qua nginx", "/app nhân viên y tế\n/admin quản trị\nvà người duyệt", K.teal],
];
arch.forEach(([lane, h, b, c], i) => {
  const x = 0.55 + i * 2.5;
  T(s, lane.toUpperCase(), { x, y: 1.05, w: 2.1, h: 0.32, fontSize: 11, bold: true, color: c, align: "center", charSpacing: 2 });
  rrect(s, x, 1.4, 2.1, 1.5, K.white, c, 2);
  T(s, h, { x: x + 0.05, y: 1.45, w: 2.0, h: 0.45, fontSize: 15, bold: true, align: "center", valign: "middle" });
  T(s, b, { x: x + 0.05, y: 1.9, w: 2.0, h: 0.95, fontSize: 12, align: "center", color: K.muted });
  if (i < 4) s.addShape(pres.shapes.LINE, { x: x + 2.12, y: 2.15, w: 0.36, h: 0, line: { color: K.indigo, width: 2, endArrowType: "triangle" }, objectName: id("ar") });
});
rect(s, 0.55, 3.05, 7.1, 0.45, K.orangeTint, K.orange);
T(s, "Cổng chất lượng A (dữ liệu) · B (mô hình) · C (benchmark) · D (test): sai một mục là dừng", { x: 0.6, y: 3.05, w: 7.0, h: 0.45, fontSize: 13, bold: true, color: K.orange, valign: "middle", align: "center" });
rect(s, 5.55, 3.6, 7.2, 0.45, K.tealTint, K.teal);
T(s, "Một thư viện độ tin cậy dùng chung cho báo cáo và API", { x: 5.6, y: 3.6, w: 7.1, h: 0.45, fontSize: 13, bold: true, color: K.teal, valign: "middle", align: "center" });
T(s, "MỘT LƯỢT DỰ ĐOÁN TRONG API", { x: 0.55, y: 4.2, w: 12.2, h: 0.3, fontSize: 11, bold: true, color: K.indigo, charSpacing: 2 });
const flow = ["Kiểm tra đầu vào\n(lược đồ, khoảng)", "Mô hình chính\n→ hiệu chuẩn", "Độ lệch 5 mô\nhình fold", "Tập conformal", "SHAP\n5 yếu tố", "Cờ review\n7 lý do", "Lưu dự đoán\n+ phiên bản"];
flow.forEach((f, i) => {
  const x = 0.55 + i * 1.76;
  rrect(s, x, 4.55, 1.55, 0.8, K.tint, K.indigo, 0.75);
  T(s, f, { x, y: 4.55, w: 1.55, h: 0.8, fontSize: 11, align: "center", valign: "middle", margin: 0.03 });
  if (i < flow.length - 1) s.addShape(pres.shapes.LINE, { x: x + 1.57, y: 4.95, w: 0.17, h: 0, line: { color: K.indigo, width: 1.5, endArrowType: "triangle" }, objectName: id("ar") });
});
note(s, "Docker Compose ba dịch vụ (db, api, web) trên EC2 m5.2xlarge. Cùng mã chạy được trên laptop với dữ liệu giả và gói mô hình DEMO; khi đó web hiện nhãn DEMO.", 5.45);
takeaway(s, "Hai đường xuyên suốt: cổng chất lượng chặn lỗi trước khi lan xuống, và thư viện chung giữ số trên web khớp báo cáo.", 5.95);
s.addNotes("Đi từ trái sang phải theo luồng dữ liệu. Nhấn hai dải màu: dải cam là cổng chất lượng, chạy sau mỗi lượt; dải xanh là thư viện độ tin cậy dùng chung, nên xác suất, ngưỡng, SHAP và cờ review trên web giống hệt kết quả trong báo cáo.");

// ==================================================== 9c. Quyết định thiết kế
s = S("Thiết kế: tám quyết định quan trọng và lý do");
table(s, ["Quyết định", "Phương án bị loại", "Lý do / bằng chứng"], [
  [{ text: "Spark + Parquet trên S3", bold: true }, "pandas trên một máy", "pandas hết bộ nhớ sau 245 s; Parquet 6,2 GB → 3,5 GB, đọc theo cột"],
  [{ text: "Chia tập theo bệnh nhân, khoá sha256", bold: true }, "Chia theo lượt nhập viện", "Một bệnh nhân nhiều lượt sẽ rò rỉ giữa các tập; bản chia không đổi giữa các lượt chạy"],
  [{ text: "Chỉ ghi Gold khi cổng PASSED", bold: true }, "Ghi trước, kiểm tra sau", "Cổng lineage đã chặn một lần ghi Gold sai (29/11)"],
  [{ text: "Không trọng số lớp, hiệu chuẩn cross-fit", bold: true }, "Trọng số lớp cho dữ liệu lệch", "Trọng số làm Brier tăng 2–4 lần: \"30%\" không còn là 30%"],
  [{ text: "Ngưỡng hàng đợi theo năng lực người xem", bold: true }, "Ngưỡng F1 cố định", "Ngưỡng F1 của P2 đưa 82% số ca vào hàng đợi"],
  [{ text: "Ngưỡng PSI từ phân phối null bootstrap", bold: true }, "0,10 / 0,25 cố định", "Ngưỡng cố định không tính tới cỡ lô so sánh"],
  [{ text: "Conformal Mondrian cho \"tin cậy thấp\"", bold: true }, "Độ lệch giữa 5 mô hình fold", "Độ lệch fold chỉ gom ca nguy cơ nền cao; conformal phủ đúng 90% cả lớp hiếm"],
  [{ text: "Nhật ký kiểm toán chặn bằng trigger CSDL", bold: true }, "Chỉ chặn trong ứng dụng", "SQL viết tay cũng không sửa, xoá được nhật ký"],
], { colW: [4.0, 2.9, 5.3], leftCols: [1, 2], rowH: 0.5, size: 13 });
takeaway(s, "Mỗi quyết định đều có một phương án bị loại và một bằng chứng đo được — không chọn theo thói quen.", 6.0);
s.addNotes("Đây là phần phân tích thiết kế. Đọc theo hàng: nhóm chọn gì, bỏ gì, và vì sao. Ba hàng giữa (trọng số lớp, ngưỡng theo năng lực, conformal) là những quyết định nhóm đổi sau khi số liệu lượt đầu cho thấy phương án cũ sai.");

// ==================================================== 10b. Đọc các con số (1): chỉ số mô hình
s = S("Cách đọc các con số trước khi xem kết quả");
table(s, ["Chỉ số", "Là gì", "Đọc thế nào", "Ví dụ trong bài"], [
  [{ text: "ROC-AUC", bold: true }, "Xác suất mô hình xếp một ca dương cao hơn một ca âm chọn ngẫu nhiên", "0,5 = đoán bừa · 1 = hoàn hảo", "P1 test 0,856"],
  [{ text: "PR-AUC", bold: true }, "Độ chính xác trung bình khi bắt dần các ca dương; nhạy với lớp hiếm", "Đoán bừa = tỷ lệ nền (P1: 0,049)", "P1 test 0,344"],
  [{ text: "Lift", bold: true }, "PR-AUC chia cho tỷ lệ nền", "Tốt hơn đoán bừa bao nhiêu lần", "P1 ≈ 7×, P2 ≈ 1,7×"],
  [{ text: "F1", bold: true }, "Trung bình điều hoà của độ chính xác và độ nhạy tại một ngưỡng", "Đổi theo ngưỡng; chỉ để tham khảo", "Không dùng để chọn mô hình"],
  [{ text: "Brier", bold: true }, "Trung bình bình phương (xác suất − kết cục thật)", "Càng thấp càng tốt; phạt xác suất lệch mức", "P1 0,038; trọng số lớp 0,08–0,16"],
  [{ text: "O/E", bold: true, color: K.red }, "Số ca xảy ra thật / tổng xác suất mô hình dự đoán", "1 = đúng mức · > 1 = đánh giá THẤP nguy cơ · < 1 = đánh giá quá", "Test 1,00–1,02 · che XN xấu 1,78"],
  [{ text: "Slope, ECE", bold: true }, "Slope: độ dốc hiệu chuẩn · ECE: chênh trung bình giữa xác suất dự đoán và tỷ lệ thật", "Slope 1 lý tưởng (< 1: quá cực đoan) · ECE gần 0", "P1 slope 1,02 · ECE 0,003"],
  [{ text: "CI 95%", bold: true }, "Lấy mẫu lại bệnh nhân nhiều lần (bootstrap), khoảng chứa 95% kết quả", "Khoảng hẹp = kết quả chắc chắn", "PR-AUC P1 [0,304; 0,388]"],
], { colW: [1.5, 4.6, 3.6, 2.5], leftCols: [1, 2, 3], rowH: 0.52, size: 13 });
takeaway(s, "PR-AUC trả lời \"bắt ca dương tốt không\"; O/E trả lời \"con số 30% có đúng là 30% không\" — hai câu hỏi khác nhau.", 5.95);
s.addNotes("Slide tra cứu, nói nhanh. Hai chỉ số cần nhớ: PR-AUC vì lớp dương hiếm (P1 chỉ 4,86%), đoán bừa đã có ROC-AUC 0,5 nhưng PR-AUC chỉ 0,049; và O/E vì bác sĩ đọc xác suất. Nếu bị hỏi vì sao không dùng accuracy: đoán tất cả là sống đã đúng 95% ở P1, nên accuracy vô nghĩa.");

// ==================================================== 11. L1
s = S("A · L1 · Đọc đúng dữ liệu: 31% phép đo troponin bị mất");
block(s, 0.55, 1.15, 6.1, 1.9, "Lỗi phát hiện", "Máy xét nghiệm trả chuỗi \"<0,01\" hoặc \">60\" khi giá trị nằm ngoài khoảng đo. Cột số rỗng → pipeline cũ coi là \"không làm xét nghiệm\".", K.red, K.redTint);
block(s, 0.55, 3.2, 6.1, 2.05, "Cách xử lý", "Dataset v1.1 đọc chuỗi thành số bằng giới hạn khoảng đo, kèm cờ censored; kiểm tra lineage cập nhật để chấp nhận nguồn này. Có test tự động cho cả hai bước.");
resultCard(s, 7.0, 1.15, 5.75, "TRÊN DỮ LIỆU THẬT (MIMIC-IV)", [["31,2%", "troponin T bị mất", K.red], ["99,9%", "eGFR thiếu", K.red], ["24.073", "phép đo khôi phục", K.green]], "Không chỉ số hiệu năng nào phát hiện", K.red);
note(s, "Thêm: INR 1.373 phép đo (1,4%), NT-proBNP 550 phép đo (2,3%) dạng chữ bị bỏ ở bản cũ.", 3.65, 7.0, 5.75);
takeaway(s, "Mô hình cũ vẫn \"chạy tốt\" vì học rằng thiếu troponin là một tín hiệu — chỉ nhìn dữ liệu bằng mắt lâm sàng mới thấy.", 5.6);

// ==================================================== 13b. Test mở một lần
s = S("B · Kết quả: tập kiểm tra mở đúng một lần cho ba bài toán");
const trow = (t, label) => {
  const q = get(t);
  const x = q && q.test;
  if (!x) return [{ text: label, bold: true }, "—", "—", "—", "—", "—", "—"];
  return [{ text: label, bold: true }, q.chosen, { text: `${vn(x.pr)} [${vn(x.pr_ci[0])}; ${vn(x.pr_ci[1])}]`, bold: true }, `${vn(x.roc)} [${vn(x.roc_ci[0])}; ${vn(x.roc_ci[1])}]`,
    vn(x.brier, 4), vn(x.oe, 2), `${vn(x.pr / q.prevalence, 1)}×`];
};
table(s, ["Bài toán", "Mô hình chọn", "PR-AUC [CI 95%]", "ROC-AUC [CI 95%]", "Brier", "O/E", "Lift"],
  [trow("p1", "P1 · Tử vong trong viện"), trow("p2", "P2 · Tái nhập viện 30 ngày"), trow("p3", "P3 · Tử vong 90 ngày")],
  { colW: [3.2, 1.6, 2.5, 2.5, 0.9, 0.8, 0.7], leftCols: [1], rowH: 0.55, size: 14 });
block(s, 0.55, 3.35, 5.95, 2.15, "Quy trình mở test", "Mô hình chốt theo luật đặt trước trước khi mở; mỗi bài mở đúng một lần (test_lock.json ghi thời điểm, commit, sha256 bản chia); gói mô hình tải lên S3 kèm SHA256SUMS.", K.indigo, K.tint);
block(s, 6.8, 3.35, 5.95, 2.15, "Đọc kết quả", "O/E sát 1 ở cả ba bài: xác suất đúng mức trên dữ liệu chưa thấy. P2 khó nhất (ROC-AUC ≈ 0,68): tái nhập viện phụ thuộc nhiều yếu tố ngoài bệnh án.", K.teal, K.tealTint);
takeaway(s, "Con số cuối được báo kèm khoảng tin cậy bootstrap theo bệnh nhân — và không chỉnh gì sau khi mở test.", 5.85);

// ==================================================== 14. L3 kiểm định
s = S("B · L3 · Chọn mô hình bằng kiểm định, không bằng một con số");
const top3 = MODELS.slice(0, 3);
s.addChart(pres.charts.BAR, [{ name: "PR-AUC", labels: [...top3.map((m) => nm(m.model)), "Dummy"], values: [...top3.map((m) => m.pr), PREV_VAL] }],
  { x: 0.55, y: 1.05, w: 6.3, h: 4.6, barDir: "col", chartColors: [K.teal, K.teal, K.indigo, K.grey], ...chartBase("PR-AUC trên tập kiểm định P1 (v1.1)"), dataLabelFormatCode: "0.000", valAxisMinVal: 0, valAxisMaxVal: 0.4 });
const p1 = get("p1") || {};
const pairs = Object.entries(p1.paired || {});
block(s, 7.1, 1.05, 5.65, 1.9, "Luật chọn, ghi trước khi chạy", "So hai mô hình trên CÙNG bệnh nhân (CV 5 fold), lấy mẫu lại bệnh nhân để có CI 95% của hiệu PR-AUC. Chỉ chọn mô hình phức tạp hơn khi CI không chứa 0, tức chênh lệch lớn hơn dao động do ngẫu nhiên.", K.indigo, K.tint, 14);
const pairText = pairs.length ? pairs.map(([m, v]) => `• ${p1.reference} hơn ${nm(m)} ${vn(v.diff, 3)}, CI [${vn(v.lo, 3)}; ${vn(v.hi, 3)}] ${v.sig ? "không chứa 0 → hơn thật" : "chứa 0 → coi như bằng"}`).join("\n")
  : `CV 5 fold và CI ghép cặp: ${WAIT_B}.`;
const pp = (t) => { const q = get(t); return q ? `• ${t.toUpperCase()} chọn ${q.chosen}: PR-AUC ${vn(q.cv_pr)} ± ${vn(q.cv_pr_sd)}, gấp ${vn(q.lift, 1)} lần đoán bừa` : ""; };
block(s, 7.1, 3.1, 5.65, 2.65, "Kết quả CV 5 fold và cách đọc", pp("p1") + "\n" + pairText + "\n" + [pp("p2"), pp("p3")].filter(Boolean).join("\n") + "\n(± là độ lệch chuẩn giữa 5 fold)", K.teal, K.tealTint, 13);
note(s, "Biểu đồ: PR-AUC trên một tập kiểm định. Dummy 0,048 = tỷ lệ nền, mức của đoán bừa.", 5.65, 0.55, 6.3);
takeaway(s, "0,322 và 0,320 cách nhau 0,002 trên một tập: chưa đủ để kết luận — kiểm định ghép cặp mới cho thấy XGBoost hơn thật.", 6.05);
s.addNotes("Nếu bị hỏi vì sao không chọn mô hình có số cao nhất: vì chênh 0,002 có thể chỉ do tập kiểm định tình cờ chứa ca dễ. Nhóm ghi luật chọn trước khi chạy để tránh chọn theo ý muốn. Kết quả CV ghép cặp: XGBoost hơn LightGBM 0,008 với CI [0,004; 0,012], không chứa 0, nên XGBoost được chọn cho P1. Nếu bị hỏi vì sao P2 chọn LightGBM: luật áp dụng giống nhau, P2 LightGBM có PR-AUC CV cao nhất.");

// ==================================================== 17b. Độ bền khi thiếu dữ liệu
s = S("C · Phân tích độ bền khi thiếu dữ liệu: \"thiếu = ổn\"");
resultCard(s, 0.55, 1.15, 6.1, "CHE XÉT NGHIỆM TRÊN P1 (DỮ LIỆU THẬT)", [
  ["−48%", "PR-AUC khi che ngẫu nhiên toàn bộ", K.orange],
  ["1,78", "O/E khi che phần tư xấu nhất", K.red],
  ["2,5%", "tử vong ở ca thiếu XN chính (chung 4,9%)", K.text]],
  "Đánh giá thấp nguy cơ gần một nửa — đúng ở ca nặng nhất", K.red);
block(s, 0.55, 3.65, 6.1, 1.95, "Thiết kế thí nghiệm", "Che theo ba cơ chế: ngẫu nhiên (MCAR), chỉ che giá trị xấu theo chiều y văn (MNAR), che 5 nhóm thông tin SHAP quan trọng nhất. So 4 cách xử lý thiếu: median + cờ, median không cờ, NaN cho cây, MICE. Đo cả PR-AUC lẫn O/E.", K.indigo, K.tint, 15);
block(s, 6.95, 1.15, 5.8, 2.2, "Cơ chế", "Trên MIMIC-IV, xét nghiệm thường bị bỏ ở bệnh nhân nhẹ. Mô hình học quy tắc \"thiếu = ổn\". Khi thiếu vì lý do khác (máy hỏng, chuyển viện, chưa có kết quả), quy tắc thành sai và nguy hiểm.", K.red, K.redTint, 16);
block(s, 6.95, 3.5, 5.8, 2.1, "Hệ quả lên thiết kế", "Cờ MISSING_KEY_LAB luôn đưa ca vào hàng đợi, dù số đo Brier không cho thấy nó bắt ca khó. P2 gần như không bị ảnh hưởng (0,415 → 0,393) vì dựa vào tiền sử. 4 cách xử lý thiếu chênh nhau ≤ 0,005 PR-AUC trên dữ liệu đủ.", K.teal, K.tealTint, 15);
takeaway(s, "Phát hiện nguy hiểm nhất của dự án: AUC tốt không bảo vệ được bệnh nhân nặng bị thiếu xét nghiệm.", 5.95);
s.addNotes("Đây là phát hiện mang tính nghiên cứu nhất. Che phần tư giá trị xấu nhất làm O/E lên 1,78, tức mô hình đánh giá thấp nguy cơ gần một nửa ở chính bệnh nhân nặng. Nguyên nhân nằm ở dữ liệu: ca thiếu xét nghiệm chính có tỷ lệ tử vong 2,5% so với 4,9% chung. Vì vậy nhóm giữ cờ thiếu xét nghiệm chính trong luật review vì lý do an toàn.");

// ==================================================== 18. L7 drift
s = S("C · L7 · Drift có thật: tử vong P1 tăng gấp đôi trong 12 năm");
s.addChart(pres.charts.LINE, [{ name: "Tỷ lệ tử vong P1 (%)", labels: ["2008–10", "2011–13", "2014–16", "2017–19", "2020–22"], values: [3.79, 4.86, 5.49, 6.45, 8.01] }],
  { x: 0.55, y: 1.05, w: 6.3, h: 4.6, chartColors: [K.red], lineSize: 3, lineDataSymbolSize: 9, ...chartBase("Tỷ lệ tử vong P1 theo giai đoạn (%) · cỡ lô 34.553 → 5.117 lượt"), dataLabelFormatCode: "0.00", dataLabelPosition: "t", valAxisMinVal: 0, valAxisMaxVal: 10 });
block(s, 7.1, 1.15, 5.65, 2.25, "Phát hiện (không cần nhãn)", "PSI từng đặc trưng với ngưỡng null bootstrap theo cỡ lô · bộ phân loại miền (AUC ≈ 0,5 là không drift) · hệ mã đổi ICD-9 → ICD-10 (10/2015)." + (p1.domain_auc_max ? `\nAUC miền lớn nhất (P1): ${vn(p1.domain_auc_max, 2)}; bỏ tiền sử, mã hành chính và ICD vẫn còn 0,96. Nhưng ROC-AUC P1 ở lô cuối vẫn 0,83: dữ liệu trôi mạnh, khả năng phân biệt không hỏng, chỉ hiệu chuẩn lệch.` : ""), K.indigo, K.tint, 14);
const ml = (p1.maint_last || []).map((m) => `${STRAT[m.strategy] || m.strategy}: O/E ${vn(m.oe_ratio, 2)}, PR-AUC ${vn(m.pr_auc)}`).join("\n");
block(s, 7.1, 3.55, 5.65, 2.1, "Xử lý: 3 chiến lược bảo trì", "Huấn luyện 2008–2013, đánh giá các lô sau: giữ nguyên · hiệu chỉnh intercept · huấn luyện lại.\n" + (ml || `Kết quả từng lô: ${WAIT_B}`), K.teal, K.tealTint, 13);
takeaway(s, "Mô hình huấn luyện một lần sẽ đánh giá thấp nguy cơ khi tỷ lệ tử vong tăng — phải giám sát và hiệu chỉnh lại.", 5.95);

// ==================================================== 19. L8 review
s = S("D · L8 · Máy không chắc thì người quyết");
const rs = [["1", "Nguy cơ cao (≥ ngưỡng HIGH)", K.red], ["2", "Sát ngưỡng (75–100% ngưỡng)", K.orange], ["2", "5 mô hình fold bất đồng (> p90)", K.orange], ["2", "Thiếu nhiều dữ liệu (> p95)", K.orange], ["2", "≥ 3 đặc trưng ngoài phân phối", K.orange], ["3", "Giá trị ngoài khoảng sinh lý", K.grey], ["3", "Thiếu xét nghiệm chính", K.grey]];
rs.forEach(([p, r, c], i) => {
  const y = 1.12 + i * 0.6;
  s.addShape(pres.shapes.OVAL, { x: 0.6, y, w: 0.45, h: 0.45, fill: { color: c }, line: { type: "none" }, objectName: id("o") });
  T(s, p, { x: 0.6, y, w: 0.45, h: 0.45, fontSize: 14, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  T(s, r, { x: 1.2, y, w: 5.4, h: 0.45, fontSize: 15, valign: "middle" });
});
resultCard(s, 7.1, 1.15, 5.65, "HÀNG ĐỢI REVIEW (P1, NGOÀI FOLD)", [
  [p1.flag_share != null ? pctv(p1.flag_share, 0) : "—", "ca bị gắn cờ", K.text],
  [p1.deaths_captured != null ? pctv(p1.deaths_captured, 0) : "—", "ca tử vong nằm trong hàng đợi", K.green],
  [p1.capq_10 != null ? pctv(p1.capq_10, 0) : "—", "ca tử vong bắt được khi chỉ xem 10% ca", K.orange]],
  p1.conformal ? `Conformal: phủ ${pctv(p1.conformal.cov0, 0)} / ${pctv(p1.conformal.cov1, 0)} (mục tiêu 90%) · luật có tác dụng: ${(p1.reasons_working || []).join(", ")}` : `Số liệu: ${WAIT_B}`, K.teal);
const q2 = get("p2") || {}; const c2 = (q2.capacity || {})["0.1"];
block(s, 7.1, 3.65, 5.65, 1.65, "Phát hiện: luật nào thật sự bắt ca khó?", q2.conformal
  ? `Xét riêng từng lý do: OUT_OF_DISTRIBUTION không có tác dụng ở cả 3 bài, LOW_CONFIDENCE không có tác dụng ở P1. P2: ngưỡng F1 cảnh báo ${pctv(q2.high_flag_rate, 0)} lượt, conformal không loại được lớp nào ở ${pctv(q2.conformal.ambiguous, 0)} ca; xem 10% ca chỉ bắt ${pctv(q2.capq_10, 0)} ca tái nhập.`
  : "Vòng đời PENDING → IN_REVIEW → REVIEWED / ESCALATED, có nhật ký kiểm toán.", K.orange, K.orangeTint, 12);
note(s, "Đọc số: đoán bừa xem 10% ca chỉ bắt 10% ca tử vong; mô hình bắt 55%. Conformal phủ 90% ở cả lớp sống lẫn lớp tử vong, đúng mục tiêu.", 5.4, 7.1, 5.65);
takeaway(s, "Hàng đợi phải vừa sức người xem; từng luật gắn cờ phải được đo xem có bắt đúng ca mô hình sai.", 5.95);
s.addNotes("Nếu bị hỏi vì sao 51% ca bị gắn cờ mà vẫn nói vừa sức: con số 51% là khi bật mọi luật; sản phẩm dùng ngưỡng theo năng lực, ví dụ chỉ xem 10% ca đầu danh sách. Nếu bị hỏi luật \"không có tác dụng\" nghĩa là gì: với từng luật, nhóm tính Brier của các ca bị luật đó gắn cờ, chuẩn hoá theo tỷ lệ nền; lớn hơn 1 nghĩa là mô hình dự đoán kém ở các ca đó, tức luật bắt đúng ca khó. OUT_OF_DISTRIBUTION không vượt 1 ở cả ba bài nên được đề xuất hạ xuống cờ chất lượng dữ liệu.");

// ==================================================== 20. Tổng hợp lỗi
s = S("C · Kết quả tổng hợp: tám lớp, AUC không thấy lỗi nào");
table(s, ["Lớp", "Lỗi ẩn", "Đã xảy ra trên MIMIC-IV?", "Bằng chứng"], [
  ["L1 Dữ liệu", "Giá trị bị chặn đọc thành thiếu", { text: "Có", bold: true, color: K.red }, "31,2% troponin T, 99,9% eGFR"],
  ["L2 Rò rỉ", "Lineage lệch giữa hai bước", { text: "Có", bold: true, color: K.red }, "Cổng FAILED 29/11, Gold không được ghi"],
  ["L3 So sánh", "Chênh lệch nhỏ giữa mô hình", { text: "Có", bold: true, color: K.red }, (pairs[0] ? `${p1.reference} − ${pairs[0][0]}: ΔPR-AUC CV ${vn(pairs[0][1].diff, 4)}` : "XGBoost − LightGBM: 0,002 (validation)")],
  ["L4 Hiệu chuẩn", "Xác suất lệch mức", { text: "Có", bold: true, color: K.red }, "Brier ×2–4 khi dùng trọng số lớp"],
  ["L5 Giải thích", "Lý do sai / không ổn định", "Kiểm chứng", p1.shap_spearman != null ? `Spearman ${vn(p1.shap_spearman, 2)}, deletion ${vn(p1.deletion_k5, 1)}×` : WAIT_B],
  ["L6 Nhóm con", "Kém ở một nhóm", "Kiểm chứng", p1.gap_roc != null ? `ΔROC-AUC ${vn(p1.gap_roc)} (trục ${ax(p1.gap_attr)})` : WAIT_B],
  ["L7 Drift", "Tỷ lệ bệnh trôi", { text: "Có", bold: true, color: K.red }, "Tử vong 3,79% → 8,01%; ICD-9 → ICD-10"],
  ["L8 Review", "Luật \"tin cậy thấp\" không bắt ca khó", { text: "Một phần", bold: true, color: K.orange }, "OOD (3 bài), LOW_CONFIDENCE (P1) vô tác dụng; thay bằng conformal"],
], { colW: [1.9, 3.7, 2.5, 4.1], leftCols: [1, 2, 3], rowH: 0.47, size: 14 });
takeaway(s, "Năm trong tám lỗi đã xảy ra thật trong dự án — mỗi lỗi đều bị một lớp bắt, không phải bởi AUC.", 5.95);

divider(3, "Đưa kết quả vào ứng dụng, năm điểm trọng tâm, đóng góp của nhóm, phân công và kết luận.");

// ==================================================== 22. Ứng dụng
s = S("D · Triển khai ứng dụng web: một API, hai cổng");
block(s, 0.55, 1.15, 5.95, 3.6, "Cổng người dùng /app · nhân viên y tế", "Nhập ca hoặc chọn ca demo cho P1, P2, P3 → thẻ tin cậy: xác suất đã hiệu chuẩn, mức nguy cơ, độ bất định, độ tin cậy kèm lý do, 5 yếu tố SHAP, trạng thái review.\nTrang Giải thích (ba ca mẫu), Kiểm tra đầu vào, Lịch sử.", K.indigo, K.tint);
block(s, 6.8, 1.15, 5.95, 3.6, "Cổng quản trị /admin · khoá quản trị", "Hàng đợi review và nhật ký kiểm toán · dữ liệu & pipeline (phễu, manifest, benchmark) · danh mục mô hình · đánh giá (so sánh ghép cặp, hiệu chuẩn, nhóm con, thiếu dữ liệu) · drift · hệ thống.", K.teal, K.tealTint);
note(s, "FastAPI + PostgreSQL + React, Docker Compose. Gói mô hình kiểm SHA256 khi nạp, không huấn luyện lại trong API; mỗi dự đoán lưu phiên bản mô hình. Hàng đợi chứa đầu vào ca bệnh nên khoá ở máy chủ.", 4.95);
takeaway(s, "Cùng thư viện độ tin cậy với báo cáo: con số bác sĩ thấy chính là con số đã được kiểm chứng.", 5.95);

// ==================================================== 23b. Trọng tâm của nhóm
s = S("Tổng kết: năm điểm trọng tâm của nhóm");
const hl = [
  ["31,2%", "Chất lượng dữ liệu quyết định độ tin cậy", "Phép đo troponin T bị coi nhầm là thiếu vì giá trị dạng \"<0,01\". Mô hình vẫn \"chạy tốt\" nên không chỉ số nào thấy.", K.red],
  ["1,78", "Thiếu dữ liệu đánh lừa mô hình ở ca nặng", "O/E khi che phần tư xét nghiệm xấu nhất: mô hình học \"thiếu = ổn\" từ chính dữ liệu bệnh viện.", K.red],
  ["0,99", "Drift dữ liệu mạnh chưa chắc làm hỏng mô hình", "AUC bộ phân loại miền 2008–10 so với 2020–22, nhưng ROC-AUC P1 lô cuối vẫn 0,83; chỉ hiệu chuẩn lệch.", K.orange],
  ["55%", "Hàng đợi phải vừa sức người xem", "Ca tử vong P1 bắt được khi chỉ xem 10% số ca; conformal phủ đúng 90% cả lớp dương hiếm.", K.teal],
  ["606,6 tr", "Big Data thật, cùng mã từ một máy tới cụm", "Số dòng xử lý; pandas hết bộ nhớ; Spark 8 core 3,51×; EMR 1 → 2 node 1,65× với hiệu suất 83%.", K.indigo],
];
hl.forEach(([big, h, b, c], i) => {
  const y = 1.05 + i * 0.97;
  rrect(s, 0.55, y, 12.2, 0.85, K.white, c, 1.25);
  rect(s, 0.55, y, 2.3, 0.85, c);
  T(s, big, { x: 0.55, y, w: 2.3, h: 0.85, fontSize: 26, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  T(s, h, { x: 3.0, y: y + 0.04, w: 9.6, h: 0.36, fontSize: 16, bold: true, color: c });
  T(s, b, { x: 3.0, y: y + 0.4, w: 9.6, h: 0.42, fontSize: 13, color: K.text });
});
takeaway(s, "Ba điểm đầu là phát hiện thực nghiệm; hai điểm cuối là thiết kế đã được chứng minh có tác dụng.", 6.0);
s.addNotes("Nếu thầy cô chỉ nhớ một slide thì là slide này. Mỗi con số là một phát hiện hoặc một bằng chứng trên dữ liệu thật. Ba điểm đầu không như kỳ vọng ban đầu, và chính vì vậy chúng có giá trị.");

// ==================================================== 23c. Đóng góp: chuẩn và của nhóm
s = S("Tổng kết đóng góp: phương pháp chuẩn và thiết kế của nhóm");
const bl2 = (arr) => arr.map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1, paraSpaceAfter: 4 } }));
block(s, 0.55, 1.15, 5.95, 3.25, "Dùng phương pháp chuẩn (có trích dẫn)", bl2([
  "PR-AUC, Brier, O/E, slope, ECE, F1, net benefit",
  "XGBoost, LightGBM, hồi quy logistic, Optuna",
  "Hiệu chuẩn Platt, isotonic; SHAP",
  "Conformal Mondrian; risk–coverage",
  "PSI; bộ phân loại miền; MICE",
  "Bootstrap theo bệnh nhân; Amdahl, Gustafson",
  "Thang điểm GWTG-HF, HOSPITAL, LACE",
]), K.grey, K.greyTint, 14);
block(s, 6.8, 1.15, 5.95, 3.25, "Nhóm thiết kế và kiểm chứng", bl2([
  "Khung tám lớp: mỗi lỗi ẩn là một giả thuyết đo được",
  "Kiểm tra lineage cho từng giá trị đặc trưng; Gold chỉ ghi khi PASSED",
  "Đọc giá trị bị chặn của máy xét nghiệm (Dataset v1.1)",
  "Ngưỡng PSI từ phân phối null bootstrap theo cỡ lô",
  "Bảy lý do review theo phân vị; đo tác dụng từng lý do riêng",
  "Hàng đợi theo năng lực; luật chọn mô hình đặt trước",
  "Thí nghiệm MCAR/MNAR chỉ ra lỗi \"thiếu = ổn\"",
]), K.indigo, K.tint, 14);
block(s, 0.55, 4.55, 12.2, 1.2, "Nếu phát triển thành nghiên cứu", "Biến phát hiện \"thiếu = ổn\" thành một phương pháp: huấn luyện sao cho mô hình không dựa vào việc có hay không có xét nghiệm, rồi so với các cách hiện có trên MIMIC-IV và eICU, có kiểm định thống kê.", K.orange, K.orangeTint, 14);
takeaway(s, "Nhóm không phát minh thuật toán mới; đóng góp là quy trình kiểm chứng có hệ thống và các phát hiện trên dữ liệu thật.", 5.95);
s.addNotes("Nói thẳng ranh giới để tránh bị hỏi vặn: các công thức và thuật toán đều là chuẩn, có trích dẫn trong báo cáo. Phần của nhóm là cách ghép chúng thành quy trình, cách đặt ngưỡng, và các thí nghiệm cho ra phát hiện. Hướng nghiên cứu tiếp theo tự nhiên nhất là sửa lỗi \"thiếu = ổn\" và kiểm định trên eICU.");

// ==================================================== 24b. Phân chia công việc
s = S("Phân chia công việc và mức độ hoàn thành");
const G = (t) => ({ text: t, bold: true, color: K.green });
table(s, ["Thành viên", "Vai trò", "Phụ trách", "Lớp", "Mảng", "Hoàn thành"], [
  [{ text: "Đinh Văn Quốc Chưởng (trưởng nhóm)", bold: true }, "Trưởng nhóm · Lead Data Engineer", "Giám sát toàn bộ dự án, báo cáo và slide; kiến trúc tổng thể, hợp đồng dữ liệu, Silver → Gold, cổng chất lượng và lineage, chia tập, vận hành AWS và EMR; duyệt kết quả cả bốn mảng", "L1, L2; duyệt L1–L8", "A, B, C, D", G("100%")],
  [{ text: "Tôn Thiện Khoẻ", bold: true }, "AI Engineer", "Ba họ mô hình, Optuna, CV theo bệnh nhân, bootstrap ghép cặp, luật chọn, mở test một lần, đóng gói, SHAP", "L3, L5", "B, C", G("100%")],
  [{ text: "Đặng Thái Hà", bold: true }, "Clinical Data Scientist", "Cohort, nhãn, thang điểm lâm sàng, hiệu chuẩn, ngưỡng, quy trình review", "L4, L8", "B, C, D", G("100%")],
  [{ text: "Bùi Anh Chiến", bold: true }, "MLOps và Trustworthy AI Engineer", "Nhóm con, drift, độ bền khi thiếu dữ liệu, API, PostgreSQL, web hai cổng, Docker", "L6, L7", "C, D", G("100%")],
  [{ text: "Đoàn Thái Hùng", bold: true }, "Data Engineer", "Bronze lên S3, Bronze → Silver, quy mô bảng, phễu, benchmark scaling, so với pandas", "nền L1, L2", "A", G("100%")],
], { colW: [2.4, 1.9, 4.8, 1.1, 0.8, 1.2], leftCols: [1, 2, 3, 4], rowH: 0.6, size: 13 });
note(s, "Phần chung: các thành viên giao nhận qua sáu hợp đồng dữ liệu có kiểm tra tự động (Silver, Gold, bản chia tập, dự đoán ngoài fold, gói mô hình, results/).", 5.5);
takeaway(s, "Mỗi người sở hữu trọn một mảng, từ mã nguồn tới con số tới phần trình bày — tất cả đã hoàn thành 100%.", 5.95);
s.addNotes("Nhóm chia việc theo vai trò trong một đội dữ liệu thật, không chia theo thư mục: mỗi người giải thích được mảng của mình làm gì, làm thế nào, vì sao, con số thật là bao nhiêu. Các phần nối với nhau qua sáu hợp đồng giao nhận có kiểm tra tự động.");

// ==================================================== 25. Kết luận
s = S("Kết luận");
block(s, 0.55, 1.15, 7.2, 1.35, "1 · Dữ liệu đúng trước mô hình tốt", "Đọc đúng giá trị bị chặn khôi phục 31,2% phép đo troponin; cổng lineage chặn một lần ghi Gold sai.", K.indigo, K.tint, 14);
block(s, 0.55, 2.65, 7.2, 1.35, "2 · Con số phải đúng mức và có kiểm định", "Không dùng trọng số lớp (Brier ×2–4); chọn mô hình bằng bootstrap ghép cặp, tập kiểm tra mở một lần.", K.orange, K.orangeTint, 14);
block(s, 0.55, 4.15, 7.2, 1.35, "3 · Tin cậy là thuộc tính của cả hệ thống", "Giải thích, nhóm con, drift (tử vong 3,79% → 8,01%) và review được đo, giám sát và hiển thị cho người dùng.", K.teal, K.tealTint, 14);
T(s, "HẠN CHẾ", { x: 8.1, y: 1.15, w: 4.6, h: 0.35, fontSize: 14, bold: true, color: K.red });
T(s, "Một bệnh viện, chưa kiểm định ngoài; người duyệt chưa phải bác sĩ.", { x: 8.1, y: 1.5, w: 4.6, h: 0.9, fontSize: 14 });
T(s, "HƯỚNG PHÁT TRIỂN", { x: 8.1, y: 2.55, w: 4.6, h: 0.35, fontSize: 14, bold: true, color: K.orange });
T(s, [{ text: "Kiểm định ngoài", options: { bold: true } }, { text: " trên eICU và dữ liệu Việt Nam.", options: { breakLine: true } }, { text: "Giám sát drift theo luồng", options: { bold: true } }, { text: " thay vì theo lô.", options: { breakLine: true } }, { text: "Thử với bác sĩ thật", options: { bold: true } }, { text: " thẻ tin cậy và hàng đợi review." }],
  { x: 8.1, y: 2.9, w: 4.6, h: 2.4, fontSize: 14 });
takeaway(s, "Mô hình tốt chưa đủ: phải biết nó có thể sai ở đâu, và lớp nào bắt được lỗi đó.", 5.85);

// ==================================================== 26. Cảm ơn
s = pres.addSlide({ masterName: "PLAIN" });
rrect(s, 0.55, 1.7, 12.2, 2.3, K.indigo);
T(s, "Cảm ơn thầy cô và các bạn\nđã lắng nghe!", { x: 0.8, y: 1.75, w: 11.7, h: 2.2, fontSize: 40, color: K.white, align: "center", valign: "middle" });
T(s, "L1 dữ liệu → L2 rò rỉ → L3 so sánh → L4 hiệu chuẩn → L5 giải thích → L6 nhóm con → L7 drift → L8 review", { x: 0.55, y: 4.4, w: 12.2, h: 0.45, fontSize: 16, align: "center" });
T(s, "github.com/chuongdinh277/BigData", { x: 0.55, y: 4.85, w: 12.2, h: 0.4, fontSize: 15, align: "center", color: K.muted });

if ((pres._slides || []).length !== TOTAL) console.warn("Số slide khác", TOTAL);
(async () => { await pres.writeFile({ fileName: OUT }); console.log("wrote", path.resolve(OUT)); })();
