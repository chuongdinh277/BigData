// HeartGuard AI — bản slide đầy đủ 26 slide; bản nộp 15 slide lấy từ đây qua build_slides_short.js, theo đúng bảy chương của cấu trúc báo cáo trong đề:
//   1 Giới thiệu → 2 Cơ sở lý thuyết → 3 Mô hình hoá bài toán → 4 Giải pháp → 5 Thiết kế thực nghiệm → 6 Kết quả → 7 Kết luận.
// Mỗi slide trình bày một thiết kế hoặc một kết quả: sơ đồ, bảng, công thức, biểu đồ, kèm số đo trên dữ liệu thật.
//   npm install pptxgenjs@3.12.0
//   python tools/build_report_assets.py          # (tuỳ chọn) xuất số liệu từ results/ → report/generated/slide_numbers.json
//   node report/slides/build_slides.js report/HeartGuard_AI_Nhom11_DayDu.pptx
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

// ---------------- màu ----------------
const K = {
  indigo: "2E2B9F", ink: "1B1A5E", tint: "ECEBF7", text: "1F2233", muted: "6B7280", line: "C9CBD6",
  red: "B3261E", redTint: "FBECEB", orange: "C9781A", orangeTint: "FBF1E4", teal: "1F6F6A", tealTint: "E5F1EF",
  green: "2E7D32", grey: "6B7280", greyTint: "EEF0F3", white: "FFFFFF",
};
const FONT = "Calibri";
// Thang cỡ chữ thống nhất: nội dung 13, chú thích 11, kết luận 15, số nổi bật 16
const F = { body: 13, cap: 11, lead: 15, stat: 16 };
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.title = "HeartGuard AI — Nhóm 11";
pres.author = "Nhóm 11";
const W = 13.333;
const TOTAL = 26;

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
});
pres.defineSlideMaster({ title: "PLAIN", background: { color: K.white }, objects: [] });

// ---------------- helpers ----------------
let n = 0;
const id = (p) => `${p}-${++n}`;
const T = (s, t, o) => s.addText(t, { isTextBox: true, fontFace: FONT, color: K.text, valign: "top", margin: 0.06, objectName: id("t"), fontSize: F.body, ...o });
const rect = (s, x, y, w, h, fill, line) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: line ? { color: line, width: 1 } : { type: "none" }, objectName: id("r") });
const rrect = (s, x, y, w, h, fill, line, lw = 1.25) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: line ? { color: line, width: lw } : { type: "none" }, objectName: id("rr"), shadow: { type: "outer", color: "9CA3AF", blur: 3, offset: 1.5, angle: 90, opacity: 0.35 } });
const block = (s, x, y, w, h, title, body, color = K.indigo, tint = K.tint) => {
  rrect(s, x, y, w, h, tint, color, 0.75);
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: 0.44, fill: { color }, line: { type: "none" }, objectName: id("bh") });
  T(s, title, { x: x + 0.12, y, w: w - 0.24, h: 0.44, fontSize: F.body, bold: true, color: K.white, valign: "middle", margin: 0 });
  T(s, body, { x: x + 0.12, y: y + 0.5, w: w - 0.24, h: h - 0.56, fontSize: F.body });
};
const takeaway = (s, msg, y = 6.45) => T(s, [{ text: "→ ", options: { bold: true } }, { text: msg, options: { bold: true } }], { x: 0.55, y, w: 12.2, h: 0.5, fontSize: F.lead });
const table = (s, head, rows, o = {}) => {
  const hdr = head.map((h, j) => ({ text: h, options: { bold: true, color: K.white, fill: { color: o.head || K.indigo }, align: j === 0 || (o.leftCols || []).includes(j) ? "left" : (o.align || "right") } }));
  const body = rows.map((r, i) => r.map((c, j) => {
    const cell = typeof c === "object" && c !== null && !Array.isArray(c) ? c : { text: String(c) };
    return { text: cell.text, options: { color: cell.color || K.text, bold: !!cell.bold, fill: { color: (o.highlight || []).includes(i) ? K.tealTint : K.white },
      align: j === 0 || (o.leftCols || []).includes(j) ? "left" : (o.align || "right") } };
  }));
  s.addTable([hdr, ...body], { x: o.x ?? 0.55, y: o.y ?? 1.15, w: o.w ?? 12.2, colW: o.colW, fontFace: FONT, fontSize: F.body,
    border: { type: "solid", color: K.line, pt: 0.5 }, margin: [3, 6, 3, 6], rowH: o.rowH || 0.34, objectName: id("tbl") });
};
const chartBase = (title) => ({
  showTitle: !!title, title, titleFontSize: F.body, titleColor: K.text, titleFontFace: FONT,
  catAxisLabelColor: K.text, valAxisLabelColor: K.muted, catAxisLabelFontSize: F.cap, valAxisLabelFontSize: F.cap,
  catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT, dataLabelFontFace: FONT, dataLabelFontSize: F.cap, dataLabelColor: K.text,
  valGridLine: { color: "E5E7EB", size: 0.5 }, catGridLine: { style: "none" }, showValue: true, showLegend: false,
});
const stat = (s, x, y, w, big, lab, color = K.indigo) => {
  rrect(s, x, y, w, 1.45, K.white, color, 1.5);
  T(s, big, { x, y: y + 0.08, w, h: 0.8, fontSize: 34, bold: true, color, align: "center", valign: "middle" });
  T(s, lab, { x: x + 0.1, y: y + 0.88, w: w - 0.2, h: 0.5, fontSize: 13, color: K.muted, align: "center" });
};
const chip = (s, x, y, w, big, lab, color = K.indigo) => {
  const bw = Math.min(1.55, w * 0.5);
  rect(s, x, y, bw, 0.72, color);
  T(s, big, { x, y, w: bw, h: 0.72, fontSize: F.stat, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, x + bw, y, w - bw, 0.72, K.greyTint);
  T(s, lab, { x: x + bw + 0.08, y, w: w - bw - 0.12, h: 0.72, fontSize: F.body, valign: "middle" });
};
const steps = (s, x, y, w, title, items, color = K.indigo, rowH = 0.74) => {
  T(s, title, { x, y, w, h: 0.36, fontSize: 13, bold: true, color, charSpacing: 1 });
  items.forEach((t, i) => {
    const yy = y + 0.45 + i * rowH;
    s.addShape(pres.shapes.OVAL, { x, y: yy + 0.06, w: 0.46, h: 0.46, fill: { color }, line: { type: "none" }, objectName: id("o") });
    T(s, String(i + 1), { x, y: yy + 0.06, w: 0.46, h: 0.46, fontSize: 15, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    if (i < items.length - 1) s.addShape(pres.shapes.LINE, { x: x + 0.23, y: yy + 0.53, w: 0, h: rowH - 0.47, line: { color, width: 1.5 }, objectName: id("ln") });
    T(s, t, { x: x + 0.6, y: yy - 0.02, w: w - 0.6, h: rowH - 0.04, fontSize: 15, valign: "middle" });
  });
};
const hi = (s, x, y, w, h, txt) => {
  rect(s, x, y, w, h, K.orangeTint, K.orange);
  T(s, [{ text: "Điểm nhấn  ", options: { bold: true, color: K.orange } }, { text: txt }], { x: x + 0.12, y, w: w - 0.24, h, fontSize: F.body, valign: "middle" });
};
const q = (t) => get(t) || {};
const P1 = q("p1");
const LX = 0.55, LW = 5.6, RX = 6.45, RW = 6.3;   // cột trái: cách làm · cột phải: kết quả

// ---------------- thanh mục lục: 7 chương của báo cáo, chương đang trình bày được tô màu ----------------
const CHAPS = [["1", "Giới thiệu"], ["2", "Cơ sở"], ["3", "Bài toán"], ["4", "Giải pháp"], ["5", "Thực nghiệm"], ["6", "Kết quả"], ["7", "Kết luận"]];
const CHC = { 1: K.indigo, 2: K.ink, 3: K.green, 4: K.teal, 5: K.orange, 6: K.red, 7: K.indigo };
let CUR = "0", CURT = "Mở đầu";
const chapter = (k) => { CUR = k; const c = CHAPS.find((x) => x[0] === k); CURT = c ? `${k} · ${c[1]}` : "Mở đầu"; pres.addSection({ title: CURT }); };
const nav = (s) => {
  CHAPS.forEach(([k, name], i) => {
    const x = 0.55 + i * 1.06, on = k === CUR;
    rect(s, x, 0.86, 1.02, 0.26, on ? CHC[k] : K.greyTint);
    T(s, `${k} ${name}`, { x, y: 0.86, w: 1.02, h: 0.26, fontSize: 9, bold: on, color: on ? K.white : K.muted, align: "center", valign: "middle", margin: 0 });
  });
};
const who = (s, name) => {
  if (CUR !== "0") nav(s);
  T(s, [{ text: "Trình bày: ", options: { color: K.muted } }, { text: name, options: { bold: true, color: CHC[CUR] || K.indigo } }], { x: 8.0, y: 0.84, w: 4.8, h: 0.3, fontSize: F.cap, align: "right" });
};
const S = (title) => {
  const s = pres.addSlide({ masterName: "FRAME", sectionTitle: CURT });
  s.addText(title, { placeholder: "title" });
  // số trang ghi bằng chữ thường (không dùng trường slideNumber) để Canva nhập vào vẫn giữ được
  s.addText(String(pres._slides.length), { x: 11.3, y: 7.22, w: 1.75, h: 0.28, fontSize: 10, color: K.white, fontFace: FONT, align: "right", valign: "middle", margin: 0 });
  return s;
};
const SEC0 = "Mở đầu", SECA = "A · Dữ liệu lớn", SECB = "B · Mô hình", SECC = "C · Độ tin cậy", SECD = "D · Hệ thống", SECE = "Kết quả";

// ---------------- khối thiết kế: hộp, mũi tên, công thức ----------------
const box = (s, x, y, w, h, title, sub, color = K.indigo, fill = K.white, code = false) => {
  const ts = code === true ? F.cap : F.body, ss = F.cap;
  rrect(s, x, y, w, h, fill, color, 1.5);
  if (sub) {
    T(s, [{ text: title, options: { bold: true, fontSize: ts, breakLine: true } }, { text: sub, options: { fontSize: ss, color: K.muted } }],
      { x: x + 0.04, y, w: w - 0.08, h, align: "center", valign: "middle", margin: 0.03 });
  } else T(s, title, { x: x + 0.04, y, w: w - 0.08, h, fontSize: ts, bold: true, align: "center", valign: "middle", margin: 0.03 });
};
// mũi tên ngang (x1 < x2) hoặc dọc (y1 < y2); back = mũi tên đi ngược lại
// vẽ bằng thân chữ nhật + đầu tam giác, không dùng đường thẳng: Canva nhập đường cao 0 thành nét nghiêng
const arr = (s, x1, y1, x2, y2, color = K.indigo, back = false, dash) => {
  if (dash) return s.addShape(pres.shapes.LINE, { x: x1, y: y1, w: x2 - x1, h: y2 - y1, objectName: id("ar"), line: { color, width: 1.75, dashType: "dash", ...(back ? { beginArrowType: "triangle" } : { endArrowType: "triangle" }) } });
  const horiz = y1 === y2, TH = 0.024, HD = 0.1, L = horiz ? x2 - x1 : y2 - y1, body = Math.max(L - HD * 0.8, 0.01);
  const fill = { fill: { color }, line: { type: "none" } };
  const off = back ? L - body : 0, tip = back ? 0 : L - HD;
  s.addShape(pres.shapes.RECTANGLE, horiz ? { x: x1 + off, y: y1 - TH / 2, w: body, h: TH, ...fill, objectName: id("ar") } : { x: x1 - TH / 2, y: y1 + off, w: TH, h: body, ...fill, objectName: id("ar") });
  s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { ...(horiz ? { x: x1 + tip, y: y1 - HD / 2 } : { x: x1 - HD / 2, y: y1 + tip }), w: HD, h: HD, rotate: horiz ? (back ? 270 : 90) : (back ? 0 : 180), ...fill, objectName: id("ah") });
};
const group = (s, x, y, w, h, label, color = K.muted) => {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: K.white }, line: { color, width: 1, dashType: "dash" }, objectName: id("grp") });
  T(s, label, { x: x + 0.08, y: y + 0.03, w: w - 0.16, h: 0.28, fontSize: F.cap, italic: true, color, margin: 0 });
};
const formula = (s, x, y, w, h, lines, title = "CÔNG THỨC", color = K.indigo) => {
  rect(s, x, y, w, h, K.greyTint);
  T(s, title, { x: x + 0.12, y: y + 0.06, w: w - 0.24, h: 0.26, fontSize: F.body, bold: true, color, charSpacing: 1, margin: 0 });
  T(s, lines.map((l, i) => ({ text: l, options: { breakLine: i < lines.length - 1 } })),
    { x: x + 0.12, y: y + 0.34, w: w - 0.24, h: h - 0.4, fontSize: F.body, fontFace: "Cambria", italic: false, margin: 0, paraSpaceAfter: 3 });
};
const label = (s, t, x, y, w, color = K.indigo) => T(s, t, { x, y, w, h: 0.3, fontSize: F.body, bold: true, color, charSpacing: 1, margin: 0 });

chapter("0");
// ==================================================== 1. Bìa
let s;
s = pres.addSlide({ masterName: "PLAIN", sectionTitle: SEC0 });
rrect(s, 0.55, 0.55, 12.2, 1.75, K.indigo);
T(s, "HeartGuard AI: dự đoán nguy cơ đáng tin cậy cho bệnh nhân suy tim\ntrên MIMIC-IV với pipeline Spark phân tán", { x: 0.8, y: 0.6, w: 11.7, h: 1.65, fontSize: 28, color: K.white, align: "center", valign: "middle" });
T(s, "Nhóm 11", { x: 1.4, y: 2.8, w: 5, h: 0.4, fontSize: 18, bold: true });
T(s, ["Đinh Văn Quốc Chưởng, trưởng nhóm", "Tôn Thiện Khoẻ", "Đặng Thái Hà", "Bùi Anh Chiến", "Đoàn Thái Hùng"].map((t, i, a) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: 1.4, y: 3.25, w: 5.2, h: 2.2, fontSize: 17 });
T(s, "Học phần", { x: 7.4, y: 2.8, w: 5, h: 0.4, fontSize: 18, bold: true });
T(s, [{ text: "Kỹ thuật và công nghệ dữ liệu lớn, INT3229", options: { bullet: true, breakLine: true } }, { text: "Đề tài 4: Trustworthy Heart Failure Risk Intelligence", options: { bullet: true } }], { x: 7.4, y: 3.25, w: 5.4, h: 1.2, fontSize: 17 });
T(s, "Dữ liệu", { x: 7.4, y: 4.45, w: 5, h: 0.4, fontSize: 18, bold: true });
T(s, [{ text: "MIMIC-IV v3.1 · Apache Spark trên AWS", options: { bullet: true } }], { x: 7.4, y: 4.9, w: 5.4, h: 0.6, fontSize: 17 });
T(s, "Tháng 12, 2026", { x: 0.55, y: 6.2, w: 12.2, h: 0.4, fontSize: 17, align: "center" });
s.addNotes("Kính chào thầy cô. Nhóm 11 trình bày đề tài HeartGuard AI. Bài trình bày đi theo bảy chương của báo cáo: giới thiệu, cơ sở lý thuyết, mô hình hoá bài toán, giải pháp, thiết kế thực nghiệm, kết quả và kết luận.");

// ==================================================== 2. Nội dung
s = S("Nội dung trình bày");
const AG = [
  ["1", "Giới thiệu", "Động lực, thách thức, khoảng trống, bài toán, mục tiêu, đóng góp", "3–4"],
  ["2", "Cơ sở lý thuyết và nghiên cứu liên quan", "Khái niệm, công nghệ Big Data, so sánh giải pháp, khoảng trống", "5–6"],
  ["3", "Phát biểu và mô hình hoá bài toán", "Đầu vào, đầu ra, mục tiêu tối ưu, tác vụ, giả định, ràng buộc", "7"],
  ["4", "Phương pháp và giải pháp đề xuất", "Tám lớp kiểm chứng, kiến trúc, pipeline Spark, thuật toán, triển khai", "8–15"],
  ["5", "Thiết kế thực nghiệm", "Môi trường, dữ liệu, kịch bản, đối chứng, chỉ số", "16–18"],
  ["6", "Kết quả và đánh giá", "Hiệu năng, mở rộng, chất lượng phân tích, giám sát dữ liệu, SOTA, thảo luận", "19–25"],
  ["7", "Kết luận và hướng phát triển", "Kết quả đạt được, giá trị thực tiễn, hướng tiếp theo", "26"],
];
AG.forEach(([k, t, d, pg], i) => {
  const y = 1.3 + i * 0.72, c = CHC[k];
  rect(s, 0.9, y, 0.62, 0.6, c);
  T(s, k, { x: 0.9, y, w: 0.62, h: 0.6, fontSize: 20, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, 1.52, y, 10.9, 0.6, K.greyTint);
  T(s, t, { x: 1.65, y, w: 4.3, h: 0.6, fontSize: 16, bold: true, color: c, valign: "middle", margin: 0 });
  T(s, d, { x: 5.95, y, w: 5.3, h: 0.6, fontSize: F.body, valign: "middle", margin: 0 });
  T(s, "slide " + pg, { x: 11.25, y, w: 1.1, h: 0.6, fontSize: F.cap, color: K.muted, align: "right", valign: "middle", margin: 0 });
});
s.addNotes("Bài trình bày đi theo đúng bảy chương của cấu trúc báo cáo mà đề yêu cầu. Phần lớn thời gian dành cho chương 4 về giải pháp và chương 6 về kết quả.");

chapter("1");
// ==================================================== 3. Động lực
s = S("Động lực, thách thức và khoảng trống nghiên cứu");
who(s, "Đinh Văn Quốc Chưởng");
label(s, "ĐỘNG LỰC: BA RỦI RO NỐI TIẾP SAU MỘT LẦN NHẬP VIỆN", 0.55, 1.3, 5.9, K.indigo);
[["Tử vong trong viện", "Giờ 24: theo dõi sát, chuyển hồi sức?"], ["Tái nhập viện 30 ngày", "Lúc ra viện: gọi điện, hẹn tái khám sớm?"], ["Tử vong 90 ngày", "Lúc ra viện: trao đổi mục tiêu điều trị?"]].forEach(([t, d], i) => {
  const y = 1.68 + i * 0.82;
  rect(s, 0.55, y, 0.5, 0.7, K.indigo);
  T(s, "P" + (i + 1), { x: 0.55, y, w: 0.5, h: 0.7, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, 1.05, y, 5.4, 0.7, K.tint);
  T(s, [{ text: t, options: { bold: true, breakLine: true } }, { text: d, options: { color: K.muted } }], { x: 1.15, y, w: 5.2, h: 0.7, fontSize: F.body, valign: "middle", margin: 0 });
});
chip(s, 0.55, 4.25, 5.9, "60+ triệu", "người mắc suy tim; nguyên nhân nhập viện hàng đầu ở người trên 65 tuổi", K.indigo);
chip(s, 0.55, 5.1, 5.9, "có hạn", "nguồn lực theo dõi, nên cần xếp hạng nguy cơ đúng mức và giải thích được", K.teal);
label(s, "HAI THÁCH THỨC", 6.85, 1.3, 5.9, K.red);
block(s, 6.85, 1.68, 2.85, 2.35, "Quy mô dữ liệu", "labevents 158 triệu dòng, chartevents 433 triệu dòng. pandas hết bộ nhớ trên máy 32 GB. Sai cửa sổ thời gian gây rò rỉ.", K.red, K.redTint);
block(s, 9.9, 1.68, 2.85, 2.35, "Độ tin cậy", "AUC cao vẫn có thể lệch mức xác suất, dựa vào lý do sai, kém ở một nhóm, hỏng dần theo thời gian.", K.red, K.redTint);
label(s, "KHOẢNG TRỐNG", 6.85, 4.2, 5.9, K.orange);
T(s, [
  { text: "Thang điểm lâm sàng đơn giản nhưng ROC-AUC chỉ 0,60–0,75", options: { bullet: true, breakLine: true } },
  { text: "Mô hình trên MIMIC chủ yếu báo cáo AUC; ít hiệu chuẩn, nhóm con, drift", options: { bullet: true, breakLine: true } },
  { text: "Pipeline tiền xử lý chạy một máy, không kiểm tra rò rỉ từng giá trị", options: { bullet: true, breakLine: true } },
  { text: "Khung AI tin cậy là danh mục khuyến nghị, chưa thành hệ thống chạy được", options: { bullet: true } }],
  { x: 6.85, y: 4.52, w: 5.9, h: 1.75, fontSize: F.body, paraSpaceAfter: 3 });
takeaway(s, "Chưa có hệ thống nối từ dữ liệu thô quy mô lớn tới thẻ dự đoán, với mỗi khâu được kiểm chứng trên dữ liệu thật.", 6.45);
s.addNotes("Suy tim là nguyên nhân nhập viện hàng đầu ở người cao tuổi. Sau một lần nhập viện có ba rủi ro nối tiếp, mỗi rủi ro gắn với một quyết định cụ thể của khoa. Nguồn lực có hạn nên cần một công cụ xếp hạng nguy cơ đúng mức. Hai thách thức là quy mô dữ liệu, vượt khả năng một máy, và độ tin cậy, vì AUC không phát hiện được phần lớn các lỗi quan trọng. Các giải pháp hiện có giải quyết từng mảnh, chưa nối thành một hệ thống.");

// ==================================================== 4. Mục tiêu
s = S("Phát biểu bài toán, mục tiêu và đóng góp chính");
who(s, "Đinh Văn Quốc Chưởng");
label(s, "PHÁT BIỂU BÀI TOÁN", 0.55, 1.3, 6.4, K.indigo);
T(s, "Từ MIMIC-IV v3.1 thô trên S3: (i) tạo bảng đặc trưng không rò rỉ bằng xử lý phân tán; (ii) ước lượng xác suất đã hiệu chuẩn cho ba kết cục; (iii) kèm mỗi dự đoán bằng bằng chứng tin cậy và chuyển ca không chắc cho người.",
  { x: 0.55, y: 1.62, w: 6.4, h: 1.15, fontSize: F.body });
table(s, ["Bài", "Kết cục", "Mốc", "Lượt", "Dương"], [
  [{ text: "P1", bold: true }, "Tử vong trong viện", "nhập viện + 24h", "73.768", "4,86%"],
  [{ text: "P2", bold: true }, "Tái nhập viện 30 ngày", "ra viện", "72.666", "24,49%"],
  [{ text: "P3", bold: true }, "Tử vong 90 ngày", "ra viện", "75.285", "10,06%"],
], { x: 0.55, y: 2.85, w: 6.4, colW: [0.55, 2.2, 1.5, 1.05, 1.1], rowH: 0.4, leftCols: [1, 2] });
label(s, "ĐÓNG GÓP CHÍNH", 0.55, 4.6, 6.4, K.teal);
T(s, [
  { text: "Khung tám lớp kiểm chứng; 5/8 lỗi ẩn xảy ra thật và đều bị bắt", options: { bullet: true, breakLine: true } },
  { text: "Pipeline Spark có kiểm tra lineage từng giá trị; benchmark và EMR", options: { bullet: true, breakLine: true } },
  { text: "Đọc đúng giá trị bị chặn: khôi phục 31,2% troponin T", options: { bullet: true, breakLine: true } },
  { text: "Đánh giá trung thực và ứng dụng web có thẻ tin cậy, hàng đợi review", options: { bullet: true } }],
  { x: 0.55, y: 4.92, w: 6.4, h: 1.45, fontSize: F.body, paraSpaceAfter: 2 });
label(s, "BẢY MỤC TIÊU CỦA ĐỀ", 7.25, 1.3, 5.5, K.orange);
[["O1", "Pipeline tạo đặc trưng phân tán"], ["O2", "Huấn luyện, so sánh mô hình nền"], ["O3", "ROC-AUC, PR-AUC, F1, hiệu chuẩn"], ["O4", "Giải thích từng bệnh nhân"],
 ["O5", "Phát hiện drift dữ liệu và mô hình"], ["O6", "Nhất quán giữa các nhóm bệnh nhân"], ["O7", "Người xem xét ca nguy cơ cao, tin cậy thấp"]].forEach(([k, t], i) => {
  const y = 1.62 + i * 0.6;
  rect(s, 7.25, y, 0.7, 0.5, K.orange);
  T(s, k, { x: 7.25, y, w: 0.7, h: 0.5, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, 7.95, y, 4.8, 0.5, K.orangeTint);
  T(s, t, { x: 8.05, y, w: 4.6, h: 0.5, fontSize: F.body, valign: "middle", margin: 0 });
});
T(s, "Thêm: chạy được trên AWS, tái lập từ mã; số liệu sinh tự động; web dùng chung thư viện độ tin cậy.", { x: 7.25, y: 5.85, w: 5.5, h: 0.55, fontSize: F.cap, italic: true, color: K.muted });
takeaway(s, "Mỗi mục tiêu được truy vết tới thành phần hệ thống và bằng chứng đo trên dữ liệu thật.", 6.5);
s.addNotes("Bài toán gồm ba phần: xử lý phân tán không rò rỉ, dự đoán xác suất đã hiệu chuẩn cho ba kết cục, và bao quanh mỗi dự đoán bằng bằng chứng tin cậy. Bảy mục tiêu bên phải là yêu cầu của đề; báo cáo có bảng truy vết từng mục tiêu tới mã nguồn và kết quả. Bốn đóng góp chính được chứng minh ở các phần sau.");

chapter("2");
// ==================================================== 5. Cơ sở lý thuyết
s = S("Cơ sở lý thuyết và công nghệ Big Data liên quan");
who(s, "Đinh Văn Quốc Chưởng");
label(s, "KHÁI NIỆM NỀN TẢNG", 0.55, 1.3, 5.6, K.ink);
[["Phân biệt và hiệu chuẩn", "Xếp hạng tốt (PR-AUC, ROC-AUC) khác với xác suất đúng mức (O/E, Brier)."],
 ["Rò rỉ thông tin", "Dùng dữ liệu chưa có ở mốc dự đoán, hoặc cùng bệnh nhân ở hai tập."],
 ["SHAP", "Phân rã dự đoán thành tổng đóng góp; TreeSHAP chính xác cho mô hình cây."],
 ["Drift và conformal", "Phân phối đổi theo thời gian; tập dự đoán có độ phủ đảm bảo 1 − α."]].forEach(([h, b], i) =>
  block(s, 0.55, 1.62 + i * 1.18, 5.6, 1.08, h, b, K.ink, K.tint));
label(s, "SO SÁNH CÔNG NGHỆ XỬ LÝ DỮ LIỆU", 6.45, 1.3, 6.3, K.ink);
table(s, ["Công nghệ", "Lớn hơn RAM", "Nhiều máy", "Kết luận"], [
  [{ text: "pandas", bold: true }, { text: "không", color: K.red, bold: true }, "không", "hết bộ nhớ với labevents"],
  [{ text: "PostgreSQL", bold: true }, "có", "không", "phải nạp CSDL trước; một máy"],
  [{ text: "Dask", bold: true }, "có", "có", "ít công cụ xem kế hoạch truy vấn"],
  [{ text: "Apache Spark", bold: true }, "có", "có", { text: "chọn: đọc thẳng S3, Catalyst, AQE", bold: true, color: K.teal }],
], { x: 6.45, y: 1.62, w: 6.3, colW: [1.5, 1.2, 1.05, 2.55], rowH: 0.5, leftCols: [3], align: "center", head: K.ink, highlight: [3] });
label(s, "CÁC THÀNH PHẦN BIG DATA ĐƯỢC DÙNG", 6.45, 4.35, 6.3, K.ink);
[["S3 + Parquet", "tách lưu trữ, đọc theo cột"], ["Medallion", "Bronze, Silver, Gold"], ["Catalyst", "đẩy lọc, broadcast join"], ["YARN / EMR", "cùng mã, nhiều máy"]].forEach(([t, d], i) =>
  box(s, 6.45 + i * 1.6, 4.68, 1.5, 1.0, t, d, K.ink));
takeaway(s, "Spark được chọn vì cùng một mã chạy được từ một máy tới cụm nhiều máy, và kế hoạch thực thi kiểm chứng được.", 6.45);
s.addNotes("Bên trái là bốn khái niệm nền tảng của phần độ tin cậy. Bên phải là so sánh các lựa chọn xử lý dữ liệu: pandas không nạp nổi dữ liệu, PostgreSQL như MIMIC-Extract chỉ chạy một máy, Dask khả thi nhưng ít công cụ quan sát. Spark được chọn vì đọc thẳng S3, tối ưu truy vấn bằng Catalyst và AQE, và chạy trên YARN của EMR mà không sửa mã.");

// ==================================================== 6. Nghiên cứu liên quan
s = S("Nghiên cứu liên quan và khoảng trống cần giải quyết");
who(s, "Đinh Văn Quốc Chưởng");
table(s, ["Nhóm giải pháp", "Đại diện", "Hạn chế", "HeartGuard AI giải quyết"], [
  [{ text: "Thang điểm lâm sàng", bold: true }, "GWTG-HF, HOSPITAL, LACE", "ít biến; ROC-AUC 0,60–0,75", "114–146 đặc trưng; đối chứng trên cùng tập con"],
  [{ text: "Học máy trên MIMIC", bold: true }, "cây tăng cường, hồi quy", "chủ yếu AUC; ít hiệu chuẩn, nhóm con", "tám lớp kiểm chứng; test mở một lần"],
  [{ text: "Pipeline tiền xử lý", bold: true }, "MIMIC-Extract", "một máy PostgreSQL", "Spark trên S3, EMR; lineage từng giá trị"],
  [{ text: "Khung AI tin cậy", bold: true }, "TRIPOD+AI", "danh mục khuyến nghị", "thư viện chạy được, dùng chung cho API"],
  [{ text: "Giám sát drift", bold: true }, "PSI ngưỡng 0,1 / 0,25", "báo động giả khi lô nhỏ", "ngưỡng null bootstrap; bộ phân loại miền"],
  [{ text: "Người trong vòng lặp", bold: true }, "selective prediction", "ít kiểm chứng luật gắn cờ", "đo từng lý do; conformal; năng lực xem"],
], { y: 1.3, colW: [2.2, 2.45, 3.3, 4.25], rowH: 0.62, leftCols: [1, 2, 3], head: K.ink });
takeaway(s, "Mỗi giải pháp hiện có làm tốt một khâu; khoảng trống là nối các khâu và kiểm chứng những lỗi mà AUC không thấy.", 6.2);
s.addNotes("Bảng tóm tắt sáu nhóm giải pháp liên quan, hạn chế của từng nhóm và cách hệ thống của nhóm lấp khoảng trống. Thang điểm lâm sàng đơn giản nhưng kém chính xác; các mô hình học máy thường chỉ báo cáo AUC; pipeline MIMIC phổ biến chạy một máy. Đóng góp của nhóm là nối các khâu thành một hệ thống và kiểm chứng từng khâu.");

chapter("3");
// ==================================================== 7. Mô hình hoá
s = S("Mô hình hoá bài toán: đầu vào, đầu ra, mục tiêu và ràng buộc");
who(s, "Đinh Văn Quốc Chưởng");
formula(s, 0.55, 1.3, 6.6, 2.05, [
  "xᵢ = g({ e ∈ Eᵢ : τ(e) ≥ tᵢʷⁱⁿ ,  s(e) ≤ tᵢ })      τ: lấy mẫu, s: lưu vào hệ thống",
  "p̂ = c ∘ f,     max  AP( y, p̂(x) )   với   | O/E − 1 | ≤ ε",
  "Lineage: xᵢⱼ ≠ ∅  ⇒  ∃ e hợp lệ sinh ra xᵢⱼ;   G_train ∩ G_test = ∅",
  "Mục tiêu tối ưu: PR-AUC (tỷ lệ dương thấp); ràng buộc: hiệu chuẩn"], "PHÁT BIỂU HÌNH THỨC", K.green);
label(s, "ĐẦU VÀO → ĐẦU RA", 0.55, 3.55, 6.6, K.green);
box(s, 0.55, 3.88, 2.0, 1.25, "Nguồn S3", "10 bảng MIMIC-IV, 606,6 triệu dòng sự kiện", K.grey);
arr(s, 2.55, 4.5, 2.85, 4.5, K.green);
box(s, 2.85, 3.88, 2.0, 1.25, "Gold", "1 dòng / lượt; 114 (P1) hoặc 146 (P2, P3) đặc trưng", K.green);
arr(s, 4.85, 4.5, 5.15, 4.5, K.green);
box(s, 5.15, 3.88, 2.0, 1.25, "Thẻ tin cậy", "xác suất, mức, độ bất định, SHAP, cờ review", K.teal);
T(s, "Mức lô: báo cáo drift (PSI, ngưỡng null) và, khi có nhãn, ROC-AUC, O/E theo thời gian.", { x: 0.55, y: 5.25, w: 6.6, h: 0.55, fontSize: F.cap, italic: true, color: K.muted });
label(s, "TÁC VỤ XỬ LÝ VÀ PHÂN TÍCH", 7.45, 1.3, 5.3, K.green);
table(s, ["Tác vụ", "Mục tiêu"], [
  ["T1–T4 nạp, cohort, nhãn, đặc trưng, kiểm tra", "O1"],
  ["T5–T7 chia tập, huấn luyện, đánh giá", "O2, O3"],
  ["T8–T11 SHAP, drift, nhóm con, review", "O4–O7"],
  ["T12 đóng gói, phục vụ, giám sát", "O3–O7"],
], { x: 7.45, y: 1.62, w: 5.3, colW: [4.1, 1.2], rowH: 0.38, leftCols: [0], align: "center", head: K.green });
label(s, "GIẢ ĐỊNH VÀ RÀNG BUỘC", 7.45, 3.7, 5.3, K.green);
T(s, [
  { text: "Giả định: ", options: { bold: true } }, { text: "mã ICD xác định đúng suy tim; storetime phản ánh lúc có kết quả; anchor_year_group xấp xỉ thời gian.", options: { breakLine: true } },
  { text: "Ràng buộc: ", options: { bold: true } }, { text: "DUA PhysioNet, dữ liệu chỉ trên S3; 8 vCPU, hạn mức 16 vCPU; ngân sách sinh viên; test mở một lần; chủng tộc, bảo hiểm chỉ để đánh giá." }],
  { x: 7.45, y: 4.02, w: 5.3, h: 2.2, fontSize: F.body, paraSpaceAfter: 6 });
takeaway(s, "Bài toán được đặc tả có hệ thống: đầu vào, đầu ra, mục tiêu tối ưu, tác vụ, giả định và ràng buộc.", 6.45);
s.addNotes("Đặc trưng chỉ tổng hợp các sự kiện đã có trong hệ thống trước mốc dự đoán, tức thời điểm lưu storetime nhỏ hơn mốc. Mục tiêu tối ưu là PR-AUC, với ràng buộc hiệu chuẩn vì xác suất được hiển thị cho bác sĩ. Kiểm tra lineage là ràng buộc không rò rỉ ở mức từng giá trị. Mười hai tác vụ được ánh xạ tới bảy mục tiêu. Các giả định được kiểm tra bằng phân tích độ nhạy, và các ràng buộc đến từ thoả thuận dữ liệu và tài nguyên.");

chapter("4");
// ==================================================== 8. Tám lớp
s = S("Ý tưởng: khung tám lớp kiểm chứng quanh mô hình");
who(s, "Đinh Văn Quốc Chưởng");
const LY2 = [
  ["L1 Đọc dữ liệu", "Giá trị bị đọc sai hoặc mất", "Đếm giá trị bị chặn, đối chiếu lâm sàng", "Chưởng"],
  ["L2 Rò rỉ", "Đặc trưng từ tương lai, bệnh nhân lặp", "Lineage, cột cấm, chia theo bệnh nhân", "Chưởng"],
  ["L3 So sánh", "Mô hình hơn nhau do ngẫu nhiên", "CV theo bệnh nhân, bootstrap ghép cặp, luật đặt trước", "Khoẻ"],
  ["L4 Hiệu chuẩn", "Xác suất lệch mức", "Cross-fit; O/E, độ dốc, ECE", "Hà"],
  ["L5 Giải thích", "Mô hình đúng vì lý do sai", "4 phép kiểm SHAP; 3 giả thuyết cột ngược chiều", "Khoẻ"],
  ["L6 Nhóm con", "Tốt trung bình, kém ở một nhóm", "13 trục, CI bootstrap, Holm, BH", "Chiến"],
  ["L7 Drift, thiếu", "Dữ liệu đổi; thiếu xét nghiệm", "PSI + ngưỡng null, phân loại miền, MCAR, MNAR", "Chiến"],
  ["L8 Người duyệt", "Tự tin sai ở ca khó", "7 lý do gắn cờ, conformal, năng lực xem", "Hà"],
];
table(s, ["Lớp", "Giả thuyết lỗi (AUC không thấy)", "Phương pháp kiểm chứng", "Phụ trách"],
  LY2.map(([l, h, m, p]) => [{ text: l, bold: true }, h, m, p]),
  { y: 1.3, colW: [1.9, 3.8, 5.3, 1.2], rowH: 0.5, leftCols: [1, 2, 3], head: K.teal });
takeaway(s, "Ba nguyên tắc: tính toán nặng đẩy về Spark, kiểm chứng thay vì tin, một nguồn sự thật cho báo cáo và ứng dụng.", 6.1);
s.addNotes("Ý tưởng trung tâm: độ tin cậy là thuộc tính của cả hệ thống. Mỗi lớp được viết thành một giả thuyết về một lỗi ẩn mà AUC không thấy, kèm phương pháp kiểm chứng và một cổng tự động. Ba lớp đầu đứng trước mô hình, năm lớp sau đứng quanh mô hình. Kết quả của từng lớp được trình bày ở chương 6.");

// ==================================================== 9. Kiến trúc
s = S("Kiến trúc tổng thể: tách xử lý theo lượt khỏi phục vụ trực tuyến", SEC0);
who(s, "Đinh Văn Quốc Chưởng");
// người dùng
[["Nhân viên y tế", 0.75], ["Người duyệt, quản trị", 2.55], ["Kỹ sư dữ liệu, ML", 5.85]].forEach(([t, x]) => {
  rrect(s, x, 1.22, 1.7, 0.42, K.greyTint, K.grey, 0.75);
  T(s, t, { x, y: 1.22, w: 1.7, h: 0.42, fontSize: F.cap, bold: true, align: "center", valign: "middle", margin: 0 });
});
arr(s, 1.6, 1.64, 1.6, 2.36); arr(s, 3.4, 1.64, 3.4, 2.36); arr(s, 6.7, 1.64, 6.7, 2.36);
group(s, 0.55, 1.95, 4.0, 4.05, "Phục vụ trực tuyến · EC2 m5.2xlarge · Docker Compose", K.teal);
box(s, 0.75, 2.36, 3.6, 0.8, "Web SPA", "React 18, Vite, nginx · cổng /app và /admin", K.teal);
arr(s, 2.55, 3.16, 2.55, 3.46, K.teal);
box(s, 0.75, 3.46, 3.6, 0.85, "API dự đoán", "FastAPI, Pydantic · dự đoán, giải thích, hàng đợi, giám sát", K.teal);
arr(s, 1.55, 4.31, 1.55, 4.82, K.teal); arr(s, 3.55, 4.31, 3.55, 4.82, K.teal, true);
box(s, 0.75, 4.82, 1.7, 0.95, "PostgreSQL 16", "dự đoán, ca duyệt, nhật ký, kết cục", K.teal);
box(s, 2.65, 4.82, 1.7, 0.95, "results/", "số liệu tổng hợp, không dữ liệu cá nhân", K.teal);
group(s, 4.8, 1.95, 3.95, 1.45, "Xử lý theo lượt · EC2 local[8] hoặc cụm EMR", K.indigo);
box(s, 4.95, 2.36, 1.75, 0.9, "Pipeline dữ liệu", "PySpark 3.5 · data_spark/", K.indigo);
box(s, 6.85, 2.36, 1.75, 0.9, "Huấn luyện, tin cậy", "ml/, trustworthy_ai/", K.indigo);
box(s, 4.95, 3.62, 3.65, 0.85, "Data lake Amazon S3", "bronze · silver · processed · gold · splits · model-artifacts", K.ink, K.tint);
arr(s, 5.82, 3.26, 5.82, 3.62); arr(s, 7.72, 3.26, 7.72, 3.62);
arr(s, 4.35, 3.9, 4.95, 3.9, K.ink, true);
T(s, "gói mô hình\nIAM Role, SHA256", { x: 4.05, y: 4.45, w: 1.2, h: 0.45, fontSize: F.cap, italic: true, color: K.ink, align: "center", margin: 0 });
box(s, 4.95, 4.82, 1.75, 0.95, "PhysioNet", "MIMIC-IV csv.gz", K.grey);
box(s, 6.85, 4.82, 1.75, 0.95, "GitHub Actions", "lint, 187 test, build", K.grey);
arr(s, 5.82, 4.47, 5.82, 4.82, K.grey, true);
label(s, "SÁU NGUYÊN TẮC KIẾN TRÚC", 9.05, 1.25, 3.7, K.indigo);
["Tách xử lý theo lượt khỏi phục vụ; hai phần chỉ gặp nhau ở S3",
 "Các phần giao dữ liệu cho nhau theo định dạng thống nhất, kiểm tra tự động",
 "Kiểm tra chất lượng trước khi ghi mỗi tầng dữ liệu hoặc gói mô hình",
 "Dữ liệu và gói mô hình bất biến: chỉ thêm phiên bản mới, kèm SHA256",
 "Dữ liệu thật không rời S3; kho mã chỉ chứa số liệu tổng hợp",
 "Một mã nguồn chạy ở mọi quy mô: máy cá nhân, EC2, EMR"].forEach((t, i) => {
  const y = 1.62 + i * 0.7;
  s.addShape(pres.shapes.OVAL, { x: 9.05, y: y + 0.08, w: 0.4, h: 0.4, fill: { color: K.indigo }, line: { type: "none" }, objectName: id("o") });
  T(s, String(i + 1), { x: 9.05, y: y + 0.08, w: 0.4, h: 0.4, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  T(s, t, { x: 9.55, y, w: 3.2, h: 0.6, fontSize: F.body, valign: "middle", margin: 0 });
});
takeaway(s, "Cập nhật mô hình chỉ cần thay biến MODEL_VERSION_*; các gói cũ được lưu giữ nên có thể quay lui ngay.", 6.3);
s.addNotes("Đây là sơ đồ container theo mô hình C4. Bên trái là phần phục vụ trực tuyến chạy bằng Docker Compose trên EC2. Bên phải là phần xử lý theo lượt chạy Spark local[8] trên cùng EC2 hoặc trên cụm EMR. Hai phần không gọi trực tiếp nhau mà chỉ trao đổi qua S3: pipeline ghi Gold, phần huấn luyện ghi gói mô hình, API tải gói bằng IAM Role và kiểm SHA256 trước khi dùng. Sáu nguyên tắc bên phải là cơ sở của mọi quyết định thiết kế phía sau.");

// ==================================================== 10. Data lake
s = S("Tổ chức data lake trên S3 theo kiến trúc medallion", SECA);
who(s, "Đoàn Thái Hùng", "A");
table(s, ["Tầng", "Đường dẫn S3", "Định dạng, hạt", "Tạo bởi", "Quyền"], [
  [{ text: "Bronze", bold: true }, "bronze/mimiciv/3.1/", "csv.gz gốc, 10 GB", "tải một lần", "chỉ đọc"],
  [{ text: "Silver", bold: true }, "silver/<bảng>/", "Parquet, chia theo itemid", "bronze_to_silver", "đọc, ghi"],
  [{ text: "Processed", bold: true }, "processed/", "cohort, nhãn P1–P3", "cohort, labels", "đọc, ghi"],
  [{ text: "Staging", bold: true }, "gold/<task>/_staging/", "ứng viên Gold", "features*", "đọc, ghi"],
  [{ text: "Gold", bold: true }, "gold/<task>/v1_1/", "1 dòng / lượt + manifest", "khi cổng PASSED", "đọc"],
  [{ text: "Splits", bold: true }, "splits/<task>/", "subject_id → tập", "ml/common/split", "đọc"],
  [{ text: "Artifacts", bold: true }, "model-artifacts/<task>/", "gói mô hình, SHA256", "lượt B, D", "đọc"],
], { y: 1.25, w: 7.75, colW: [1.0, 2.35, 2.05, 1.5, 0.85], rowH: 0.42, size: 12, leftCols: [1, 2, 3, 4] });
label(s, "PHỄU CHỌN COHORT: 31.423 BỆNH NHÂN SUY TIM", 0.55, 5.75, 7.75);
[["S0 toàn bộ", "546.028"], ["S1 có mã suy tim", "80.767"], ["S2 thời gian hợp lệ", "80.746"], ["S3 tuổi ≥ 18", "80.746"]].forEach(([t, v], i) => {
  const x = 0.55 + i * 1.98;
  rect(s, x, 6.08, 1.85, 0.62, i === 0 ? K.greyTint : K.tint);
  T(s, [{ text: v, options: { bold: true, fontSize: F.body, color: K.indigo, breakLine: true } }, { text: t + " · lượt", options: { fontSize: F.cap, color: K.muted } }], { x, y: 6.08, w: 1.85, h: 0.62, align: "center", valign: "middle", margin: 0 });
  if (i < 3) arr(s, x + 1.85, 6.39, x + 1.98, 6.39);
});
s.addChart(pres.charts.BAR, [{ name: "Triệu dòng", labels: ["chartevents", "labevents", "omr", "diagnoses_icd", "admissions"], values: [433.0, 158.37, 7.75, 6.36, 0.55] }],
  { x: 9.15, y: 1.2, w: 3.6, h: 3.0, barDir: "bar", catAxisOrientation: "maxMin", chartColors: [K.indigo], ...chartBase("Quy mô bảng nguồn (triệu dòng)"), dataLabelFormatCode: "0.0", valAxisMinVal: 0 });
chip(s, 8.55, 4.35, 4.2, "6,2→3,5 GB", "dung lượng sau khi chuyển csv.gz sang Parquet", K.indigo);
chip(s, 8.55, 5.17, 4.2, "11 bảng", "schema khai báo trước, không suy luận kiểu", K.indigo);
s.addNotes("Dữ liệu được tổ chức thành bảy tầng trên S3, tầng sau sinh từ tầng trước. Bronze giữ nguyên bản csv.gz và chỉ đọc. Silver chuyển sang Parquet với schema khai báo trước; riêng labevents được phân vùng theo itemid để phục vụ lọc sớm. Gold chỉ được ghi qua staging khi cổng chất lượng PASSED. Bản chia và gói mô hình cũng nằm trên S3 và có mã băm. Hai bảng lớn nhất là chartevents 433 triệu dòng và labevents 158 triệu dòng.");

// ==================================================== 11. Đặc trưng
s = S("Xây dựng đặc trưng: luồng xử lý nhánh xét nghiệm của P1", SECA);
who(s, "Đoàn Thái Hùng", "A");
const dfd = [["3.1", "Lọc 20 itemid", "đẩy bộ lọc xuống Parquet", "61,94 tr"], ["3.2", "Join cohort", "theo subject_id, broadcast", "20,27 tr"], ["3.3", "Lọc cửa sổ", "[−6h, +24h] và storetime", "2,59 tr"],
  ["3.4", "Lọc giá trị", "khoảng hợp lệ, đơn vị chuẩn", ""], ["3.5", "Tổng hợp", "theo lượt: đầu, min, max, cuối", ""], ["3.6", "Ghép, kiểm lược đồ", "ghi vào staging", ""]];
rect(s, 0.55, 1.3, 1.0, 1.0, K.greyTint);
T(s, [{ text: "labevents", options: { bold: true, fontSize: F.body, breakLine: true } }, { text: "158,37 tr", options: { fontSize: F.cap, color: K.muted } }], { x: 0.55, y: 1.3, w: 1.0, h: 1.0, align: "center", valign: "middle", margin: 0 });
dfd.forEach(([n, t, sub, out], i) => {
  const x = 1.85 + i * 1.83;
  arr(s, x - 0.3, 1.8, x, 1.8);
  box(s, x, 1.3, 1.6, 1.0, n + " " + t, sub, K.indigo, K.white, 12, 10);
  if (out) T(s, "→ " + out + " dòng", { x, y: 2.33, w: 1.6, h: 0.28, fontSize: F.cap, bold: true, color: K.indigo, align: "center", margin: 0 });
});
label(s, "NĂM NHÁNH ĐẶC TRƯNG: P1 CÓ 114 CỘT, P2 VÀ P3 CÓ 146 CỘT", 0.55, 2.75, 7.4);
table(s, ["Nhánh", "Nguồn", "Cửa sổ thời gian", "Đặc trưng"], [
  [{ text: "Xét nghiệm", bold: true }, "labevents", "[−6h, +24h]; P2, P3 thêm 48h cuối", "20 loại × 5 thống kê"],
  [{ text: "Sinh hiệu", bold: true }, "chartevents", "24h đầu, chỉ ca nằm ICU", "nhịp tim, huyết áp"],
  [{ text: "Tiền sử", bold: true }, "admissions", "các lượt trước đã kết thúc", "số lần nhập viện trước"],
  [{ text: "Ngoại trú", bold: true }, "omr", "365 ngày trước nhập viện", "cân nặng, huyết áp, eGFR"],
  [{ text: "Nhân khẩu", bold: true }, "patients", "tại thời điểm nhập viện", "tuổi, giới, loại nhập viện"],
], { x: 0.55, y: 3.08, w: 7.4, colW: [1.25, 1.3, 2.85, 2.0], rowH: 0.4, size: 12, leftCols: [1, 2, 3] });
label(s, "HAI QUYẾT ĐỊNH TỐI ƯU", 8.25, 2.75, 4.5, K.orange);
block(s, 8.25, 3.08, 4.5, 1.15, "Phân vùng theo itemid", "Lọc 20 xét nghiệm chỉ đọc các phân vùng cần thiết: 158,37 triệu còn 61,94 triệu dòng.", K.orange, K.orangeTint, 12);
block(s, 8.25, 4.35, 4.5, 1.15, "Broadcast bảng cohort", "Bảng 80.746 lượt được gửi tới mọi executor, tránh shuffle bảng 61,94 triệu dòng.", K.orange, K.orangeTint, 12);
chip(s, 8.25, 5.62, 2.15, "33,3 s", "toàn bộ phễu, 8 lõi", K.indigo);
chip(s, 10.55, 5.62, 2.2, "+28%", "thời gian khi tắt broadcast", K.red);
takeaway(s, "Physical plan xác nhận thiết kế: số bước Exchange giảm từ 4 xuống 2 khi bật broadcast.", 6.5);
s.addNotes("Đây là sơ đồ luồng dữ liệu mức 2 của tiến trình tạo đặc trưng, nhánh xét nghiệm P1, với số dòng đo thật trên mỗi luồng. Hai quyết định làm phễu chạy nhanh: lọc theo itemid trước khi join nhờ phân vùng Parquet, và broadcast bảng cohort nhỏ. Bảng bên trái là năm nhánh đặc trưng cùng cửa sổ thời gian; mọi cửa sổ đều kết thúc trước mốc dự đoán để không rò rỉ thông tin. Tắt broadcast làm job chậm từ 198,2 lên 253,4 giây.");

// ==================================================== 12. Cổng chất lượng
s = S("Lượt chạy và cổng chất lượng: chặn lỗi trước khi lan sang bước sau", SECA);
who(s, "Đinh Văn Quốc Chưởng", "A");
const runs = [["Lượt A", "Silver → Gold P1–P3", "st"], ["Cổng A", "Gold PASSED", "g"], ["Lượt B", "CV, chọn mô hình, L1–L8 trên dev", "st"], ["Cổng B", "không rò rỉ", "g"], ["Lượt D", "mở test một lần, đóng gói", "st"], ["Cổng D", "test_lock, gói đủ 11 tệp", "g"], ["Triển khai", "đổi MODEL_VERSION_*", "ok"]];
runs.forEach(([t, sub, k], i) => {
  const x = 0.55 + i * 1.77, c = k === "g" ? K.orange : (k === "ok" ? K.green : K.indigo), f = k === "g" ? K.orangeTint : K.white;
  box(s, x, 1.3, 1.55, 0.95, t, sub, c, f, 13, 10);
  if (i < runs.length - 1) arr(s, x + 1.55, 1.78, x + 1.77, 1.78, K.indigo);
});
box(s, 4.09, 2.5, 1.55, 0.62, "Lượt C", "benchmark, chạy độc lập", K.grey, K.white, 12, 10);
table(s, ["Cổng", "Điều kiện để PASSED", "Khi FAILED"], [
  [{ text: "A", bold: true, color: K.orange }, "khoá duy nhất, nhãn 0/1, không cột cấm, lineage đủ", "giữ Gold cũ"],
  [{ text: "B", bold: true, color: K.orange }, "ROC-AUC CV ≤ 0,95; đủ kết quả L1–L8", "không mở test"],
  [{ text: "D", bold: true, color: K.orange }, "test_lock.json; gói đủ 11 tệp, SHA256 khớp", "không phát hành"],
], { x: 5.9, y: 2.45, w: 6.85, colW: [0.65, 4.4, 1.8], rowH: 0.36, size: 11, leftCols: [1, 2], head: K.orange });
label(s, "HAI SỰ CỐ THỰC TẾ ĐÃ ĐƯỢC CHẶN", 0.55, 3.35, 5.1, K.red);
block(s, 0.55, 3.68, 5.1, 1.15, "Lineage chặn một lần ghi Gold lỗi ngày 29/11", "Một số giá trị đặc trưng không truy được nguồn hợp lệ; cổng A giữ nguyên bản Gold trước đó.", K.red, K.redTint, 12);
block(s, 0.55, 4.98, 5.1, 1.37, "Giá trị bị chặn bị đọc thành thiếu", "Máy xét nghiệm ghi chuỗi như <0,01 hoặc >60 khi kết quả vượt ngưỡng đo; v1.0 chỉ đọc cột số nên coi đó là chưa làm xét nghiệm.", K.red, K.redTint, 12);
table(s, ["Xét nghiệm", "Bị đọc thành thiếu ở v1.0", "Khôi phục ở v1.1"], [
  ["troponin T", { text: "31,2%", bold: true, color: K.red }, "24.073 phép đo"],
  ["eGFR ngoại trú", { text: "99,9%", bold: true, color: K.red }, "đọc >60 thành giá trị số"],
  ["INR", "1,4%", "1.373 phép đo"],
  ["NT-proBNP", "2,3%", "550 phép đo"],
], { x: 5.9, y: 4.25, w: 6.85, colW: [1.9, 2.55, 2.4], rowH: 0.33, size: 12, leftCols: [0], head: K.red });
takeaway(s, "Dataset v1.1 chuyển giá trị bị chặn thành số kèm cờ đánh dấu; kiểm thử trong CI ngăn lỗi tái diễn.", 6.5);
s.addNotes("Dữ liệu thật đi qua bốn lượt nối tiếp; cuối mỗi lượt, check_results.py kiểm tra và lượt sau chỉ chạy khi lượt trước đạt. Mỗi lượt mất vài giờ nên cách làm này giúp phát hiện lỗi sớm. Cổng đã chặn thật hai sự cố. Thứ nhất, cổng lineage chặn một lần ghi Gold sai ngày 29/11. Thứ hai, khi soát tỷ lệ thiếu, nhóm phát hiện máy xét nghiệm ghi kết quả ngoài ngưỡng đo dưới dạng chuỗi; pipeline v1.0 coi đó là chưa làm xét nghiệm, làm mất 31,2% phép đo troponin. Mô hình trên v1.0 vẫn đạt chỉ số tốt, nên không chỉ số hiệu năng nào phát hiện được lỗi này.");

// ==================================================== 13. Thuật toán
s = S("Thuật toán: mô hình, luật chọn, hiệu chuẩn và ngưỡng");
who(s, "Tôn Thiện Khoẻ, Đặng Thái Hà");
label(s, "LƯỚI ỨNG VIÊN", 0.55, 1.3, 6.1, K.teal);
table(s, ["Loại", "Mô hình", "Cấu hình thử"], [
  [{ text: "Mốc thấp", bold: true }, "Dummy, tỷ lệ nền", "—"],
  [{ text: "Lâm sàng", bold: true }, "GWTG-HF; HOSPITAL, LACE", "thang điểm gốc"],
  [{ text: "Học máy", bold: true }, "Hồi quy logistic", "mặc định · trọng số lớp · Optuna"],
  [{ text: "Học máy", bold: true }, "XGBoost, LightGBM", "mặc định · trọng số lớp · Optuna"],
], { x: 0.55, y: 1.62, w: 6.1, colW: [1.0, 2.15, 2.95], rowH: 0.4, leftCols: [1, 2], head: K.teal });
formula(s, 0.55, 4.2, 6.1, 1.3, ["Δ_b = AP_A(S_b) − AP_B(S_b),  b = 1 … 1000, lấy mẫu lại theo bệnh nhân",
  "Chọn A phức tạp hơn khi CI 95% của Δ không chứa 0; ngược lại chọn mô hình đơn giản"], "LUẬT CHỌN ĐẶT TRƯỚC", K.teal);
T(s, "Optuna TPE 50 lượt tối đa PR-AUC; cây tăng cường xử lý tự nhiên giá trị thiếu và phi tuyến trên dữ liệu bảng.", { x: 0.55, y: 5.6, w: 6.1, h: 0.6, fontSize: F.cap, italic: true, color: K.muted });
label(s, "HIỆU CHUẨN CROSS-FIT", 6.95, 1.3, 5.8, K.teal);
[["OOF thô", "5 fold"], ["Cross-fit", "học 4 fold, chấm 1"], ["Chọn m*", "none · Platt · isotonic"], ["Học lại", "toàn OOF, đóng gói"]].forEach(([t, sub], i) => {
  const x = 6.95 + i * 1.47;
  box(s, x, 1.62, 1.3, 0.95, t, sub, K.teal);
  if (i < 3) arr(s, x + 1.3, 2.1, x + 1.47, 2.1, K.teal);
});
formula(s, 6.95, 2.75, 5.8, 1.05, ["O/E = Σyᵢ / Σpᵢ;   logit P(y = 1) = α + β · logit(p)",
  "m* = argmin Brier, rồi ECE"], "CHỈ SỐ CHỌN", K.teal);
label(s, "BA MỨC NGUY CƠ TRÊN XÁC SUẤT ĐÃ HIỆU CHUẨN", 6.95, 3.95, 5.8, K.teal);
[["LOW", "p < t_MED", K.green], ["MEDIUM", "t_MED ≤ p < t_HIGH", K.orange], ["HIGH", "p ≥ t_HIGH", K.red]].forEach(([t, c, col], i) => {
  const x = 6.95 + i * 1.95;
  rect(s, x, 4.28, 1.87, 0.7, col);
  T(s, [{ text: t, options: { bold: true, breakLine: true } }, { text: c, options: { fontSize: F.cap } }], { x, y: 4.28, w: 1.87, h: 0.7, fontSize: F.body, color: K.white, align: "center", valign: "middle", margin: 0 });
});
T(s, "t_HIGH: F1 lớn nhất · t_MED: lớn nhất còn độ nhạy ≥ 0,80 · kèm tỷ lệ cảnh báo, PPV, NNE", { x: 6.95, y: 5.05, w: 5.8, h: 0.55, fontSize: F.cap, color: K.muted });
takeaway(s, "Không dùng trọng số lớp vì làm Brier tăng 2–4 lần; xác suất được hiệu chỉnh ở bước hiệu chuẩn.", 6.45);
s.addNotes("Mỗi họ mô hình được thử ba cấu hình và so với mốc Dummy và thang điểm lâm sàng. Luật chọn viết ra trước khi xem kết quả: mô hình phức tạp hơn chỉ được chọn khi khoảng tin cậy của chênh lệch PR-AUC, tính bằng bootstrap ghép cặp theo bệnh nhân, không chứa 0. Hiệu chuẩn được chọn bằng cross-fit để không bao giờ chấm trên dữ liệu đã học. Hai ngưỡng chia ba mức nguy cơ trên xác suất đã hiệu chuẩn.");

// ==================================================== 14. API
s = S("Tích hợp: API dự đoán, luồng xử lý một ca và cơ sở dữ liệu", SECD);
who(s, "Bùi Anh Chiến", "D");
label(s, "COMPONENT TRONG CONTAINER API", 0.55, 1.25, 7.3, K.teal);
["system", "predict", "worklist", "reviews", "monitoring", "admin"].forEach((r, i) => box(s, 0.55 + i * 1.23, 1.58, 1.13, 0.55, r, null, K.teal, K.tealTint, 12));
T(s, "6 router · /api/v1", { x: 0.55, y: 2.15, w: 7.3, h: 0.25, fontSize: F.cap, italic: true, color: K.muted, align: "center", margin: 0 });
[["auth, ratelimit", "120 ghi/phút"], ["registry", "nạp gói, SHA256"], ["pdf_extract", "đọc phiếu PDF"], ["db ORM", "4 bảng, trigger"], ["monitoring", "cửa sổ, khuyến nghị"]].forEach(([t, sub], i) =>
  box(s, 0.55 + i * 1.48, 2.45, 1.38, 0.8, t, sub, K.teal, K.white, 12, 10));
label(s, "ModelBundle.predict TRONG trustworthy_ai", 0.55, 3.45, 7.3, K.teal);
["to_frame", "input_quality", "predict_proba", "flag_cases", "conformal", "explain_row"].forEach((t, i) => {
  const x = 0.55 + i * 1.23;
  box(s, x, 3.78, 1.06, 0.55, t, null, K.ink, K.tint, true);
  if (i < 5) arr(s, x + 1.06, 4.05, x + 1.23, 4.05, K.ink);
});
label(s, "POST /predict/{task}", 0.55, 4.55, 7.3, K.teal);
T(s, [{ text: "Trả ", options: {} }, { text: "503", options: { bold: true, color: K.red } }, { text: " khi gói chưa nạp, ", options: {} }, { text: "422", options: { bold: true, color: K.red } }, { text: " khi có trường lạ hoặc giá trị vô hạn; dự đoán, ca duyệt và nhật ký được ghi trong ", options: {} }, { text: "một giao dịch", options: { bold: true } }],
  { x: 0.55, y: 4.85, w: 7.3, h: 0.55, fontSize: F.body });
label(s, "VÒNG ĐỜI CA DUYỆT", 0.55, 5.45, 7.3, K.teal);
const stbox = (t, c, x, y, w, h) => { rect(s, x, y, w, h, c); T(s, t, { x, y, w, h, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 }); };
stbox("PENDING", K.grey, 0.55, 5.82, 1.5, 0.5); arr(s, 2.05, 6.07, 2.4, 6.07, K.teal);
stbox("IN_REVIEW", K.indigo, 2.4, 5.82, 1.5, 0.5);
arr(s, 3.9, 5.92, 4.3, 5.92, K.teal); arr(s, 3.9, 6.22, 4.3, 6.22, K.teal);
stbox("REVIEWED", K.green, 4.3, 5.77, 1.5, 0.3); stbox("ESCALATED", K.red, 4.3, 6.07, 1.5, 0.3);
T(s, "đóng ca phải có quyết định; chuyển sai luồng trả 409", { x: 5.95, y: 5.77, w: 1.95, h: 0.6, fontSize: F.cap, italic: true, color: K.muted, valign: "middle", margin: 0 });
label(s, "CSDL VẬN HÀNH, POSTGRESQL 16", 8.15, 1.25, 4.6, K.teal);
const ent = (x, y, w, h, name, fields, c = K.teal) => {
  rect(s, x, y, w, 0.38, c);
  T(s, name, { x, y, w, h: 0.38, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, x, y + 0.38, w, h - 0.38, K.white, c);
  T(s, fields, { x: x + 0.08, y: y + 0.4, w: w - 0.16, h: h - 0.42, fontSize: F.cap, margin: 0, valign: "top" });
};
ent(8.15, 1.58, 2.2, 1.95, "predictions", "PK id · case_id · task\nmodel_version\ncalibrated_probability\nuncertainty_std · risk_level\nreview_flag · result_json");
ent(10.55, 1.58, 2.2, 1.95, "reviews", "PK id · FK, UQ prediction_id\ntrigger_reasons · priority\nstatus · reviewer\ndecision · note");
ent(10.55, 3.85, 2.2, 1.45, "review_audit", "FK review_id\nold_status → new_status\nactor · at\nchỉ thêm, trigger chặn sửa", K.red);
ent(8.15, 3.85, 2.2, 1.45, "prediction_outcomes", "FK, UQ prediction_id\nlabel 0 | 1 · recorded_at\nkết cục thật cho giám sát");
arr(s, 10.35, 2.4, 10.55, 2.4, K.teal);
arr(s, 11.65, 3.53, 11.65, 3.85, K.red); T(s, "1 : 0..*", { x: 11.7, y: 3.55, w: 0.8, h: 0.25, fontSize: F.cap, color: K.muted, margin: 0 });
arr(s, 9.25, 3.53, 9.25, 3.85, K.teal); T(s, "1 : 0..1", { x: 9.3, y: 3.55, w: 0.8, h: 0.25, fontSize: F.cap, color: K.muted, margin: 0 });
T(s, "Mỗi lần chuyển trạng thái ghi đúng một dòng review_audit; trigger review_audit_no_change chặn UPDATE và DELETE.", { x: 8.15, y: 5.45, w: 4.6, h: 0.8, fontSize: F.body, color: K.muted });
takeaway(s, "API dùng chính thư viện trustworthy_ai của bước đánh giá, nên cờ và lời giải thích trùng khớp với kết quả đã kiểm chứng.", 6.5);
s.addNotes("Container API gồm sáu router dùng chung các component xác thực, giới hạn tần suất, nạp mô hình và truy cập CSDL. Mỗi dự đoán đi qua sáu bước của ModelBundle: đưa về đúng lược đồ, đánh giá chất lượng đầu vào, tính xác suất đã hiệu chuẩn và độ lệch giữa năm mô hình fold, gắn cờ, xác định tập conformal và tính SHAP. Dự đoán, ca duyệt và nhật ký được ghi trong cùng một giao dịch. Bảng review_audit chỉ cho phép thêm dòng; trigger trong PostgreSQL chặn cả câu lệnh SQL viết tay.");

// ==================================================== 15. Triển khai
s = S("Triển khai trên AWS, tích hợp liên tục và bảo mật", SECD);
who(s, "Đinh Văn Quốc Chưởng", "D");
group(s, 0.55, 1.25, 6.3, 3.55, "AWS ap-southeast-2 · một tài khoản, cùng vùng để không mất phí truyền", K.ink);
group(s, 0.75, 1.65, 3.6, 2.95, "EC2 m5.2xlarge · 8 vCPU · 32 GB", K.teal);
box(s, 0.95, 2.05, 3.2, 0.6, "Docker Compose", "web nginx :8080 · api · postgres", K.teal, K.white, 12, 10);
box(s, 0.95, 2.8, 3.2, 0.6, "venv Spark local[8]", "lượt A, B, C, D theo run_batch.sh", K.indigo, K.white, 12, 10);
box(s, 0.95, 3.55, 3.2, 0.8, "IAM Role", "không access key trên máy; Bronze chỉ đọc", K.grey, K.white, 12, 10);
box(s, 4.6, 1.75, 2.05, 1.2, "Amazon S3", "SSE-S3, chặn công khai", K.ink, K.tint, 13, 10);
box(s, 4.6, 3.15, 2.05, 1.45, "Cụm EMR 7.14", "master m4.xlarge, 2 core m4.large; tự tắt sau khi đo", K.grey, K.white, 13, 10);
arr(s, 4.35, 2.35, 4.6, 2.35, K.ink, true);
label(s, "CI: GITHUB ACTIONS, 3 JOB SONG SONG", 0.55, 4.95, 6.3, K.teal);
[["Python", "lint, 187 test pytest"], ["Frontend", "kiểm kiểu, build Vite"], ["Docker", "build image api, web"]].forEach(([t, sub], i) =>
  box(s, 0.55 + i * 2.15, 5.28, 2.0, 0.75, t, sub, K.teal, K.white, 13, 10));
label(s, "QUY TRÌNH TRIỂN KHAI, CẬP NHẬT MÔ HÌNH", 7.15, 1.25, 5.6, K.teal);
["Tạo EC2 gắn IAM Role; Security Group chỉ mở 22, 8080 cho IP nhóm",
 "Chạy lượt A → B → D; publish_results.sh đẩy số liệu tổng hợp",
 "Điền .env, đặt MODEL_SOURCE=s3, make up, verify_deploy.py",
 "Gói mới: đặt MODEL_VERSION_<TASK>, khởi động lại api",
 "Dừng EC2 khi không dùng; pgdata và S3 được giữ"].forEach((t, i) => {
  const y = 1.58 + i * 0.55;
  s.addShape(pres.shapes.OVAL, { x: 7.15, y: y + 0.06, w: 0.36, h: 0.36, fill: { color: K.teal }, line: { type: "none" }, objectName: id("o") });
  T(s, String(i + 1), { x: 7.15, y: y + 0.06, w: 0.36, h: 0.36, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  T(s, t, { x: 7.6, y, w: 5.15, h: 0.5, fontSize: F.body, valign: "middle", margin: 0 });
});
table(s, ["Lớp bảo mật", "Biện pháp"], [
  [{ text: "Dữ liệu", bold: true }, "dữ liệu thật chỉ ở S3; che ô dưới 10 ca"],
  [{ text: "Mạng", bold: true }, "CSDL không mở ra ngoài; cổng Spark chỉ trong VPC"],
  [{ text: "Ứng dụng", bold: true }, "hmac.compare_digest; bỏ cột CSV lạ; PDF chỉ trong RAM"],
  [{ text: "Toàn vẹn", bold: true }, "gói kiểm SHA256; nhật ký chỉ thêm"],
], { x: 7.15, y: 4.45, w: 5.6, colW: [1.25, 4.35], rowH: 0.34, size: 12, leftCols: [1], head: K.teal });
takeaway(s, "Không tự động triển khai sau mỗi lần hợp nhất mã: mỗi lần đổi mô hình đều cần người kiểm tra kết quả cổng D.", 6.55);
s.addNotes("Toàn bộ hạ tầng nằm trong một vùng AWS. Một máy EC2 làm hai việc: chạy pipeline Spark local[8] trong môi trường ảo và chạy ba container ứng dụng. Cụm EMR chỉ được tạo khi đo khả năng mở rộng và tự tắt, chi phí khoảng 0,6 USD mỗi giờ. Cùng một mã chạy trên ba môi trường: máy cá nhân với dữ liệu giả, CI và AWS. Bảo mật áp dụng theo lớp vì dữ liệu MIMIC-IV thuộc thoả thuận sử dụng dữ liệu DUA.");

chapter("5");
// ==================================================== 16. Môi trường
s = S("Môi trường, bộ dữ liệu và kịch bản thực nghiệm");
who(s, "Đoàn Thái Hùng");
label(s, "MÔI TRƯỜNG", 0.55, 1.3, 6.1, K.orange);
table(s, ["Thành phần", "Cấu hình"], [
  [{ text: "Máy chính", bold: true }, "EC2 m5.2xlarge, 8 vCPU, 32 GB"],
  [{ text: "Cụm", bold: true }, "EMR 7, YARN: 1–2 node m4.large"],
  [{ text: "Spark", bold: true }, "PySpark 3.5.3, Java 17, s3a"],
  [{ text: "Học máy", bold: true }, "Python 3.12, XGBoost, LightGBM, SHAP"],
  [{ text: "Ứng dụng", bold: true }, "Docker: PostgreSQL 16, FastAPI, React"],
  [{ text: "Lặp lại", bold: true }, "3 lần / cấu hình, trung vị; seed 42"],
], { x: 0.55, y: 1.62, w: 6.1, colW: [1.5, 4.6], rowH: 0.38, leftCols: [1], head: K.orange });
label(s, "BỘ DỮ LIỆU", 0.55, 4.45, 6.1, K.orange);
T(s, [
  { text: "MIMIC-IV v3.1: 546.028 lượt nhập viện; cohort 80.746 lượt, 31.423 bệnh nhân", options: { bullet: true, breakLine: true } },
  { text: "Gold v1.1: P1 73.768 dòng, 114 đặc trưng; P2, P3 146 đặc trưng", options: { bullet: true, breakLine: true } },
  { text: "5 lô thời gian 2008–2022; bản lấy mẫu 25%, 50% cho weak scaling", options: { bullet: true } }],
  { x: 0.55, y: 4.77, w: 6.1, h: 1.5, fontSize: F.body, paraSpaceAfter: 3 });
steps(s, 6.95, 1.3, 5.8, "BỐN KỊCH BẢN, CHẠY THEO LƯỢT A → B → C → D", [
  "E1 Hiệu năng, mở rộng: Bronze → Silver, strong, weak, ablation, pandas, EMR",
  "E2 Mô hình: CV 5 fold theo bệnh nhân, bootstrap ghép cặp, test mở một lần",
  "E3 Độ tin cậy: hiệu chuẩn, SHAP, thiếu dữ liệu, nhóm con, drift, review",
  "E4 Hệ thống: 187 test pytest, verify_deploy.py với gói thật từ S3",
], K.orange, 0.95);
takeaway(s, "Tái lập được: cùng seed, sha256 bản chia tập; chạy lại trên tài khoản AWS mới cho cùng kết quả.", 6.45);
s.addNotes("Thực nghiệm chạy trên một EC2 m5.2xlarge và một cụm EMR nhỏ. Dữ liệu là toàn bộ MIMIC-IV v3.1 thật. Bốn kịch bản tương ứng các lượt chạy: E1 đo hiệu năng và khả năng mở rộng, E2 chọn mô hình, E3 kiểm chứng độ tin cậy, E4 kiểm chứng hệ thống đã triển khai. Toàn bộ thí nghiệm đã được chạy lại trên một tài khoản AWS mới và cho cùng kết quả.");

// ==================================================== 17. Quy trình đánh giá
s = S("Quy trình đánh giá: chia theo bệnh nhân, dự đoán ngoài fold, test mở một lần", SECB);
who(s, "Đinh Văn Quốc Chưởng", "B");
label(s, "CHIA TẬP THEO BỆNH NHÂN, SEED 42", 0.55, 1.25, 7.4, K.orange);
const DW = 7.4, tw = DW * 0.7, vw = DW * 0.15;
rect(s, 0.55, 1.6, tw, 0.55, K.indigo); T(s, "Train 70%", { x: 0.55, y: 1.6, w: tw, h: 0.55, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
rect(s, 0.55 + tw, 1.6, vw, 0.55, K.teal); T(s, "Val 15%", { x: 0.55 + tw, y: 1.6, w: vw, h: 0.55, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
rect(s, 0.55 + tw + vw, 1.6, vw, 0.55, K.red); T(s, "Test 15%", { x: 0.55 + tw + vw, y: 1.6, w: vw, h: 0.55, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
T(s, "GroupKFold 5 fold theo subject_id trên tập phát triển = train + val", { x: 0.55, y: 2.25, w: tw + vw, h: 0.3, fontSize: F.body, italic: true, color: K.muted, margin: 0 });
const fw = (tw + vw) / 5;
for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
  const on = r === c;
  rect(s, 0.55 + c * fw + 0.02, 2.6 + r * 0.38, fw - 0.04, 0.32, on ? K.orange : K.tint);
  if (on) T(s, `fold ${c + 1} · OOF`, { x: 0.55 + c * fw, y: 2.6 + r * 0.38, w: fw, h: 0.32, fontSize: F.cap, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
}
rect(s, 0.55 + tw + vw + 0.02, 2.6, vw - 0.04, 1.84, K.redTint, K.red);
T(s, "khoá, chỉ mở ở lượt D", { x: 0.55 + tw + vw + 0.05, y: 2.6, w: vw - 0.1, h: 1.84, fontSize: F.cap, bold: true, color: K.red, align: "center", valign: "middle", margin: 0 });
formula(s, 0.55, 4.65, 7.4, 1.45, ["tập(i) = tập(gᵢ),   G_train ∩ G_val = G_train ∩ G_test = G_val ∩ G_test = ∅",
  "mỗi lượt i nhận đúng một dự đoán OOF p̂ᵢ từ mô hình chưa thấy bệnh nhân gᵢ",
  "sha256 bản chia lưu trong configs/splits.yaml; script dừng nếu sai khác"], "ĐỊNH NGHĨA", K.orange);
label(s, "BỐN ĐƯỜNG RÒ RỈ VÀ CÁCH CHẶN", 8.25, 1.25, 4.5, K.orange);
[["Theo thời gian", "Chỉ dùng dữ liệu có trước mốc dự đoán; cột phát sinh sau mốc bị cấm trong lược đồ Gold."],
 ["Theo bệnh nhân", "Mọi lượt của một bệnh nhân nằm cùng một tập; bootstrap cũng lấy mẫu theo bệnh nhân."],
 ["Khi chọn mô hình", "Mọi phân tích độ tin cậy chạy trên OOF; cổng B coi ROC-AUC > 0,95 là dấu hiệu rò rỉ."],
 ["Từ tập test", "Chỉ mở một lần, thời điểm và commit được ghi vào test_lock.json."]].forEach(([h, b], i) =>
  block(s, 8.25, 1.6 + i * 1.17, 4.5, 1.07, h, b, K.orange, K.orangeTint, 12));
takeaway(s, "Mọi phân tích độ tin cậy dùng dự đoán ngoài fold; tập test chỉ dùng để báo cáo kết quả cuối cùng.", 6.4);
s.addNotes("Một bệnh nhân có thể nhập viện nhiều lần; nếu chia theo lượt, cùng một người sẽ nằm ở cả train và test, làm kết quả cao hơn thực tế. Vì vậy nhóm hoán vị mã bệnh nhân với seed 42 rồi cắt 70/15/15. Trên tập phát triển, GroupKFold 5 fold cho mỗi lượt đúng một dự đoán ngoài fold, nên mọi phân tích độ tin cậy chạy được mà không chạm vào tập test. Tập test chỉ mở một lần ở lượt D và được ghi vào test_lock.json.");

// ==================================================== 18. Đối chứng
s = S("Phương pháp đối chứng và chỉ số đánh giá");
who(s, "Đặng Thái Hà");
table(s, ["Câu hỏi", "Đối chứng", "Đề xuất"], [
  [{ text: "Xử lý dữ liệu lớn", bold: true }, "pandas; Spark 1 core; 1 node EMR", "Spark 2–8 core; 2 node"],
  [{ text: "Tối ưu Spark", bold: true }, "tắt broadcast; tắt AQE", "bật cả hai"],
  [{ text: "Phân biệt", bold: true }, "Dummy; GWTG-HF; HOSPITAL, LACE; LR", "XGBoost, LightGBM"],
  [{ text: "Huấn luyện", bold: true }, "mặc định; trọng số lớp", "Optuna, không trọng số"],
  [{ text: "Hiệu chuẩn", bold: true }, "không hiệu chỉnh", "Platt, isotonic, cross-fit"],
  [{ text: "Thiếu dữ liệu", bold: true }, "median không cờ; NaN; MICE", "median + cờ thiếu"],
  [{ text: "Bảo trì drift", bold: true }, "giữ nguyên mô hình", "hiệu chỉnh; học lại"],
  [{ text: "Hàng đợi", bold: true }, "ngưỡng tối đa F1", "năng lực xem; conformal"],
  [{ text: "Sự cố dữ liệu", bold: true }, "cổng hiện có; PSI > 0,25", "6 trụ cột theo SLO"],
], { y: 1.3, w: 7.2, colW: [1.75, 3.1, 2.35], rowH: 0.45, leftCols: [1, 2], head: K.orange });
formula(s, 8.05, 1.3, 4.7, 3.95, [
  "Phân biệt: AP = Σ (R_k − R_{k−1}) P_k;  lift = AP / ȳ;  ROC-AUC",
  "Ngưỡng: F1, PPV, độ nhạy, NNE = 1 / PPV",
  "Hiệu chuẩn: BS = (1/N) Σ (pᵢ − yᵢ)²",
  "O/E = ȳ / p̄;  độ dốc β;  ECE 10 bin",
  "Lợi ích ròng: NB = TP/N − FP/N · p_t/(1 − p_t)",
  "Drift: PSI = Σ (b_k − a_k) ln(b_k / a_k)",
  "Mở rộng: S(n) = T(1)/T(n);  E(n) = S(n)/n",
  "MTTD = TB(t_phát hiện − t_xảy ra)",
  "MTTDiag = TB(t_chẩn đoán − t_phát hiện)",
  "Mọi CI 95%: bootstrap theo bệnh nhân"], "CHỈ SỐ ĐÁNH GIÁ", K.orange);
takeaway(s, "Mỗi giải pháp đề xuất đều có ít nhất một đối chứng đơn giản hơn hoặc đang dùng trong thực tế.", 6.45);
s.addNotes("Bảng bên trái liệt kê đối chứng cho từng câu hỏi thực nghiệm, từ hạ tầng tới hàng đợi review. Bên phải là các chỉ số: PR-AUC là chỉ số chính vì tỷ lệ dương thấp, kèm lift để so giữa các bài; hiệu chuẩn đo bằng Brier, O/E, độ dốc và ECE; lợi ích lâm sàng bằng decision curve; drift bằng PSI; khả năng mở rộng bằng speedup và hiệu suất. Mọi khoảng tin cậy dùng bootstrap theo bệnh nhân.");

chapter("6");
// ==================================================== 19. Hiệu năng
s = S("Hiệu năng xử lý và khả năng mở rộng", SECA);
who(s, "Đoàn Thái Hùng", "A");
table(s, ["Phép đo", "Cấu hình", "Kết quả"], [
  [{ text: "Đối chứng pandas", bold: true }, "nạp labevents, 1 máy 32 GB", { text: "hết bộ nhớ sau 245 s", color: K.red, bold: true }],
  [{ text: "Strong scaling", bold: true }, "EC2, 1 · 2 · 4 · 8 lõi", "678,7 → 193,4 s; 3,51×"],
  [{ text: "Weak scaling", bold: true }, "dữ liệu tăng cùng số lõi", "116,3 → 192,1 s; còn 61%"],
  [{ text: "Ablation", bold: true }, "tắt broadcast; tắt AQE", "253,4 s, +28%; 193,9 s, −2%"],
  [{ text: "Cụm EMR", bold: true }, "YARN, 1 → 2 node core", "445,2 → 269,3 s; 1,65×"],
  [{ text: "Bronze → Silver", bold: true }, "10 bảng, 8 lõi, một lần", "1.918 s; 282–347 nghìn dòng/s"],
  [{ text: "Phễu labevents", bold: true }, "lọc itemid, join cohort", "158,4 → 2,59 triệu dòng"],
], { y: 1.25, w: 6.6, colW: [1.65, 2.25, 2.7], rowH: 0.44, leftCols: [1, 2] });
hi(s, 0.55, 5.35, 6.6, 0.85, "Chỉ cần thay biến HG_SPARK_MASTER, cùng một mã nguồn chạy trên máy cá nhân với dữ liệu giả, EC2 local[8] và cụm EMR.");
const st = get("strong") || { 1: 678.7, 2: 391.3, 4: 250.2, 8: 193.4 };
const cores = Object.keys(st).sort((a, b) => a - b);
s.addChart(pres.charts.BAR, [{ name: "Giây", labels: cores.map((c) => `${c} lõi`), values: cores.map((c) => st[c]) }],
  { x: 7.45, y: 1.2, w: 3.05, h: 3.6, barDir: "col", chartColors: [K.indigo], ...chartBase("Một máy EC2 (giây)"), dataLabelFormatCode: "0", dataLabelFontSize: F.cap });
const em = get("emr") || { 2: 445.15, 4: 269.3 };
const ec = Object.keys(em).map(Number).sort((a, b) => a - b);
s.addChart(pres.charts.BAR, [{ name: "Giây", labels: ec.map((c) => `${c / ec[0]} node`), values: ec.map((c) => em[c]) }],
  { x: 10.95, y: 1.2, w: 1.8, h: 3.6, barDir: "col", chartColors: [K.teal], ...chartBase("EMR (giây)"), dataLabelFormatCode: "0", dataLabelFontSize: F.cap });
chip(s, 7.45, 5.35, 1.7, "3,51×", "8 lõi", K.indigo);
chip(s, 9.25, 5.35, 1.7, "1,65×", "2 node", K.teal);
chip(s, 11.05, 5.35, 1.7, "OOM", "pandas", K.red);
takeaway(s, "Hiệu suất weak scaling còn 61% do phần tuần tự và shuffle; mở rộng ngang chỉ cần cho pipeline, ứng dụng chạy trên một máy.", 6.35);
s.addNotes("Nhóm thiết kế năm phép đo. Đối chứng pandas cho thấy một máy 32 GB không nạp nổi labevents. Strong scaling giữ nguyên dữ liệu và tăng lõi: nhanh 3,51 lần với 8 lõi, phần tuần tự ước khoảng 18% theo định luật Amdahl. Weak scaling tăng dữ liệu cùng số lõi, hiệu suất còn 61% ở 8 lõi. Ablation cho thấy broadcast đóng góp 28%, còn AQE gần như không ảnh hưởng. Trên EMR, mỗi node một executor, cụm tự tắt sau khi đo.");

// ==================================================== 20. Chất lượng mô hình
s = S("Chất lượng phân tích: mô hình, hiệu chuẩn và tám lỗi ẩn");
who(s, "Tôn Thiện Khoẻ");
label(s, "KẾT QUẢ TRÊN TẬP TEST MỞ MỘT LẦN", 0.55, 1.3, 7.3, K.red);
table(s, ["Bài", "Mô hình", "PR-AUC [CI 95%]", "ROC-AUC", "F1", "Brier", "O/E"], [
  [{ text: "P1", bold: true }, "XGBoost", "0,344 [0,304; 0,388]", "0,856", "0,380", "0,038", "1,01"],
  [{ text: "P2", bold: true }, "LightGBM", "0,415 [0,385; 0,444]", "0,681", "0,457", "0,171", "1,02"],
  [{ text: "P3", bold: true }, "XGBoost", "0,353 [0,320; 0,387]", "0,802", "0,385", "0,078", "1,00"],
], { x: 0.55, y: 1.62, w: 7.3, colW: [0.5, 1.1, 2.1, 0.9, 0.8, 0.9, 1.0], rowH: 0.42, leftCols: [1], head: K.red });
chip(s, 0.55, 3.45, 3.55, "7,0×", "PR-AUC P1 so với tỷ lệ nền", K.teal);
chip(s, 4.3, 3.45, 3.55, "+0,0079", "XGBoost − LightGBM, CI không chứa 0", K.orange);
label(s, "5 / 8 LỖI ẨN ĐÃ XẢY RA THẬT, AUC KHÔNG THẤY LỖI NÀO", 0.55, 4.35, 7.3, K.red);
table(s, ["Lớp", "Bằng chứng"], [
  ["L1, L2", "31,2% troponin đọc thành thiếu; cổng lineage chặn Gold sai 29/11"],
  ["L3, L4", "hai mô hình cách 0,002 trên validation; trọng số lớp làm Brier ×2–4"],
  ["L7, L8", "tử vong 3,79% → 8,01%; hai luật review không bắt ca khó"],
], { x: 0.55, y: 4.67, w: 7.3, colW: [1.0, 6.3], rowH: 0.4, leftCols: [1], head: K.red });
s.addImage({ path: path.join(__dirname, "..", "figures", "p1", "reliability.png"), x: 8.4, y: 1.25, w: 3.9, h: 3.72, objectName: id("img") });
chip(s, 8.15, 5.1, 4.6, "1,00–1,02", "O/E trên test ở cả ba bài, không cần trọng số lớp", K.green);
takeaway(s, "Hiệu chuẩn tốt ngay khi không dùng trọng số lớp; lựa chọn mô hình dựa trên kiểm định, không dựa trên một con số.", 6.45);
s.addNotes("Bảng trên cùng là kết quả cuối trên tập test chỉ mở một lần, đủ bốn nhóm chỉ số đề yêu cầu. P1 đạt PR-AUC gấp 7 lần tỷ lệ nền. Đường cong hiệu chuẩn P1 bám sát đường chéo. Bảng dưới trả lời câu hỏi trung tâm: năm trong tám lỗi ẩn đã thật sự xảy ra trong dự án và đều bị lớp kiểm chứng tương ứng bắt, không phải bởi AUC.");

// ==================================================== 21. Giải thích, nhóm con
s = S("Chất lượng phân tích: giải thích, nhóm con và thiếu dữ liệu");
who(s, "Tôn Thiện Khoẻ, Bùi Anh Chiến");
label(s, "KIỂM CHỨNG GIẢI THÍCH SHAP", 0.55, 1.3, 6.1, K.red);
table(s, ["Phép kiểm", "P1", "P2", "P3"], [
  [{ text: "Tính cộng, sai số", bold: true }, "< 10⁻⁵", "< 10⁻⁵", "< 10⁻⁵"],
  [{ text: "Ổn định giữa 5 fold", bold: true }, "0,97", "0,94", "0,98"],
  [{ text: "Che top-5 / che ngẫu nhiên", bold: true }, "6,1×", "11,6×", "7,1×"],
  [{ text: "Đúng chiều y văn", bold: true }, "35/41", "40/53", "43/53"],
], { x: 0.55, y: 1.62, w: 6.1, colW: [2.8, 1.1, 1.1, 1.1], rowH: 0.4, align: "center", head: K.red });
T(s, [{ text: "12 cột ngược chiều: ", options: { bold: true } }, { text: "7 do các cột cùng xét nghiệm chia điểm, 3 là tín hiệu xu hướng, creatinine cần bác sĩ xác nhận. Ép đơn điệu làm PR-AUC giảm có ý nghĩa ở P1, P3." }],
  { x: 0.55, y: 3.75, w: 6.1, h: 1.0, fontSize: F.body });
chip(s, 0.55, 4.85, 6.1, "6–12×", "che 5 yếu tố SHAP lớn nhất làm dự đoán đổi nhiều hơn che ngẫu nhiên", K.red);
label(s, "13 TRỤC NHÓM, HIỆU CHỈNH HOLM", 6.95, 1.3, 5.8, K.red);
table(s, ["Bài", "Cờ thô", "Sau Holm", "Chênh lệch còn lại"], [
  [{ text: "P1", bold: true }, "4", "1", "chủng tộc UNKNOWN, O/E 1,48"],
  [{ text: "P2", bold: true }, "23", "5", "tuổi, nơi xuất viện"],
  [{ text: "P3", bold: true }, "15", "0", "không có"],
], { x: 6.95, y: 1.62, w: 5.8, colW: [0.6, 0.9, 1.05, 3.25], rowH: 0.4, leftCols: [3], align: "center", head: K.red });
label(s, "THIẾU DỮ LIỆU, P1 CHE 100%", 6.95, 3.4, 5.8, K.red);
table(s, ["Kịch bản", "PR-AUC", "O/E"], [
  ["Che giá trị xấu, MNAR", "0,344 → 0,274", { text: "1,78", bold: true, color: K.red }],
  ["Che top-5 SHAP", "0,344 → 0,289", { text: "1,75", bold: true, color: K.red }],
  ["Che ngẫu nhiên, MCAR", "0,344 → 0,180", { text: "1,91", bold: true, color: K.red }],
], { x: 6.95, y: 3.72, w: 5.8, colW: [2.6, 2.0, 1.2], rowH: 0.38, head: K.red });
chip(s, 6.95, 5.4, 5.8, "luôn gắn cờ", "ca thiếu xét nghiệm then chốt (MISSING_KEY_LAB)", K.orange);
takeaway(s, "Sau hiệu chỉnh đa so sánh, 42 cờ nhóm con còn 6 và đều có nguyên nhân; thiếu xét nghiệm xấu làm mô hình đánh giá thấp nguy cơ.", 6.45);
s.addNotes("SHAP qua đủ bốn phép kiểm trên cả ba bài. Mười hai cột ngược chiều được phân tích bằng ba giả thuyết; ép đơn điệu làm giảm PR-AUC ở P1 và P3, nên chiều ngược mang thông tin thật. Về nhóm con, hiệu chỉnh Holm giảm 42 cờ thô còn 6, mỗi cờ còn lại đều có giải thích như rủi ro cạnh tranh ở P2. Khi giá trị xét nghiệm xấu bị thiếu, O/E lên 1,78, nên ca thiếu xét nghiệm then chốt luôn được gắn cờ.");

// ==================================================== 22. Drift, review
s = S("Chất lượng phân tích: drift và xem xét thủ công");
who(s, "Bùi Anh Chiến, Đặng Thái Hà");
label(s, "DRIFT THEO 5 GIAI ĐOẠN", 0.55, 1.3, 6.1, K.red);
s.addChart(pres.charts.LINE, [{ name: "Tử vong P1 (%)", labels: ["08–10", "11–13", "14–16", "17–19", "20–22"], values: [3.79, 4.86, 5.49, 6.45, 8.01] }],
  { x: 0.55, y: 1.6, w: 3.0, h: 2.7, chartColors: [K.red], lineSize: 3, lineDataSymbolSize: 7, ...chartBase("Tử vong P1 (%)"), dataLabelFormatCode: "0.0", dataLabelPosition: "t", valAxisMinVal: 0, valAxisMaxVal: 10 });
const ml2 = (P1.maint_last || []);
const oe2 = (k, d) => { const m = ml2.find((x) => x.strategy === k); return m ? Number(m.oe_ratio.toFixed(2)) : d; };
s.addChart(pres.charts.BAR, [{ name: "O/E", labels: ["Giữ nguyên", "Hiệu chỉnh", "Học lại"], values: [oe2("static", 1.26), oe2("recalibrate", 1.16), oe2("retrain", 1.20)] }],
  { x: 3.85, y: 1.6, w: 2.8, h: 2.7, barDir: "col", chartColors: [K.grey, K.teal, K.indigo], ...chartBase("O/E lô 2020–22"), dataLabelFormatCode: "0.00", valAxisMinVal: 0.8, valAxisMaxVal: 1.4 });
chip(s, 0.55, 4.45, 6.1, "0,99", "AUC bộ phân loại miền 2008–10 so với 2020–22", K.red);
chip(s, 0.55, 5.27, 6.1, "0,833", "ROC-AUC P1 ở lô cuối: drift mạnh nhưng thứ hạng còn giữ", K.teal);
label(s, "HÀNG ĐỢI THEO NĂNG LỰC NGƯỜI DUYỆT", 6.95, 1.3, 5.8, K.red);
const cap2 = P1.capacity || {};
const ks2 = ["0.01", "0.02", "0.05", "0.1", "0.15", "0.2", "0.3"].filter((k) => cap2[k]);
if (ks2.length) s.addChart(pres.charts.LINE, [
  { name: "Mô hình", labels: ks2.map((k) => Math.round(+k * 100) + "%"), values: ks2.map((k) => +(100 * cap2[k][0]).toFixed(1)) },
  { name: "Ngẫu nhiên", labels: ks2.map((k) => Math.round(+k * 100) + "%"), values: ks2.map((k) => +(100 * +k).toFixed(1)) },
], { x: 6.95, y: 1.6, w: 5.8, h: 2.7, chartColors: [K.teal, K.grey], lineSize: 3, lineDataSymbolSize: 7, ...chartBase("% ca tử vong P1 bắt được theo % ca được xem"), showLegend: true, legendPos: "b", legendFontSize: F.cap, legendFontFace: FONT, dataLabelFormatCode: "0", dataLabelPosition: "t", valAxisMinVal: 0, valAxisMaxVal: 100 });
chip(s, 6.95, 4.45, 2.8, "54,9%", "ca tử vong khi xem 10% số ca", K.teal);
chip(s, 9.95, 4.45, 2.8, "90 · 90%", "độ phủ conformal hai lớp", K.indigo);
T(s, [{ text: "Đo từng lý do riêng lẻ: ", options: { bold: true } }, { text: "NEAR_THRESHOLD và CONFORMAL_AMBIGUOUS bắt đúng ca khó ở cả ba bài; OUT_OF_DISTRIBUTION thì không." }],
  { x: 6.95, y: 5.27, w: 5.8, h: 0.85, fontSize: F.body });
takeaway(s, "Hiệu chỉnh intercept là biện pháp bảo trì rẻ nhất; hàng đợi phải cắt theo năng lực xem, không theo ngưỡng F1.", 6.45);
s.addNotes("Tỷ lệ tử vong P1 tăng gấp đôi trong 12 năm. Bộ phân loại miền phân biệt lô đầu và lô cuối với AUC 0,99, nhưng ROC-AUC của P1 ở lô cuối vẫn 0,83, chỉ hiệu chuẩn lệch; hiệu chỉnh intercept đưa O/E từ 1,26 về 1,16. Bên phải, khi người duyệt chỉ xem 10% số ca có nguy cơ cao nhất, họ gặp gần 55% số ca tử vong. Dự đoán conformal đạt đúng độ phủ 90% cho cả lớp tử vong hiếm. Đánh giá từng lý do gắn cờ cho thấy chỉ hai lý do thật sự bắt ca mô hình kém.");

// ==================================================== 23. Giám sát dữ liệu (MTTD, MTTDiag)
s = S("Giám sát dữ liệu: phát hiện và chẩn đoán sự cố");
who(s, "Đinh Văn Quốc Chưởng");
label(s, "MỖI LÔ GOLD ĐI QUA NĂM BƯỚC", 0.55, 1.3, 6.1, K.red);
[["Hồ sơ lô", "một lượt quét"], ["6 trụ cột", "Data SLO"], ["Chẩn đoán", "18 nguyên nhân"], ["Tác động", "bài, cột, ca"], ["Khắc phục", "việc cụ thể"]].forEach(([t, sub], i) => {
  const x = 0.55 + i * 1.24;
  box(s, x, 1.65, 1.08, 0.85, t, sub, i < 2 ? K.indigo : K.red);
  if (i < 4) arr(s, x + 1.08, 2.07, x + 1.24, 2.07, K.muted);
});
label(s, "170 SỰ CỐ GÀI VÀO GOLD GIẢ · 17 KỊCH BẢN · 510 LÔ SẠCH", 0.55, 2.75, 6.1, K.red);
table(s, ["Phương pháp", "Phát hiện", "Báo giả"], [
  ["B0: cổng chất lượng hiện có", "35,3%", "0%"],
  ["B1: B0 + PSI > 0,25 mỗi lô", "58,8%", "0%"],
  ["Đề xuất, không cửa sổ trượt", "92,4%", "0%"],
  [{ text: "Đề xuất đầy đủ", bold: true }, { text: "99,4%", bold: true, color: K.teal }, "0,2%"],
], { x: 0.55, y: 3.08, w: 6.1, colW: [3.6, 1.25, 1.25], rowH: 0.4, head: K.red, highlight: [3] });
T(s, [{ text: "MTTD trung bình 12,7 phút, trung vị gần 0: ", options: { bold: true } }, { text: "lô trễ bắt sau 35 phút (SLO 30 + chu kỳ 5); tuổi +4 năm chỉ cửa sổ 3 lô bắt được, sau 133 phút." }],
  { x: 0.55, y: 5.2, w: 6.1, h: 0.85, fontSize: F.body });
s.addChart(pres.charts.BAR, [{ name: "%", labels: ["B0", "B1", "Không cửa sổ", "Đầy đủ"], values: [35.3, 58.8, 92.4, 99.4] }],
  { x: 6.95, y: 1.25, w: 5.8, h: 2.75, barDir: "col", chartColors: [K.grey], ...chartBase("% sự cố được phát hiện"), dataLabelFormatCode: "0.0", valAxisMinVal: 0, valAxisMaxVal: 100 });
chip(s, 6.95, 4.15, 2.8, "0,07 s", "MTTD khi bắt ngay lúc lô đến (14/17 kịch bản)", K.indigo);
chip(s, 9.95, 4.15, 2.8, "0,10 s", "MTTDiag trung bình, p95 0,46 s", K.red);
chip(s, 6.95, 5.0, 2.8, "99,4%", "đúng nguyên nhân ở vị trí đầu", K.teal);
chip(s, 9.95, 5.0, 2.8, "56,9%", "ca mất dự đoán ước tính; thật 55,0%", K.orange);
takeaway(s, "Cổng sẵn có chỉ bắt 35% sự cố; giám sát theo SLO bắt 99%, phần lớn ngay khi lô đến, kèm nguyên nhân, tác động và việc cần làm.", 6.3);
s.addNotes("Module observability giám sát từng lô Gold. Mỗi lô được tóm thành một hồ sơ cộng dồn được, không chứa dòng bệnh nhân, rồi kiểm tra theo Data SLO của sáu trụ cột: độ tươi mới, khối lượng, lược đồ, phân phối, nguồn gốc và sức khoẻ pipeline. Khi có vi phạm, bộ chẩn đoán xếp hạng 18 nguyên nhân, định vị tầng lỗi, ước tính bài toán và số ca bị ảnh hưởng và đưa ra việc cần làm. Vì MIMIC-IV là ảnh chụp tĩnh, nhóm mô phỏng luồng lô mỗi giờ trên Gold giả và gài 17 loại sự cố, mỗi loại 10 lần. Cổng chất lượng hiện có chỉ bắt 35%, thêm PSI quy ước được 59%, hệ đề xuất bắt 99,4% với 0,2% lô sạch bị báo nhầm. MTTD trung bình là 12,7 phút nhưng trung vị gần bằng 0: 14 trên 17 kịch bản bị bắt ngay khi lô đến, còn trung bình bị kéo lên bởi ba kịch bản chậm là lô trễ, tỷ lệ kết cục tăng và tuổi tăng. Với lô trễ, MTTD do SLO quyết định. Hạn chế: sự cố do chính nhóm thiết kế nên độ đúng chẩn đoán là cận trên.");

// ==================================================== 24. SOTA
s = S("So sánh với các phương pháp và giải pháp hiện có");
who(s, "Đặng Thái Hà");
label(s, "CÙNG DỮ LIỆU, CÙNG TẬP CON BỆNH NHÂN (DEV, NGOÀI FOLD)", 0.55, 1.3, 6.6, K.red);
s.addChart(pres.charts.BAR, [
  { name: "Thang điểm", labels: ["P1 GWTG-HF đầy đủ", "P1 GWTG-HF rút gọn", "P2 HOSPITAL", "P2 LACE"], values: [0.189, 0.071, 0.365, 0.320] },
  { name: "HeartGuard AI", labels: ["P1 GWTG-HF đầy đủ", "P1 GWTG-HF rút gọn", "P2 HOSPITAL", "P2 LACE"], values: [0.365, 0.276, 0.431, 0.426] },
], { x: 0.55, y: 1.6, w: 6.6, h: 3.3, barDir: "col", barGrouping: "clustered", chartColors: [K.grey, K.teal], ...chartBase("PR-AUC"), showLegend: true, legendPos: "b", legendFontSize: F.cap, legendFontFace: FONT, dataLabelFormatCode: "0.00", valAxisMinVal: 0 });
table(s, ["Tập con", "ROC thang điểm", "ROC mô hình"], [
  ["P1, GWTG-HF rút gọn (92,3%)", "0,629", { text: "0,836", bold: true, color: K.teal }],
  ["P2, HOSPITAL 5/7 biến (88,5%)", "0,643", { text: "0,680", bold: true, color: K.teal }],
], { x: 0.55, y: 5.0, w: 6.6, colW: [3.6, 1.5, 1.5], rowH: 0.36, head: K.red });
label(s, "SO VỚI SỐ LIỆU CÔNG BỐ (THAM KHẢO)", 7.45, 1.3, 5.3, K.red);
table(s, ["Giải pháp", "ROC-AUC"], [
  ["GWTG-HF, dữ liệu gốc", "≈ 0,75"],
  [{ text: "HeartGuard P1, test", bold: true }, { text: "0,856", bold: true, color: K.teal }],
  ["HOSPITAL, LACE kiểm định ngoài", "0,60–0,72"],
  [{ text: "HeartGuard P2, test", bold: true }, { text: "0,681", bold: true, color: K.teal }],
  ["MIMIC-Extract", "PostgreSQL 1 máy"],
  [{ text: "HeartGuard pipeline", bold: true }, "Spark, S3, EMR"],
], { x: 7.45, y: 1.6, w: 5.3, colW: [3.4, 1.9], rowH: 0.32, leftCols: [0], align: "center", head: K.red });
block(s, 7.45, 4.7, 2.55, 1.6, "Ưu điểm", "Vượt thang điểm ở cả hai bài; O/E 1,00–1,02; mọi khẳng định có CI.", K.green, K.tealTint);
block(s, 10.2, 4.7, 2.55, 1.6, "Hạn chế", "P2 hơn ít; chưa kiểm định ngoài; scale-out mới hai điểm đo.", K.grey, K.greyTint);
takeaway(s, "Đề không yêu cầu vượt SOTA; nhóm có đối chứng phù hợp trên cùng dữ liệu và chỉ rõ ưu, nhược điểm.", 6.45);
s.addNotes("So sánh công bằng duy nhất là trên cùng dữ liệu và cùng tập con bệnh nhân với các thang điểm đang dùng. Mô hình vượt GWTG-HF ở P1 và HOSPITAL, LACE ở P2 cả về PR-AUC lẫn ROC-AUC. Bên phải là số liệu công bố chỉ để tham khảo vì khác quần thể: P1 vượt mức khoảng 0,75 của GWTG-HF trên dữ liệu gốc, còn P2 nằm trong khoảng thường gặp của bài toán tái nhập viện, cho thấy giới hạn nằm ở bản chất bài toán.");

// ==================================================== 25. Thảo luận
s = S("Thảo luận, hạn chế và khả năng ứng dụng thực tiễn");
who(s, "Đinh Văn Quốc Chưởng");
block(s, 0.55, 1.3, 4.0, 4.9, "Bài học rút ra", "Kiểm tra dữ liệu phải là cổng bắt buộc: lỗi giá trị bị chặn không chỉ số hiệu năng nào thấy.\n\nHiệu chuẩn quan trọng ngang phân biệt: xác suất 30% phải nghĩa là 30%.\n\nMô hình phức tạp phải chứng minh giá trị bằng kiểm định ghép cặp.\n\nAblation “không đổi” phải kiểm bằng physical plan.", K.indigo, K.tint);
block(s, 4.7, 1.3, 4.0, 4.9, "Hạn chế", "Một trung tâm (BIDMC), chưa kiểm định ngoài.\n\nP2 chỉ thấy tái nhập tại cùng bệnh viện; rủi ro cạnh tranh.\n\nSinh hiệu chỉ có ở ca ICU (77% thiếu).\n\nThang điểm lâm sàng là bản xấp xỉ.\n\nNgười duyệt là thành viên nhóm, chưa phải bác sĩ.", K.grey, K.greyTint);
block(s, 8.85, 1.3, 3.9, 4.9, "Ứng dụng thực tiễn", "Danh sách ưu tiên đầu ca cho P1: xem 10–20% số ca bắt 55–70% ca tử vong.\n\nGiám sát sau triển khai: PSI, nhập kết cục, khuyến nghị bảo trì.\n\nĐể dùng tại Việt Nam: ánh xạ mã xét nghiệm, kiểm định ngoài, hiệu chỉnh lại, xác thực theo vai trò.", K.teal, K.tealTint);
takeaway(s, "Drift dữ liệu mạnh chưa chắc làm hỏng mô hình: quyết định bảo trì dựa trên O/E và PR-AUC khi có nhãn.", 6.45);
s.addNotes("Bốn bài học chính của nhóm nằm bên trái. Ở giữa là các hạn chế được báo cáo trung thực. Bên phải là khả năng ứng dụng: hệ thống phù hợp nhất cho danh sách ưu tiên đầu ca của P1 và cho giám sát mô hình sau triển khai; để dùng ở bệnh viện Việt Nam cần ánh xạ dữ liệu, kiểm định ngoài và hiệu chỉnh lại.");

chapter("7");
// ==================================================== 26. Kết luận
s = S("Kết luận và hướng phát triển");
who(s, "Đinh Văn Quốc Chưởng");
const hl2 = [
  ["O1", "3,51×", "speedup 8 lõi; 1,65× với 2 node EMR; pandas hết bộ nhớ"],
  ["O2", "+0,0079", "XGBoost hơn LightGBM có ý nghĩa; vượt GWTG-HF, HOSPITAL, LACE"],
  ["O3", "0,856", "ROC-AUC P1 trên test mở một lần; O/E 1,00–1,02 ở cả ba bài"],
  ["O4", "0,94–0,98", "SHAP ổn định giữa các fold; che top-5 thay đổi dự đoán 6–12×"],
  ["O5", "1,26→1,16", "O/E lô 2020–22 sau hiệu chỉnh intercept, không cần học lại"],
  ["O6", "42 → 6", "cờ nhóm con sau hiệu chỉnh Holm, đều có nguyên nhân"],
  ["O7", "54,9%", "ca tử vong bắt được khi chỉ xem 10% số ca; conformal phủ 90%"],
  ["T4", "99,4%", "sự cố dữ liệu gài vào được phát hiện; MTTDiag 0,10 s"],
];
hl2.forEach(([k, big, b], i) => {
  const y = 1.3 + i * 0.59;
  rect(s, 0.55, y, 0.6, 0.53, K.indigo);
  T(s, k, { x: 0.55, y, w: 0.6, h: 0.53, fontSize: F.body, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
  rect(s, 1.15, y, 7.0, 0.53, K.greyTint);
  T(s, big, { x: 1.2, y, w: 1.55, h: 0.53, fontSize: F.stat, bold: true, color: K.indigo, align: "center", valign: "middle", margin: 0 });
  T(s, b, { x: 2.8, y, w: 5.3, h: 0.53, fontSize: F.body, valign: "middle", margin: 0 });
});
block(s, 8.45, 1.3, 4.3, 2.15, "Giá trị thực tiễn", "Quy trình hoàn chỉnh, tái lập được từ dữ liệu thô trên S3 tới thẻ dự đoán và hàng đợi review; chi phí thấp nhờ chạy theo lượt.", K.teal, K.tealTint);
block(s, 8.45, 3.6, 4.3, 2.3, "Hướng phát triển", "Cụm EMR lớn hơn; kiểm định ngoài (eICU, dữ liệu Việt Nam); đo MTTD trên sự cố thật; nhãn kết hợp cho P2; thử với bác sĩ thật; ghi chú lâm sàng.", K.indigo, K.tint);
takeaway(s, "Xin cảm ơn thầy cô đã lắng nghe  ·  github.com/chuongdinh277/BigData", 6.05);
T(s, "Research prototype – not for clinical use", { x: 0.55, y: 6.55, w: 12.2, h: 0.35, fontSize: F.body, italic: true, color: K.muted });
s.addNotes("Mỗi dòng là một kết quả định lượng cho một mục tiêu của đề. Đóng góp quan trọng nhất là coi độ tin cậy như thuộc tính của cả hệ thống, và năm trong tám lỗi ẩn đã thật sự xảy ra mà AUC không phát hiện. Hướng phát triển gồm mở rộng cụm, kiểm định ngoài và đánh giá với bác sĩ thật. Xin cảm ơn thầy cô, nhóm xin nhận câu hỏi.");

if ((pres._slides || []).length && pres._slides.length !== TOTAL) console.warn("Số slide khác", TOTAL, pres._slides.length);
// Canva không đọc nhãn trục kiểu nhiều cấp của pptxgenjs (hiện 1, 2, 3…): đổi về nhãn một cấp; bỏ luôn mục thư mục rỗng trong zip
(async () => {
  const JSZip = require("jszip");
  const src = await JSZip.loadAsync(await pres.write({ outputType: "nodebuffer" }));
  const out = new JSZip();
  for (const [name, f] of Object.entries(src.files)) {
    if (f.dir) continue;
    if (/^ppt\/charts\/chart\d+\.xml$/.test(name)) {
      const xml = (await f.async("string")).replace(/multiLvlStrRef>/g, "strRef>").replace(/multiLvlStrCache>/g, "strCache>").replace(/<\/?c:lvl>/g, "");
      out.file(name, xml, { createFolders: false });
    } else out.file(name, await f.async("nodebuffer"), { createFolders: false });
  }
  fs.writeFileSync(OUT, await out.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log("wrote", path.resolve(OUT));
})();
