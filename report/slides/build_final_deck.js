// Bộ slide hoàn chỉnh: nền là bản 20 slide ngày 14/12 (commit 4db1e48), ghép thêm kiến trúc, workload, mô hình, hiệu chuẩn, sản phẩm.
// Chạy: node build_final_deck.js [out.pptx]  (cần pptxgenjs; ảnh từ make_final_assets.py)
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const OUT = process.argv[2] || path.join(__dirname, "..", "HeartGuard_AI_HoanThien_Nhom11.pptx");
const A = (n) => path.join(__dirname, "assets", "final", n + ".png");
const WH = (n) => { const b = fs.readFileSync(A(n)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

// K.red là màu nhấn tím của khung; REQC là màu riêng của từng phần nội dung.
const ACC = "2E2B9F";
const K = { get red() { return ACC; }, bad: "B3261E", ink: "2E2B9F", text: "1F2233", navy: "1B1A5E", teal: "1F6F6A", tealT: "E5F1EF", redT: "ECEBF7", grey: "5B6478", line: "C9CBD6", tint: "EEF0F3", white: "FFFFFF", soft: "C3C6D4" };
const REQC = { 0: "2E2B9F", 1: "1F6F6A", 2: "C9781A", 3: "C9781A", 4: "2E2B9F", 5: "B3261E", 6: "B3261E", 7: "2E7D32" };
const REQT = { 0: "ECEBF7", 1: "E5F1EF", 2: "FBF1E4", 3: "FBF1E4", 4: "ECEBF7", 5: "FBECEB", 6: "FBECEB", 7: "E8F3E9" };
let GOAL = 0;
const FONT = "Calibri", W = 13.333, X0 = 0.55, CW = 12.2;
const P = { C: "Đinh Văn Quốc Chưởng", H: "Đoàn Thái Hùng", K: "Tôn Thiện Khoẻ", A: "Đặng Thái Hà", B: "Bùi Anh Chiến" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.title = "HeartGuard AI";
pres.author = "Nhóm 11";
pres.defineSlideMaster({
  title: "CONTENT", background: { color: K.white },
  objects: [
    { rect: { x: 0, y: 0, w: W, h: 0.78, fill: { color: "2E2B9F" } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.45, y: 0.06, w: 12.4, h: 0.66, fontSize: 25, color: K.white, fontFace: FONT, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { rect: { x: 0, y: 7.22, w: 4.4, h: 0.28, fill: { color: K.navy } } },
    { rect: { x: 4.4, y: 7.22, w: W - 4.4, h: 0.28, fill: { color: "2E2B9F" } } },
    { text: { text: "Nhóm 11 · HeartGuard AI", options: { x: 0.3, y: 7.22, w: 4.0, h: 0.28, fontSize: 11, color: K.white, fontFace: FONT, align: "center", valign: "middle", margin: 0 } } },
    { text: { text: "Tháng 12, 2026", options: { x: 8.6, y: 7.22, w: 2.4, h: 0.28, fontSize: 11, color: K.white, fontFace: FONT, align: "center", valign: "middle", margin: 0 } } },
  ],
});
pres.defineSlideMaster({ title: "PLAIN", background: { color: K.white }, objects: [] });

let n = 0;
const id = (p) => `${p}-${++n}`;
const T = (s, t, x, y, w, h, o = {}) => s.addText(t, { isTextBox: true, x, y, w, h, fontFace: FONT, fontSize: 15, color: K.text, valign: "top", margin: 0, objectName: id("text"), ...o });
const R = (s, x, y, w, h, fill, line, o = {}) => s.addShape(o.round ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE, { x, y, w, h, ...(o.round ? { rectRadius: 0.05 } : {}), fill: { color: fill }, line: line ? { color: line, width: o.lw || 1, dashType: o.dash ? "dash" : "solid" } : { type: "none" }, objectName: id("shape") });
// Mũi tên ghép từ thanh và tam giác: Canva làm lệch đường kẻ mảnh và bỏ đầu mũi tên khi nhập pptx.
const L = (s, x1, y1, x2, y2, color = K.grey, o = {}) => {
  const hor = Math.abs(y2 - y1) < 1e-6, th = (o.w || 1.75) / 72, hl = 0.1, hw = 0.12, arrow = o.arrow !== false;
  const a = Math.min(hor ? x1 : y1, hor ? x2 : y2), z = Math.max(hor ? x1 : y1, hor ? x2 : y2), fwd = hor ? x2 > x1 : y2 > y1;
  const s0 = arrow && (o.both || !fwd) ? a + hl * 0.8 : a, s1 = arrow && (o.both || fwd) ? z - hl * 0.8 : z;
  if (hor) R(s, s0, y1 - th / 2, s1 - s0, th, color); else R(s, x1 - th / 2, s0, th, s1 - s0, color);
  if (!arrow) return;
  const tri = (tip, dir) => { // dir: +1 về phía z, -1 về phía a
    const c = tip - dir * hl / 2, cx = hor ? c : x1, cy = hor ? y1 : c;
    s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: cx - hw / 2, y: cy - hl / 2, w: hw, h: hl, rotate: hor ? (dir > 0 ? 90 : 270) : (dir > 0 ? 180 : 0), fill: { color }, line: { type: "none" }, objectName: id("arrow") });
  };
  if (o.both || fwd) tri(z, 1);
  if (o.both || !fwd) tri(a, -1);
};
const H = (s, t, x, y, w, color) => T(s, t.toUpperCase(), x, y, w, 0.32, { fontSize: Math.max(12, Math.min(15, Math.floor(w * 72 / (t.length * 0.6)))), bold: true, color: color || ACC, valign: "middle" });
const CAP = (s, t, x, y, w, o = {}) => T(s, t, x, y, w, 0.28, { fontSize: 12, color: K.grey, valign: "middle", ...o });
const IMG = (s, name, x, y, w, alt) => { const [a, b] = WH(name); const h = w * b / a; s.addImage({ path: A(name), x, y, w, h, altText: alt, objectName: id("img") }); return h; };
const FX = (s, name, x, y, alt, k = 1.6) => { const [a, b] = WH(name = "f_" + name); s.addImage({ path: A(name), x, y: y - b / 600 * k / 2, w: a / 600 * k, h: b / 600 * k, altText: "Công thức: " + alt, objectName: id("formula") }); return a / 600 * k; };
const B = (t) => ({ text: t, options: { bold: true } });
const TB = (s, head, rows, x, y, colW, o = {}) => {
  const al = (j) => ((o.left || [0]).includes(j) ? "left" : "center");
  const cell = (c, j, extra) => { const q = typeof c === "object" ? c : { text: String(c) }; return { text: q.text, options: { color: K.text, align: al(j), valign: "middle", ...extra, ...(q.options || {}) } }; };
  const gl = { type: "solid", color: K.line, pt: 0.75 };
  const hd = head.map((h, j) => cell(h, j, { bold: true, color: K.white, fill: { color: ACC }, border: [gl, gl, gl, gl] }));
  const bd = rows.map((r, i) => r.map((c, j) => cell(c, j, { fill: { color: (o.hi || []).includes(i) ? REQT[GOAL] : K.white }, border: [gl, gl, gl, gl] })));
  s.addTable([hd, ...bd], { x, y, w: colW.reduce((a, b) => a + b, 0), colW, rowH: [Math.min(0.42, o.rowH || 0.4), ...rows.map(() => o.rowH || 0.4)], fontFace: FONT, fontSize: o.fs || 14, margin: [0.02, 0.08, 0.02, 0.08], objectName: id("table") });
};
// Thẻ số liệu kiểu bản 14/12: viền màu, số lớn, chú thích xám
const stat = (s, x, y, w, big, lab, color = K.ink, h = 1.45, fs = 34) => {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: K.white }, line: { color, width: 1.5 }, objectName: id("card") });
  T(s, big, x, y + 0.05, w, h * 0.53, { fontSize: fs, bold: true, color, align: "center", valign: "middle" });
  T(s, lab, x + 0.1, y + h * 0.55, w - 0.2, h * 0.42, { fontSize: 14, color: K.grey, align: "center", valign: "middle" });
};
const STAT = (s, big, lab, x, y, w, color, fs, h2 = 0.55) => stat(s, x, y, w, big, lab, color, 0.5 + h2 + 0.03, 24);
const BAR = (s, items, x, y, w, max, o = {}) => items.forEach(([lab, v, txt, c], i) => {
  const rh = o.rh || 0.44, yy = y + i * rh, lw = o.lw || 2.1, bw = Math.max(0.03, (w - lw - (o.vw || 0.85)) * v / max);
  T(s, lab, x, yy, lw - 0.12, rh, { fontSize: 14, valign: "middle", align: "right" });
  R(s, x + lw, yy + rh * 0.17, bw, rh * 0.66, c || K.soft);
  T(s, txt, x + lw + bw + 0.08, yy, 1.2, rh, { fontSize: 14, bold: true, valign: "middle", color: c && c !== K.soft ? c : K.text });
});
const MEAN = (s, t) => {
  R(s, X0, 6.4, CW, 0.44, REQT[GOAL]); R(s, X0, 6.4, 1.25, 0.44, ACC);
  T(s, "Ý nghĩa", X0, 6.4, 1.25, 0.44, { fontSize: 16, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, t, X0 + 1.4, 6.4, CW - 1.5, 0.44, { fontSize: 16, bold: true, valign: "middle" });
};
// Câu dẫn cuối trang: mỗi trang đặt câu hỏi mà trang kế tiếp trả lời. Phần tử thứ hai là người trình bày kế tiếp khi đổi người.
const LEAD = {
  2: ["Bắt đầu từ câu hỏi của bác sĩ: ca nào cần xem trước?"],
  3: ["Câu hỏi này được tách thành những bài toán cụ thể nào?"],
  4: ["Các bài toán này đã có những cách giải nào, và còn thiếu gì?"],
  5: ["Để lấp khoảng trống đó, hệ thống được thiết kế ra sao?"],
  6: ["Tầng đầu tiên là dữ liệu: khối lượng lớn đến mức nào?", P.H],
  7: ["Với 606,6 triệu dòng, Spark xử lý thế nào cho nhanh?"],
  8: ["Đã lọc tốt rồi, thêm lõi và thêm máy thì nhanh hơn bao nhiêu?"],
  9: ["Bảng đặc trưng đã sẵn sàng: nên dùng mô hình nào?", P.K],
  10: ["Ba ứng viên đã có: mô hình nào thực sự tốt hơn?"],
  11: ["Đã chọn được mô hình, nó có hơn thang điểm bác sĩ đang dùng không?"],
  12: ["Kết quả này có giữ được trên bệnh nhân chưa từng gặp không?"],
  13: ["Xếp hạng tốt, nhưng con số xác suất có đúng mức không?", P.A],
  14: ["Mức khớp này được đo và chọn bằng cách nào?"],
  15: ["Xác suất đã đúng mức: vì sao mô hình đưa ra con số đó?", P.K],
  16: ["Lời giải thích đúng hôm nay, còn khi dữ liệu thay đổi thì sao?", P.B],
  17: ["Dữ liệu đã đổi: mô hình có còn dùng được không?"],
  18: ["Mô hình ổn trên tổng thể, vậy có ổn với từng nhóm bệnh nhân?"],
  19: ["Còn những bệnh nhân bị thiếu xét nghiệm thì sao?"],
  20: ["Ca có cờ phải chuyển cho người: người duyệt xem ca nào trước?", P.A],
  21: ["Trong các ca đó, ca nào được coi là tin cậy thấp?"],
  22: ["Tất cả các bước trên hiện ra trước mắt bác sĩ như thế nào?", P.B],
  23: ["Một ca là vậy, còn cả khoa mỗi ngày thì sao?"],
  24: ["Nhìn lại cả hệ thống, dự án đã đạt được gì?", P.C],
};
const GOALS = ["Xử lý dữ liệu lớn", "Huấn luyện và so sánh", "Đánh giá và hiệu chuẩn", "Giải thích từng bệnh nhân", "Phát hiện thay đổi", "Nhất quán giữa các nhóm", "Xem xét thủ công"];
const S = (kick, title, who, notes, goal = 0) => {
  GOAL = 0;
  const s = pres.addSlide({ masterName: "CONTENT" });
  s.addText(title, { placeholder: "title" });
  T(s, String(pres._slides.length), 11.3, 7.22, 1.75, 0.28, { fontSize: 11, color: K.white, align: "right", valign: "middle" });
  if (goal) {
    R(s, X0, 0.93, 3.1, 0.34, REQC[goal]);
    T(s, GOALS[goal - 1], X0 + 0.12, 0.93, 2.9, 0.34, { fontSize: 14, bold: true, color: K.white, valign: "middle" });
  }
  T(s, [{ text: "Trình bày: ", options: { color: K.grey } }, { text: who, options: { bold: true, color: K.ink } }], 8.75, 0.9, 4.0, 0.3, { fontSize: 12, align: "right", valign: "middle" });
  const ld = LEAD[pres._slides.length];
  if (ld) T(s, "→ " + ld[0], X0, 6.88, CW, 0.3, { fontSize: 15, italic: true, bold: true, color: K.ink, align: "right", valign: "middle" });
  s.addNotes(notes + (ld ? "\n\nDẫn sang trang sau: " + ld[0] + (ld[1] ? " Mời " + ld[1] + " trình bày tiếp." : "") : ""));
  return s;
};
let s;

// 1 ----------------------------------------------------------------
s = pres.addSlide({ masterName: "PLAIN" });
R(s, 0, 0, W, 2.55, K.ink);
T(s, "HeartGuard AI", 0.8, 0.45, 11.7, 0.8, { fontSize: 40, bold: true, color: K.white, align: "center", valign: "middle" });
T(s, "Dự đoán nguy cơ đáng tin cậy cho bệnh nhân suy tim\ntrên MIMIC-IV với pipeline Spark phân tán", 0.8, 1.3, 11.7, 0.9, { fontSize: 22, color: K.white, align: "center", valign: "middle" });
{
  const h = (t, x, y) => T(s, t, x, y, 5, 0.45, { fontSize: 20, bold: true, color: K.ink });
  const li = (a, x, y, w, hh) => T(s, a.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < a.length - 1 } })), x, y, w, hh, { fontSize: 18 });
  h("Nhóm 11", 1.2, 3.0); li(["Đinh Văn Quốc Chưởng (trưởng nhóm)", "Đoàn Thái Hùng", "Tôn Thiện Khoẻ", "Đặng Thái Hà", "Bùi Anh Chiến"], 1.2, 3.5, 5.4, 2.3);
  h("Học phần", 7.2, 3.0); li(["Kỹ thuật và công nghệ dữ liệu lớn, INT3229", "Đề tài 4: Trustworthy Heart Failure Risk Intelligence"], 7.2, 3.5, 5.6, 1.2);
  h("Dữ liệu và nền tảng", 7.2, 4.8); li(["MIMIC-IV v3.1, Apache Spark trên AWS"], 7.2, 5.3, 5.6, 0.5);
}
T(s, "Tháng 12, 2026", X0, 6.55, CW, 0.4, { fontSize: 16, color: K.grey, align: "center" });
s.addNotes("Kính chào thầy cô. Nhóm 11 trình bày HeartGuard AI, hệ thống dự đoán nguy cơ đáng tin cậy cho bệnh nhân suy tim trên dữ liệu MIMIC-IV.");

// 2 ----------------------------------------------------------------
s = S("", "Bố cục bài thuyết trình", P.C,
  "Bài trình bày có sáu phần: bài toán và các phương pháp hiện có; kiến trúc và xử lý dữ liệu lớn; huấn luyện và so sánh mô hình; đánh giá và hiệu chuẩn; độ tin cậy; cuối cùng là hệ thống demo và kết luận.");
[["Bài toán", "Câu hỏi lâm sàng và các phương pháp hiện có", "3–5"], ["Kiến trúc và dữ liệu lớn", "Kiến trúc hệ thống, pipeline Spark, khả năng mở rộng", "6–9"], ["Các mô hình", "Huấn luyện, so sánh và chọn mô hình", "10–12"], ["Đánh giá và hiệu chuẩn", "Kết quả trên tập test, xác suất đúng mức", "13–15"], ["Độ tin cậy", "Giải thích, phát hiện thay đổi, nhất quán, duyệt ca", "16–22"], ["Hệ thống demo", "Ứng dụng web cho bác sĩ và người duyệt", "23–24"]].forEach(([t, d, pg], i) => {
  const y = 1.45 + i * 0.9;
  R(s, 1.2, y, 10.9, 0.76, K.tint); R(s, 1.2, y, 0.95, 0.76, K.ink);
  T(s, String(i + 1), 1.2, y, 0.95, 0.76, { fontSize: 26, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, t, 2.45, y, 3.6, 0.76, { fontSize: 21, bold: true, valign: "middle" });
  T(s, d, 6.05, y, 4.85, 0.76, { fontSize: 15, color: K.grey, valign: "middle" });
  T(s, "tr. " + pg, 10.95, y, 0.98, 0.76, { fontSize: 14, color: K.grey, align: "right", valign: "middle" });
});

// 3 ----------------------------------------------------------------
s = S("", "Bài toán: ca nào cần ưu tiên, và tin được đến đâu?", P.C,
  "Suy tim ảnh hưởng hơn 60 triệu người. Bác sĩ phải quyết định ca nào cần theo dõi sát hơn khi thông tin còn chưa đủ. Bài toán của nhóm em: từ dữ liệu bệnh án có trước thời điểm quyết định, dự đoán xác suất biến cố cho từng bệnh nhân suy tim, kèm lý do và mức tin cậy, và chuyển ca không chắc cho người xem. Ba điểm khó là quy mô dữ liệu, rò rỉ thông tin tương lai, và xác suất sai lệch dù AUC cao.");
R(s, X0, 1.42, CW, 0.95, K.ink, null, { round: true });
T(s, [{ text: "Câu hỏi lâm sàng: ", options: { bold: true } }, { text: "với một bệnh nhân suy tim đang nằm viện hoặc sắp ra viện, nguy cơ xảy ra biến cố là bao nhiêu, vì sao, và có cần người xem lại không?" }], X0 + 0.25, 1.42, CW - 0.5, 0.95, { fontSize: 18, color: K.white, valign: "middle" });
[["Đầu vào", ["Nhân khẩu, tiền sử nhập viện", "Xét nghiệm, sinh hiệu, mã bệnh", "114–146 đặc trưng mỗi lượt", "Chỉ dữ liệu có trước mốc dự đoán"], K.grey], ["Hệ thống", ["Phân loại nhị phân cho ba biến cố", "Tối đa PR-AUC vì lớp dương hiếm", "Ràng buộc: O/E gần bằng 1", "Chia dữ liệu theo bệnh nhân"], K.ink], ["Đầu ra", ["Xác suất đã hiệu chuẩn", "Mức nguy cơ", "5 yếu tố giải thích", "Cờ chuyển người xem lại"], K.teal]].forEach(([h, it, c], i) => {
  const x = X0 + i * 4.2;
  R(s, x, 2.6, 3.8, 2.05, K.white, c, { lw: 1.5 }); R(s, x, 2.6, 3.8, 0.42, c);
  T(s, h, x, 2.6, 3.8, 0.42, { fontSize: 17, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, it.map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < it.length - 1, paraSpaceAfter: 3 } })), x + 0.15, 3.08, 3.55, 1.52, { fontSize: 16, valign: "middle" });
  if (i < 2) L(s, x + 3.84, 3.6, x + 4.16, 3.6, K.ink, { w: 2.5 });
});
H(s, "Vì sao khó", X0, 4.82, 4);
[["Quy mô", "606,6 triệu dòng; pandas hết bộ nhớ trên máy 32 GB", K.ink], ["Rò rỉ", "Dễ dùng nhầm kết quả chưa có ở mốc dự đoán", "A35D0E"], ["Tin cậy", "AUC cao vẫn có thể cho xác suất sai lệch", K.bad]].forEach(([h, d, c], i) => {
  const x = X0 + i * 4.2;
  R(s, x, 5.2, 1.05, 0.95, c); T(s, h, x, 5.2, 1.05, 0.95, { fontSize: 16, bold: true, color: K.white, align: "center", valign: "middle" });
  R(s, x + 1.05, 5.2, 2.75, 0.95, K.tint); T(s, d, x + 1.17, 5.2, 2.55, 0.95, { fontSize: 15, valign: "middle" });
});
MEAN(s, "Không chỉ cần một con số dự đoán, mà cần một con số có lý do và biết khi nào không nên tin.");

// 4 ----------------------------------------------------------------
s = S("", "Ba bài toán dự đoán trên một cohort suy tim", P.C,
  "Mỗi lượt nhập viện có hai thời điểm bác sĩ phải quyết định: giờ thứ 24 và lúc ra viện. Từ đó nhóm em tách thành ba bài toán. P1: tử vong trong viện, dự đoán ở giờ 24. P2: tái nhập viện trong 30 ngày. P3: tử vong trong 90 ngày, đều dự đoán lúc ra viện. Đặc trưng chỉ gồm các sự kiện đã lưu vào hệ thống trước mốc dự đoán. Mục tiêu là tối đa PR-AUC với ràng buộc xác suất phải hiệu chuẩn, tức O/E gần 1.");
{
  const tx = [3.5, 5.1, 6.9, 8.2, 9.6], names = ["Nhập viện", "Giờ 24", "Ra viện", "+30 ngày", "+90 ngày"];
  tx.forEach((x, i) => { T(s, names[i], x - 0.7, 1.42, 1.4, 0.3, { fontSize: 14, bold: true, align: "center", valign: "middle" }); R(s, x - 0.007, 1.75, 0.014, 1.85, K.line); });
  T(s, "Số lượt", 10.1, 1.42, 1.25, 0.3, { fontSize: 14, bold: true, align: "right", valign: "middle" });
  T(s, "Tỷ lệ dương", 11.4, 1.42, 1.33, 0.3, { fontSize: 14, bold: true, align: "right", valign: "middle" });
  [["P1", "Tử vong trong viện", 1, 2, "73.768", "4,86%"], ["P2", "Tái nhập viện 30 ngày", 2, 3, "72.666", "24,49%"], ["P3", "Tử vong 90 ngày", 2, 4, "75.285", "10,06%"]].forEach(([k, t, a, b, c, r], i) => {
    const y = 1.85 + i * 0.58;
    T(s, [{ text: k + "  ", options: { bold: true, color: K.red } }, { text: t, options: { bold: true } }], X0, y, 2.85, 0.44, { fontSize: 16, valign: "middle" });
    R(s, tx[0], y + 0.13, tx[a] - tx[0], 0.18, K.soft);
    R(s, tx[a], y + 0.13, tx[b] - tx[a], 0.18, K.red);
    s.addShape(pres.shapes.OVAL, { x: tx[a] - 0.13, y: y + 0.09, w: 0.26, h: 0.26, fill: { color: K.white }, line: { color: K.red, width: 2.5 }, objectName: id("mark") });
    T(s, c, 10.1, y, 1.25, 0.44, { fontSize: 16, align: "right", valign: "middle" });
    T(s, r, 11.4, y, 1.33, 0.44, { fontSize: 20, bold: true, color: K.red, align: "right", valign: "middle" });
  });
  CAP(s, "Xám: dữ liệu được phép dùng · Vòng tròn: mốc dự đoán · Tím: khoảng xảy ra kết cục", 3.5, 3.65, 7);
}
stat(s, X0, 4.2, 2.55, "80.746", "lượt nhập viện của 31.423 bệnh nhân suy tim", K.ink);
stat(s, 3.3, 4.2, 2.55, "70/15/15", "chia theo bệnh nhân, khoá bằng SHA256", K.teal);
stat(s, 6.05, 4.2, 2.55, "0,049", "PR-AUC của đoán ngẫu nhiên ở P1", K.bad);
FX(s, "window", 9.0, 4.45, "đặc trưng chỉ gồm sự kiện đã lưu trước mốc dự đoán", 1.45);
CAP(s, "Chỉ dùng kết quả đã lưu trước mốc dự đoán", 9.0, 4.64, 3.75, { fontSize: 13 });
FX(s, "objective", 9.0, 5.3, "tối đa AP với ràng buộc O/E gần 1", 1.45);
CAP(s, "Xếp hạng tốt nhất, xác suất vẫn khớp thực tế", 9.0, 5.54, 3.75, { fontSize: 13 });
MEAN(s, "Ở mỗi mốc quyết định, bác sĩ biết ca nào cần ưu tiên và xác suất đó tin được đến đâu.");

// 5 ----------------------------------------------------------------
s = S("Giải pháp hiện nay trên thế giới", "Các phương pháp hiện có và khoảng trống", P.C,
  "Trên thế giới có năm nhóm giải pháp. Thang điểm lâm sàng đơn giản nhưng ROC-AUC chỉ 0,60 đến 0,75. Mô hình học máy trên bệnh án chủ yếu báo cáo AUC. MIMIC-Extract tiền xử lý trên một máy chủ. Khung AI đáng tin cậy mới là khuyến nghị. Giám sát drift dùng ngưỡng PSI cố định thì báo động giả khi lô nhỏ. Khoảng trống nhóm em hướng tới là nối các khâu này thành một quy trình có số đo ở từng khâu.");
TB(s, ["Nhóm giải pháp", "Tiêu biểu", "Đã làm được", "Còn thiếu", "HeartGuard AI bổ sung"], [
  [B("Thang điểm lâm sàng"), "GWTG-HF (2010), LACE (2010), HOSPITAL (2013)", "Vài biến, dễ tính tại giường", "ROC-AUC chỉ 0,60–0,75", B("114–146 đặc trưng, so trên cùng bệnh nhân")],
  [B("Học máy trên bệnh án"), "Tổng quan của Christodoulou (2019)", "Cây tăng cường nhỉnh hơn hồi quy", "Ít báo cáo hiệu chuẩn, nhóm con, drift", B("Tám lớp kiểm chứng quanh mô hình")],
  [B("Tiền xử lý MIMIC"), "MIMIC-Extract (2020), PostgreSQL", "Chuẩn hoá dữ liệu ICU", "Một máy chủ, không mở rộng", B("Spark trên S3 và EMR, lineage từng giá trị")],
  [B("Khung AI đáng tin cậy"), "TRIPOD+AI (2024)", "Hướng dẫn báo cáo và đánh giá", "Là khuyến nghị, chưa thành hệ thống", B("Thẻ tin cậy và hàng đợi duyệt chạy thật")],
  [B("Giám sát drift"), "PSI ngưỡng cố định; Rabanser (2019)", "Phát hiện dịch chuyển phân phối", "Báo động giả khi lô nhỏ", B("Ngưỡng theo cỡ lô, gắn với O/E để quyết định")],
], X0, 1.55, [2.1, 2.7, 2.35, 2.35, 2.63], { rowH: 0.78, left: [0, 1, 2, 3, 4], fs: 15 });
MEAN(s, "Khoảng trống không nằm ở một mô hình tốt hơn, mà ở một quy trình trọn vẹn trong đó mỗi khâu có số đo riêng.");

// 6 ----------------------------------------------------------------
s = S("", "Kiến trúc hệ thống", P.C,
  "Đây là Hình 1 trong báo cáo. Tầng dữ liệu chạy PySpark trên EC2 hoặc EMR, lưu trên S3: từ Bronze sang Silver, Processed, qua cổng chất lượng đạt mới ghi Gold; mỗi lô Gold được quan sát theo sáu trụ cột. Tầng mô hình và độ tin cậy chạy theo lượt: chia tập, huấn luyện, kiểm chứng, đóng gói. Tầng ứng dụng chạy liên tục, nạp gói mô hình một lần và không truy cập dữ liệu thô. Khung đỏ nét đứt là điểm kiểm soát dữ liệu.");
{
  const DA = "EBEBFF", ML = "FFEFDE", AP = "E6FAE6", EX = "EDEDED", GA = "FDEDED", LN = "8A8FA0", AR = K.text;
  const box = (x, y, w, h, t, d, fill, gate) => {
    R(s, x, y, w, h, fill, gate ? K.bad : LN, { round: true, lw: gate ? 1.5 : 1, dash: gate });
    T(s, d ? [{ text: t, options: { bold: true, fontSize: 15, breakLine: true } }, { text: d, options: { fontSize: 13 } }] : [{ text: t, options: { bold: true, fontSize: 15 } }], x + 0.05, y, w - 0.1, h, { align: "center", valign: "middle" });
  };
  const panel = (x, y, w, h) => R(s, x, y, w, h, K.white, "B5B9C6", { round: true });
  const ttl = (t, x, y, w, o = {}) => T(s, t, x, y, w, 0.3, { fontSize: 14, bold: true, valign: "middle", ...o });
  const lab = (t, x, y, w) => T(s, t, x, y, w, 0.22, { fontSize: 12, color: K.grey, align: "center", valign: "middle" });
  // (i) dữ liệu: hai cột, bốn hàng, đi hình chữ chi
  const a = 0.67, b = 3.55, w = 2.3, h = 0.9, y = (r) => 1.77 + r * 1.17, my = (r) => y(r) + h / 2;
  ttl("(i) Dữ liệu: PySpark trên EC2/EMR, lưu trên S3", X0, 1.3, 5.4); panel(X0, 1.63, 5.42, 4.7);
  box(a, y(0), w, h, "PhysioNet MIMIC-IV v3.1", "22 bảng hosp, 9 bảng icu", EX); box(b, y(0), w, h, "Bronze", "csv.gz gốc, chỉ đọc", DA);
  box(a, y(1), w, h, "Processed", "cohort, nhãn P1, P2, P3", DA); box(b, y(1), w, h, "Silver", "Parquet, lược đồ khai báo", DA);
  box(a, y(2), w, h, "Cổng chất lượng", "hợp đồng cột, lineage", GA, true); box(b, y(2), w, h, "Gold", "114–146 đặc trưng, manifest", DA);
  box(a, y(3), w, h, "Quan sát dữ liệu", "sáu trụ cột, Data SLO", GA, true);
  L(s, a + w, my(0), b, my(0), AR); L(s, b + w / 2, y(0) + h, b + w / 2, y(1), AR); L(s, b, my(1), a + w, my(1), AR);
  L(s, a + w / 2, y(1) + h, a + w / 2, y(2), AR); L(s, a + w, my(2), b, my(2), AR); lab("đạt", a + w, my(2) - 0.28, b - a - w);
  L(s, b + w / 2, y(2) + h, b + w / 2, my(3), AR, { arrow: false }); L(s, b + w / 2, my(3), a + w, my(3), AR); lab("mỗi lô", 3.5, my(3) - 0.28, 0.9);
  // (ii)–(iii) mô hình và độ tin cậy
  const c = 6.62, d = 9.93, v = 2.7, k = 0.8, z = [1.77, 2.83], q = [4.39, 5.5], u = 0.74;
  ttl("(ii)–(iii) Mô hình và độ tin cậy, chạy theo lượt", 6.5, 1.3, 6.2); panel(6.5, 1.63, 6.25, 2.14);
  box(c, z[0], v, k, "Chia tập", "theo bệnh nhân, sha256", ML); box(d, z[0], v, k, "Huấn luyện", "CV 5 fold theo bệnh nhân", ML);
  box(d, z[1], v, k, "Độ tin cậy", "hiệu chuẩn, SHAP, nhóm con, drift", ML); box(c, z[1], v, k, "Gói mô hình", "bất biến, SHA256SUMS", ML);
  L(s, c + v, z[0] + k / 2, d, z[0] + k / 2, AR); L(s, d + v / 2, z[0] + k, d + v / 2, z[1], AR); L(s, d, z[1] + k / 2, c + v, z[1] + k / 2, AR);
  // Gold -> Chia tập
  const g = 6.23; L(s, b + w, my(2), g, my(2), AR, { arrow: false }); L(s, g, z[0] + k / 2, g, my(2), AR, { arrow: false }); L(s, g, z[0] + k / 2, c, z[0] + k / 2, AR);
  // (iv) ứng dụng
  ttl("(iv) Ứng dụng: Docker Compose, chạy liên tục", 8.15, 3.88, 4.6, { align: "right" }); panel(6.5, 4.29, 6.25, 2.04);
  box(c, q[0], v, u, "API FastAPI", "dự đoán, giải thích, gắn cờ", AP); box(d, q[0], v, u, "PostgreSQL", "dự đoán, duyệt ca, kiểm toán", AP);
  box(c, q[1], v, u, "Web React", "cổng người dùng, cổng quản trị", AP); box(d, q[1], v, u, "Nhân viên y tế,\nngười duyệt ca", "", EX);
  L(s, c + v / 2, z[1] + k, c + v / 2, q[0], AR); lab("nạp một lần", 6.75, 3.92, 1.1);
  L(s, c + v, q[0] + u / 2, d, q[0] + u / 2, AR, { both: true }); L(s, c + v, q[1] + u / 2, d, q[1] + u / 2, AR, { both: true });
  L(s, c + v / 2, q[0] + u, c + v / 2, q[1], AR, { both: true });
}
MEAN(s, "Dữ liệu chưa đạt thì không vào Gold; chỉ gói mô hình đã kiểm chứng mới tới tay bác sĩ.");

// 7 ----------------------------------------------------------------
s = S("", "Workload: 606,6 triệu dòng, một máy không kham nổi", P.H,
  "Workload của dự án là mười bảng MIMIC-IV, tổng 606,6 triệu dòng, 6,2 GB nén. Hai bảng chartevents và labevents chiếm gần hết. Riêng việc chuyển từ Bronze sang Silver mất 1.918,5 giây trên 8 lõi. pandas trên cùng máy 32 GB bị dừng vì hết bộ nhớ sau 244,9 giây khi mới nạp labevents, còn Spark làm xong cả job tạo đặc trưng P1 trong 193,4 giây.", 1);
[["606,6 triệu", "dòng trong 10 bảng MIMIC-IV", K.ink], ["6,2 → 3,5 GB", "csv.gz gốc sang Parquet", K.teal], ["1.918,5 s", "nạp Bronze sang Silver, 8 lõi", K.ink], ["80.746", "lượt suy tim, lọc từ 546.028 lượt", K.teal]].forEach(([b, t, c], i) => stat(s, X0 + i * 3.1, 1.4, 2.9, b, t, c, 1.2, 28));
H(s, "Bảng nguồn lớn nhất (triệu dòng)", X0, 2.85, 6);
BAR(s, [["chartevents", 433.0, "433,0", K.red], ["labevents", 158.37, "158,4", K.red], ["omr", 7.75, "7,8", K.soft], ["diagnoses_icd", 6.36, "6,4", K.soft]], X0, 3.25, 6.0, 433, { rh: 0.42, lw: 1.5 });
H(s, "Nạp Bronze sang Silver", 7.2, 2.85, 5.55);
TB(s, ["Bảng", "Thời gian", "Nghìn dòng/giây"], [["chartevents", "1.247,7 s", "347,0"], ["labevents", "561,9 s", "281,9"], ["omr", "35,4 s", "219,0"], ["diagnoses_icd", "30,7 s", "207,3"]], 7.2, 3.22, [2.15, 1.5, 1.9], { rowH: 0.36 });
[["pandas", "hết bộ nhớ sau 244,9 s, khi mới nạp bảng labevents", K.bad], ["Spark", "xong cả job đặc trưng P1 trong 193,4 s với 8 lõi", K.teal]].forEach(([b, t, c], i) => {
  const x = X0 + i * 6.2;
  R(s, x, 5.42, 1.35, 0.76, c); T(s, b, x, 5.42, 1.35, 0.76, { fontSize: 20, bold: true, color: K.white, align: "center", valign: "middle" });
  R(s, x + 1.35, 5.42, 4.65, 0.76, K.tint); T(s, t, x + 1.47, 5.42, 4.45, 0.76, { fontSize: 16, valign: "middle" });
});
MEAN(s, "Dữ liệu vượt quá bộ nhớ một máy, nên xử lý phân tán là điều kiện bắt buộc của dự án.");

// 8 ----------------------------------------------------------------
s = S("", "Xử lý phân tán: lọc trước, join sau", P.H,
  "158 triệu dòng labevents chỉ còn 2,59 triệu dòng thật sự cần. Lọc 20 loại xét nghiệm ngay khi đọc Parquet bỏ 61% số dòng, rồi broadcast bảng cohort nhỏ để không phải shuffle bảng xét nghiệm lớn; nếu tắt broadcast, thời gian tăng từ 198,2 lên 253,4 giây. Cửa sổ thời gian dùng storetime, tức lúc kết quả được lưu, để chặn rò rỉ. Nhóm em cũng khôi phục 24.073 phép đo troponin T, bằng 31,2%, bị đọc nhầm thành giá trị thiếu.", 1);
IMG(s, "funnel", X0, 1.45, 7.6, "Phễu xét nghiệm P1: 158,37; 61,94; 20,27; 2,59 triệu dòng");
FX(s, "window", X0, 5.83, "cửa sổ đặc trưng", 1.7);
T(s, "s(e): lúc kết quả được lưu vào hệ thống", 4.45, 5.62, 3.7, 0.42, { fontSize: 14, color: K.grey, valign: "middle" });
stat(s, 8.5, 1.45, 4.25, "33,3 s", "chạy cả phễu trên EC2 8 lõi", K.ink, 1.1, 28);
stat(s, 8.5, 2.68, 4.25, "1,6%", "số dòng đi tới bước tạo đặc trưng", K.teal, 1.1, 28);
stat(s, 8.5, 3.91, 4.25, "+28%", "thời gian chạy nếu tắt broadcast", "A35D0E", 1.1, 28);
stat(s, 8.5, 5.14, 4.25, "24.073", "phép đo troponin T (31,2%) được khôi phục", K.bad, 1.1, 28);
MEAN(s, "Thứ tự lọc và kiểu join quyết định tốc độ; mô hình chỉ học điều bác sĩ đã biết lúc đó.");

// 9 ----------------------------------------------------------------
s = S("", "Xử lý phân tán: mở rộng theo lõi và theo máy", P.H,
  "Job đặc trưng P1 trên toàn cohort. Một máy: 678,7 giây với 1 lõi còn 193,4 giây với 8 lõi, nhanh hơn 3,51 lần. Theo định luật Amdahl, phần tuần tự khoảng 18% nên không thể đạt 8 lần. Trên EMR, thêm một node giảm thời gian 1,65 lần, hiệu suất 83%, vì mỗi node có băng thông S3 và đĩa riêng.", 1);
IMG(s, "scale_bars", X0, 1.42, 8.5, "EC2 1–8 lõi: 678,7; 391,3; 250,2; 193,4 giây. EMR 1–2 node: 445,2; 269,3 giây");
stat(s, 9.4, 1.5, 3.35, "3,51×", "1 → 8 lõi trên một máy, hiệu suất 44%", K.ink, 1.3, 32);
stat(s, 9.4, 3.0, 3.35, "1,65×", "1 → 2 node trên EMR, hiệu suất 83%", K.teal, 1.3, 32);
stat(s, 9.4, 4.5, 3.35, "18%", "phần tuần tự, giới hạn việc thêm lõi", "A35D0E", 1.3, 32);
FX(s, "speedup", X0, 5.75, "speedup và hiệu suất", 1.6);
FX(s, "amdahl", 4.6, 5.75, "định luật Amdahl, phần tuần tự 0,18", 1.6);
MEAN(s, "Dữ liệu lớn hơn thì thêm máy, không viết lại mã: cùng một chương trình chạy trên EC2 và EMR.");

// 10 ----------------------------------------------------------------
s = S("", "Các mô hình và lý do chọn", P.K,
  "Bảng Gold là dữ liệu bảng cỡ vừa, khoảng 73 nghìn dòng, nhiều giá trị thiếu có ý nghĩa lâm sàng, và lớp dương hiếm. Vì vậy nhóm em chọn hồi quy logistic làm mốc nền, vì đơn giản và trên dữ liệu lâm sàng thường gần bằng mô hình phức tạp. XGBoost và LightGBM là cây tăng cường, thường tốt nhất trên dữ liệu bảng và tính được SHAP chính xác. Mạng nơ-ron sâu không được chọn vì cỡ dữ liệu này cây tăng cường thường tốt hơn. Thang điểm lâm sàng được dùng làm đối chứng.", 2);
H(s, "Bảng Gold của P1", X0, 1.45, 8);
[["73.768", "lượt nhập viện: cỡ vừa"], ["114", "đặc trưng dạng bảng"], ["77%", "lượt thiếu sinh hiệu ICU"], ["4,86%", "ca dương: lớp hiếm"]].forEach(([b, t], i) => STAT(s, b, t, X0 + i * 3.1, 1.78, 2.9, K.red, 30, 0.3));
TB(s, ["Mô hình", "Vì sao chọn để so sánh", "Điểm cần lưu ý", "Vai trò sau so sánh"], [
  [B("Hồi quy logistic"), "Đơn giản, đọc được hệ số; trên dữ liệu lâm sàng thường gần bằng mô hình phức tạp", "Chỉ học quan hệ tuyến tính trên log-odds", "Mốc nền cho cả ba bài"],
  [B("XGBoost"), "Cây tăng cường, mạnh trên dữ liệu bảng cỡ vừa; tự xử lý giá trị thiếu; TreeSHAP tính chính xác", "Nhạy tham số: dò Optuna tăng PR-AUC từ 0,229 lên 0,322", { text: "Chọn cho P1 và P3", options: { bold: true, color: K.red } }],
  [B("LightGBM"), "Cùng họ cây tăng cường, huấn luyện nhanh hơn: CV P1 mất 10,7 s so với 18,4 s", "Thua XGBoost ở P1, P3; ngang ở P2", { text: "Chọn cho P2", options: { bold: true, color: K.red } }],
], X0, 2.95, [1.9, 5.0, 2.83, 2.4], { rowH: 0.62, left: [0, 1, 2, 3], fs: 15 });
T(s, [{ text: "Không chọn mạng nơ-ron sâu: ", options: { bold: true } }, { text: "với dữ liệu bảng cỡ này, cây tăng cường thường tốt hơn (Grinsztajn, 2022).  " }, { text: "Thang điểm lâm sàng: ", options: { bold: true } }, { text: "dùng làm đối chứng ở trang 12." }], X0, 5.55, CW, 0.6, { fontSize: 15, valign: "middle" });
MEAN(s, "Mô hình được chọn vì hợp với dữ liệu và giải thích được, không phải vì phức tạp hơn.");

// 11 ----------------------------------------------------------------
s = S("", "Huấn luyện và so sánh ba họ mô hình", P.K,
  "Mỗi họ có ba cấu hình trên ba bài, tổng 27 cấu hình. Chênh lệch nhỏ trên một tập chưa đủ để kết luận, nên nhóm em đặt luật trước: mô hình phức tạp hơn chỉ được chọn khi khoảng tin cậy 95% của chênh lệch PR-AUC, tính bằng bootstrap ghép cặp theo bệnh nhân, không chứa 0. P1 và P3 chọn XGBoost. Ở P2 hai mô hình cây ngang nhau, chọn LightGBM. Biểu đồ là kết quả trên tập test; bảng là so sánh trên tập phát triển.", 2);
IMG(s, "prauc_test", X0, 1.42, 6.9, "PR-AUC trên tập test của ba mô hình trên ba bài toán");
H(s, "Chênh lệch PR-AUC ngoài fold, tập phát triển", 7.75, 1.42, 5.0);
{
  const ok = { text: "có", options: { bold: true, color: K.teal } }, no = { text: "không", options: { bold: true, color: K.bad } };
  TB(s, ["Bài", "So sánh", "Δ", "CI 95%", "Khác"], [
    [B("P1"), "XGB − LGBM", "+0,0079", "0,0038; 0,0117", ok], ["", "XGB − LR", "+0,0137", "0,0048; 0,0222", ok],
    [B("P2"), "LGBM − XGB", "−0,0002", "−0,0016; 0,0014", no], ["", "LGBM − LR", "+0,0068", "0,0033; 0,0107", ok],
    [B("P3"), "XGB − LGBM", "+0,0069", "0,0042; 0,0100", ok], ["", "XGB − LR", "+0,0198", "0,0114; 0,0275", ok],
  ], 7.75, 1.82, [0.45, 1.22, 0.9, 1.63, 0.8], { fs: 13, rowH: 0.37, left: [0, 1] });
}
H(s, "Luật chọn đặt trước", 7.75, 4.62, 5.0);
FX(s, "select", 7.75, 5.12, "chọn A khi khoảng tin cậy của chênh lệch không chứa 0", 1.42);
T(s, [{ text: "Chọn: ", options: { bold: true } }, { text: "P1 XGBoost · P2 LightGBM · P3 XGBoost", options: { bold: true, color: K.red } }], 7.75, 5.42, 5.0, 0.36, { fontSize: 16, valign: "middle" });
T(s, "9 cấu hình dò trên P1, bộ tốt nhất chạy cả 3 bài", 7.75, 5.8, 5.0, 0.32, { fontSize: 14, color: K.grey, valign: "middle" });
MEAN(s, "Lựa chọn dựa trên bằng chứng thống kê, không dựa vào chênh lệch ngẫu nhiên giữa các lần chia.");

// 12 ----------------------------------------------------------------
s = S("", "So với thang điểm lâm sàng đang dùng", P.K,
  "Mô hình được chấm trên đúng những ca mà thang điểm áp dụng được, bằng dự đoán ngoài fold. GWTG-HF bản rút gọn, không dùng sinh hiệu, áp dụng được cho 92% ca P1: 0,629 so với 0,836. Bản đầy đủ chỉ tính được cho 18% ca có sinh hiệu: 0,656 so với 0,776. HOSPITAL và LACE dùng cho P2. P2 là bài khó nhất, 0,681 trên tập test, nằm trong khoảng 0,60 đến 0,72 mà các nghiên cứu thường đạt.", 2);
IMG(s, "clinical", X0, 1.45, 7.9, "ROC-AUC của thang điểm và mô hình trên cùng tập ca");
CAP(s, "Dự đoán ngoài fold trên tập phát triển. GWTG-HF: bản rút gọn, 92% ca. Bản đầy đủ (18% ca): 0,656 so với 0,776.", X0, 6.08, 7.9);
stat(s, 8.8, 1.5, 3.95, "+0,21", "ROC-AUC so với GWTG-HF rút gọn ở P1", K.ink, 1.4, 34);
stat(s, 8.8, 3.1, 3.95, "7×", "PR-AUC P1 so với đoán ngẫu nhiên", K.teal, 1.4, 34);
stat(s, 8.8, 4.7, 3.95, "1,7×", "P2 khó nhất, chỉ gấp 1,7 lần", "A35D0E", 1.4, 34);
MEAN(s, "Trên cùng bệnh nhân, mô hình xếp hạng nguy cơ tốt hơn các thang điểm bác sĩ đang dùng.");

// 13 ----------------------------------------------------------------
s = S("", "Đánh giá: tập test mở đúng một lần", P.K,
  "Mô hình được chốt theo luật đặt trước rồi mới mở test, mỗi bài một lần. P1 đạt ROC-AUC 0,856, PR-AUC 0,344. P3 đạt 0,802. P2 khó nhất vì tái nhập viện phụ thuộc nhiều yếu tố ngoài bệnh án. PR-AUC là chỉ số chính vì lớp dương hiếm. O/E sát 1 nghĩa là tổng xác suất dự đoán khớp số ca thật.", 3);
TB(s, ["Bài toán", "Mô hình", "ROC-AUC", "PR-AUC", "F1", "Brier", "O/E"], [
  [B("P1 · Tử vong trong viện"), "XGBoost", B("0,856"), B("0,344"), "0,380", "0,0382", "1,01"],
  [B("P2 · Tái nhập viện 30 ngày"), "LightGBM", B("0,681"), B("0,415"), "0,457", "0,1709", "1,02"],
  [B("P3 · Tử vong 90 ngày"), "XGBoost", B("0,802"), B("0,353"), "0,385", "0,0777", "1,00"],
], X0, 1.45, [3.9, 1.8, 1.4, 1.4, 1.2, 1.25, 1.18], { rowH: 0.54, left: [0, 1], fs: 18 });
stat(s, X0, 3.72, 3.9, "[0,840; 0,871]", "CI 95% của ROC-AUC P1, bootstrap theo bệnh nhân", K.ink, 1.3, 28);
stat(s, 4.7, 3.72, 3.9, "1 lần", "mở test, ghi lại trong test_lock.json", K.teal, 1.3, 28);
stat(s, 8.85, 3.72, 3.9, "1,00–1,02", "O/E của cả ba mô hình", K.ink, 1.3, 28);
[["ap", "PR-AUC: chỉ số chính vì lớp dương hiếm", 0], ["f1", "F1: chọn ngưỡng mức CAO", 4.6], ["lift", "Lift: so với tỷ lệ nền", 8.6]].forEach(([f, t, dx]) => { FX(s, f, X0 + dx, 5.5, t, 1.6); CAP(s, t, X0 + dx, 5.88, 4.2, { fontSize: 14 }); });
MEAN(s, "Kết quả đo trên bệnh nhân mô hình chưa từng gặp, nên phản ánh khả năng dùng cho ca mới.");

// 14 ----------------------------------------------------------------
s = S("", "Hiệu chuẩn: xác suất có đúng mức không?", P.A,
  "Hiệu chuẩn trả lời câu hỏi: khi mô hình nói nguy cơ 20% thì trong 100 bệnh nhân như vậy có khoảng 20 người gặp biến cố hay không. AUC không cho biết điều này. Ba đồ thị trên tập test đều bám sát đường chéo. O/E, tỷ số giữa số ca thật và số ca dự đoán, từ 1,00 đến 1,02 ở cả ba bài.", 3);
IMG(s, "reliability", X0, 1.42, 7.9, "Đường hiệu chuẩn của P1, P2, P3 trên tập test, bám sát đường chéo");
CAP(s, "Tập test. Nét đứt: khớp hoàn hảo.", X0, 4.5, 7.9);
stat(s, 8.85, 1.5, 3.9, "1,01 · 1,02 · 1,00", "O/E của P1, P2, P3 trên tập test", K.ink, 1.45, 28);
stat(s, 8.85, 3.15, 3.9, "0,003 – 0,005", "ECE sau khi chọn cách hiệu chuẩn (ngoài fold)", K.teal, 1.45, 28);
[["Vì sao cần", "AUC chỉ chấm thứ hạng. Bác sĩ cần con số xác suất đúng mức để biết ca nào cần theo dõi sát."], ["Đọc thế nào", "O/E = 1 là khớp. O/E > 1: thực tế nhiều ca hơn dự đoán, tức mô hình đánh giá thấp nguy cơ."]].forEach(([h, b], i) => {
  const x = X0 + i * 6.2;
  R(s, x, 4.95, 6.0, 1.25, REQT[0], K.ink); R(s, x, 4.95, 1.55, 1.25, K.ink);
  T(s, h, x + 0.05, 4.95, 1.45, 1.25, { fontSize: 17, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, b, x + 1.7, 4.95, 4.2, 1.25, { fontSize: 15, valign: "middle" });
});
MEAN(s, "\"Nguy cơ 20%\" thật sự là khoảng 20%: bác sĩ đọc được con số như một tỷ lệ thật.");

// 15 ----------------------------------------------------------------
s = S("", "Hiệu chuẩn: cách đo và cách chọn", P.A,
  "Nhóm em so ba cách: không hiệu chuẩn, Platt và isotonic, bằng cross-fit trên dự đoán ngoài fold. P1 và P2 đã tốt sẵn nên không cần hiệu chuẩn, P3 chọn Platt, đưa độ dốc về 1,00. Bài học quan trọng: huấn luyện có trọng số lớp làm Brier tăng 2 đến 4 lần dù AUC gần như không đổi, nên nhóm em không dùng.", 3);
H(s, "Bốn công thức", X0, 1.42, 5);
[["brier", "Sai số bình phương giữa xác suất và kết cục"], ["ece", "Độ lệch trung bình theo từng nhóm xác suất"], ["oe", "Tỷ lệ quan sát chia cho xác suất trung bình"], ["platt", "Platt: chỉnh xác suất bằng hai tham số"]].forEach(([f, t], i) => {
  const y = 1.84 + i * 1.09;
  R(s, X0, y, 5.6, 0.98, K.white, K.line);
  FX(s, f, X0 + 0.2, y + 0.34, t, 1.5);
  T(s, t, X0 + 0.2, y + 0.62, 5.2, 0.32, { fontSize: 14, color: K.grey, valign: "middle" });
});
H(s, "Kết quả chọn bằng cross-fit", 6.6, 1.42, 6.1);
TB(s, ["Bài", "Cách được chọn", "Độ dốc", "ECE", "O/E test"], [
  [B("P1"), "Không cần hiệu chuẩn", "1,02", "0,0028", B("1,01")],
  [B("P2"), "Không cần hiệu chuẩn", "1,02", "0,0045", B("1,02")],
  [B("P3"), B("Platt"), "1,00", "0,0032", B("1,00")],
], 6.6, 1.84, [0.65, 2.45, 1.0, 1.0, 1.05], { rowH: 0.42, left: [0, 1], fs: 15 });
CAP(s, "Đã so ba cách: không hiệu chuẩn, Platt, isotonic", 6.6, 3.58, 6.1, { fontSize: 13 });
H(s, "Trọng số lớp làm hỏng xác suất (Brier P1)", 6.6, 4.05, 6.1);
BAR(s, [["LR mặc định", 0.0396, "0,0396", K.soft], ["LR có trọng số", 0.1578, "0,1578", K.bad], ["LGBM mặc định", 0.0396, "0,0396", K.soft], ["LGBM có trọng số", 0.112, "0,1120", K.bad]], 6.6, 4.42, 6.1, 0.1578, { rh: 0.44, lw: 1.85 });
MEAN(s, "Brier tăng 2–4 lần mà AUC không báo: phải đo hiệu chuẩn thì mới thấy mô hình nói quá nguy cơ.");

// 16 ----------------------------------------------------------------
s = S("", "Giải thích từng bệnh nhân bằng SHAP", P.K,
  "Với mỗi bệnh nhân, thẻ tin cậy hiển thị năm yếu tố đẩy nguy cơ lên hoặc xuống, kèm giá trị đo. SHAP phân rã đầu ra của mô hình thành tổng đóng góp của từng đặc trưng trên thang log-odds. Bên phải là bốn phép kiểm: tính cộng, ổn định giữa năm fold, che yếu tố quan trọng thì dự đoán đổi gấp 6 đến 12 lần che ngẫu nhiên, và chiều tác động khớp y văn. Ảnh là ca demo tổng hợp, không phải bệnh nhân thật.", 4);
{
  const w = 6.7, h = w * 800 / 2090;
  s.addImage({ path: path.join(__dirname, "..", "figures", "ui", "risk_card.png"), x: X0, y: 1.5, w, h, altText: "Thẻ tin cậy: xác suất 29,9%, năm yếu tố SHAP", objectName: id("img") });
  CAP(s, "Ca demo tổng hợp, không phải bệnh nhân thật", X0, 1.52 + h, w);
}
FX(s, "shap", X0, 5.35, "logit p bằng tổng đóng góp", 2.0);
T(s, "φ dương đẩy nguy cơ lên, φ âm kéo xuống; cộng lại đúng bằng dự đoán của mô hình.", 3.6, 4.95, 3.65, 0.85, { fontSize: 15, valign: "middle" });
[["< 10⁻⁵", "Tính cộng", "SHAP cộng lại đúng log-odds, cả ba bài"], ["0,97", "Ổn định giữa 5 fold", "P2 0,94 · P3 0,98 (Spearman)"], ["6,1×", "Che top 5 so với che ngẫu nhiên", "P2 11,6× · P3 7,1×"], ["35/41", "Chiều tác động khớp y văn", "P2 40/53 · P3 43/53"]].forEach(([b, h, d], i) => {
  const y = 1.5 + i * 1.18;
  R(s, 7.5, y, 1.75, 1.02, K.ink);
  T(s, b, 7.5, y, 1.75, 1.02, { fontSize: 24, bold: true, color: K.white, align: "center", valign: "middle" });
  R(s, 9.25, y, 3.5, 1.02, REQT[0]);
  T(s, [{ text: h, options: { bold: true, fontSize: 15, breakLine: true } }, { text: d, options: { fontSize: 14, color: K.grey } }], 9.4, y, 3.3, 1.02, { valign: "middle" });
});
MEAN(s, "Bác sĩ thấy lý do của từng ca, và lời giải thích đó đã được kiểm chứng bằng số.");

// 17 ----------------------------------------------------------------
s = S("", "Phát hiện thay đổi dữ liệu", P.B,
  "Dữ liệu được chia theo năm giai đoạn. PSI đo từng cột; bộ phân loại miền đo tổng thể: nếu phân biệt được lô mới với lô cũ thì dữ liệu đã đổi. AUC miền tăng từ 0,73 lên 0,99. Tỷ lệ tử vong P1 tăng từ 3,79 lên 8,01%. Ngưỡng PSI lấy từ dữ liệu không drift theo cỡ lô, nên ít báo động giả. Với giám sát từng lô, trên 170 sự cố mô phỏng do nhóm tự thiết kế trên dữ liệu giả, cách đề xuất bắt 99,4%, cổng chất lượng ban đầu 35,3%.", 5);
H(s, "Bộ phân loại miền, so với 2008–2010", X0, 1.42, 4.6);
IMG(s, "domain", X0, 1.76, 4.5, "AUC miền tăng từ 0,73 lên 0,99");
H(s, "Cột đổi nhiều nhất (PSI, 2020–2022)", 5.35, 1.42, 4.3);
IMG(s, "psi", 5.35, 1.95, 4.3, "PSI của năm cột đổi nhiều nhất");
stat(s, 9.95, 1.5, 2.8, "3,79 → 8,01%", "tỷ lệ tử vong P1 qua các giai đoạn", K.bad, 1.35, 24);
stat(s, 9.95, 3.05, 2.8, "91/114", "cột vượt ngưỡng PSI ở lô cuối", K.ink, 1.35, 28);
H(s, "Đo từng cột, ngưỡng theo cỡ lô", X0, 4.75, 5.8);
FX(s, "psi", X0, 5.33, "PSI", 1.35);
FX(s, "psinull", 2.95, 5.33, "ngưỡng null theo cỡ lô", 1.35);
CAP(s, "Ngưỡng lấy từ dữ liệu không đổi, nên ít báo động giả", X0, 5.75, 6.0, { fontSize: 14 });
H(s, "Tỷ lệ bắt được 170 sự cố mô phỏng", 7.0, 4.6, 5.75);
BAR(s, [["Cổng chất lượng", 35.3, "35,3%", K.soft], ["Thêm PSI > 0,25", 58.8, "58,8%", K.soft], ["Đề xuất", 99.4, "99,4%", K.red]], 7.0, 4.92, 5.73, 100, { rh: 0.36, lw: 1.65 });
CAP(s, "Báo động giả 0,2% trên 510 lô sạch; phát hiện trung bình sau 12,7 phút", 7.0, 6.03, 5.73, { fontSize: 13 });
MEAN(s, "Lô dữ liệu lỗi bị chặn hoặc cảnh báo trước khi tới mô hình, thay vì âm thầm làm sai dự đoán.");

// 18 ----------------------------------------------------------------
s = S("", "Phát hiện thay đổi mô hình và cách bảo trì", P.B,
  "Nhóm em huấn luyện trên 2008–2013 rồi đánh giá từng giai đoạn sau. ROC-AUC giữ 0,833, nghĩa là xếp hạng vẫn đúng. Nhưng O/E tăng lên 1,26: thực tế có nhiều ca tử vong hơn dự đoán 26%. Hiệu chỉnh intercept đưa O/E về 1,16 với chi phí thấp nhất; huấn luyện lại cho PR-AUC cao hơn, 0,374. Ở P2 thứ hạng cũng giảm, ROC-AUC còn 0,628, nên cần cải thiện đặc trưng.", 5);
H(s, "O/E của P1, mô hình học trên 2008–2013", X0, 1.42, 6.4);
IMG(s, "maintenance", X0, 1.8, 6.5, "O/E theo giai đoạn của ba chiến lược bảo trì");
CAP(s, "O/E > 1: số ca tử vong thật nhiều hơn dự đoán", X0, 5.75, 6.4, { fontSize: 13 });
H(s, "Ba chiến lược trên lô 2020–2022", 7.4, 1.42, 5.3);
TB(s, ["Chiến lược", "ROC-AUC", "PR-AUC", "O/E"], [
  ["Giữ nguyên", "0,833", "0,348", { text: "1,26", options: { bold: true, color: K.bad } }],
  [B("Hiệu chỉnh intercept"), "0,833", "0,348", { text: "1,16", options: { bold: true, color: K.teal } }],
  ["Huấn luyện lại", "0,833", B("0,374"), "1,20"],
], 7.4, 1.82, [2.3, 1.05, 1.05, 0.93], { rowH: 0.45, fs: 15 });
H(s, "Sửa bằng một tham số: hệ số chặn", 7.4, 3.85, 5.3);
FX(s, "recal", 7.4, 4.36, "hiệu chỉnh hệ số chặn a", 1.8);
[["Chỉ O/E lệch", "hiệu chỉnh intercept (P1)", K.teal], ["AUC cũng giảm", "bổ sung đặc trưng, học lại (P2)", K.bad], ["Cả hai ổn định", "giữ nguyên (P3)", K.grey]].forEach(([a, b, c], i) => {
  const y = 4.8 + i * 0.47;
  R(s, 7.4, y, 1.75, 0.4, c); T(s, a, 7.4, y, 1.75, 0.4, { fontSize: 14, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, b, 9.3, y, 3.45, 0.4, { fontSize: 15, valign: "middle" });
});
MEAN(s, "Dữ liệu trôi mạnh chưa có nghĩa mô hình hỏng: hiệu chỉnh trước, huấn luyện lại sau.");

// 19 ----------------------------------------------------------------
s = S("", "Nhất quán giữa các nhóm bệnh nhân", P.B,
  "Nhóm em đo ROC-AUC, O/E và độ nhạy trên 13 trục: giới, tuổi, chủng tộc, bảo hiểm, ICU và các trục khác. So hàng chục nhóm thì sẽ có nhiều chênh lệch chỉ do ngẫu nhiên, nên phải hiệu chỉnh Holm. 42 chênh lệch thô còn 6, trong đó 5 ở P2. Ở P1 không còn nhóm nào có ROC-AUC khác biệt có ý nghĩa, chỉ còn một nhóm lệch hiệu chuẩn. Hiệu chuẩn lại riêng đưa O/E của nhóm kém nhất về 1,00. Chủng tộc và bảo hiểm chỉ dùng để kiểm tra, không làm đầu vào.", 6);
IMG(s, "groups", X0, 1.42, 7.1, "ROC-AUC P1 trên tập test theo giới, tuổi, bảo hiểm, phiên bản ICD");
FX(s, "holm", X0, 5.78, "hiệu chỉnh Holm", 1.7);
T(s, "Hiệu chỉnh Holm: loại các chênh lệch chỉ do so quá nhiều nhóm cùng lúc", 2.6, 5.5, 5.0, 0.6, { fontSize: 15, color: K.grey, valign: "middle" });
stat(s, 8.0, 1.5, 2.25, "13 trục", "giới, tuổi, bảo hiểm, ICU…", K.ink, 1.25, 26);
stat(s, 10.5, 1.5, 2.25, "42 → 6", "chênh lệch sau Holm", K.teal, 1.25, 26);
TB(s, ["Bài", "Thô", "Holm", "Còn lại ở"], [
  [B("P1"), "4", B("1"), "không ghi nhận chủng tộc"], [B("P2"), "23", B("5"), "tuổi, nơi ra viện, chủng tộc"], [B("P3"), "15", B("0"), "không còn"],
], 8.0, 2.95, [0.5, 0.55, 0.7, 3.0], { rowH: 0.36, fs: 13, left: [0, 3] });
H(s, "Hiệu chuẩn lại nhóm kém nhất (O/E)", 8.0, 4.52, 4.75);
TB(s, ["Bài", "Nhóm", "Trước", "Sau"], [["P1", "Bảo hiểm khác, không ICU", "1,48", "1,00"], ["P2", "Không ghi nhận chủng tộc", "0,41", "1,00"], ["P3", "Mỹ Latinh", "0,81", "1,00"]].map(([a, b, c, d]) => [B(a), b, c, { text: d, options: { bold: true, color: K.teal } }]), 8.0, 4.86, [0.55, 2.6, 0.8, 0.8], { rowH: 0.33, fs: 14, left: [0, 1] });
MEAN(s, "Biết rõ mô hình kém ở nhóm nào và sửa được, thay vì chỉ báo cáo một con số trung bình.");

// 20 ----------------------------------------------------------------
s = S("", "Nhất quán khi thiếu dữ liệu: lỗi \"thiếu = ổn\"", P.B,
  "Thí nghiệm che dữ liệu trên tập test. Che ngẫu nhiên toàn bộ thông tin làm PR-AUC P1 giảm từ 0,344 xuống 0,180. Che phần tư giá trị xấu nhất làm O/E lên 1,78, tức mô hình đánh giá thấp nguy cơ ở chính ca nặng. Lý do: ở MIMIC-IV, ca thiếu xét nghiệm chính có tỷ lệ tử vong 2,5%, so với 4,9% chung.", 6);
stat(s, X0, 1.5, 3.9, "−48%", "PR-AUC P1 khi che toàn bộ thông tin (0,344 → 0,180)", "A35D0E", 1.45, 36);
stat(s, 4.7, 1.5, 3.9, "1,78", "O/E khi che phần tư giá trị xấu nhất", K.bad, 1.45, 36);
stat(s, 8.85, 1.5, 3.9, "2,5%", "tử vong ở ca thiếu xét nghiệm chính, chung là 4,9%", K.ink, 1.45, 36);
[["Nguyên nhân", "Ở MIMIC-IV, bệnh nhân nhẹ thường không được làm xét nghiệm. Mô hình học rằng thiếu xét nghiệm là dấu hiệu an toàn.", K.bad, "FBECEB"], ["Hệ quả lên thiết kế", "Ca thiếu xét nghiệm chính luôn được gắn cờ để người xem lại. P2 ít bị ảnh hưởng vì dựa vào tiền sử nhập viện.", K.teal, "E5F1EF"]].forEach(([h, b, c, t], i) => {
  const x = X0 + i * 6.2;
  R(s, x, 3.4, 6.0, 2.6, t, c); R(s, x, 3.4, 6.0, 0.5, c);
  T(s, h, x + 0.15, 3.4, 5.7, 0.5, { fontSize: 17, bold: true, color: K.white, valign: "middle" });
  T(s, b, x + 0.2, 4.0, 5.6, 1.9, { fontSize: 18, valign: "middle" });
});
MEAN(s, "AUC tốt không bảo vệ được bệnh nhân nặng bị thiếu xét nghiệm, nên cần cờ chuyển cho người.");

// 21 ----------------------------------------------------------------
s = S("", "Xem xét thủ công: hàng đợi vừa sức người duyệt", P.A,
  "Ca được gắn cờ khi có một trong bảy lý do hoặc cờ conformal. Nếu bật mọi luật thì một nửa số ca P1 bị gắn cờ, quá sức người duyệt, nên ngưỡng hàng đợi đặt theo năng lực. Trên tập test, duyệt 10% số ca đã gặp 54,9% ca tử vong P1, duyệt 20% gặp 69,6%. Hệ thống không tự đóng ca; mọi lần chuyển trạng thái đều ghi nhật ký.", 7);
[["Dự đoán", "xác suất đã hiệu chuẩn"], ["Gắn cờ", "7 lý do + conformal"], ["Xếp ưu tiên", "nguy cơ cao trước"], ["Người duyệt", "theo năng lực 10–20%"], ["Nhật ký", "chỉ ghi thêm"]].forEach(([t, d], i) => {
  const x = X0 + i * 2.5, on = i === 3;
  R(s, x, 1.42, 2.2, 0.82, on ? K.teal : K.tint, null, { round: true });
  T(s, [{ text: t, options: { bold: true, fontSize: 16, breakLine: true } }, { text: d, options: { fontSize: 13, color: on ? K.white : K.grey } }], x + 0.05, 1.42, 2.1, 0.82, { align: "center", valign: "middle", color: on ? K.white : K.text });
  if (i < 4) L(s, x + 2.23, 1.83, x + 2.47, 1.83, K.ink);
});
H(s, "Tỷ lệ biến cố gặp được theo tỷ lệ ca xem (test)", X0, 2.48, 5.8);
IMG(s, "capacity", X0, 2.82, 5.3, "Tỷ lệ biến cố gặp được theo tỷ lệ ca duyệt");
stat(s, 6.25, 2.6, 2.9, "54,9%", "ca tử vong P1 gặp được khi xem 10% ca", K.teal, 1.6, 34);
stat(s, 6.25, 4.45, 2.9, "50,5%", "ca bị gắn cờ nếu bật mọi luật: quá sức duyệt", K.bad, 1.6, 34);
H(s, "Bảy lý do gắn cờ", 9.5, 2.48, 3.25);
T(s, ["Nguy cơ cao", "Gần ngưỡng mức CAO", "Năm mô hình lệch nhau", "Thiếu nhiều dữ liệu", "Thiếu xét nghiệm chính", "Ngoài phân phối", "Ngoài khoảng sinh lý"].map((t, i) => ({ text: t, options: { bullet: { type: "number" }, breakLine: i < 6, paraSpaceAfter: 7 } })), 9.5, 2.88, 3.25, 3.2, { fontSize: 16 });
MEAN(s, "Người duyệt chỉ cần xem 10% ca mà vẫn gặp hơn một nửa số ca tử vong.");

// 22 ----------------------------------------------------------------
s = S("", "Xem xét thủ công: ca nào là \"tin cậy thấp\"?", P.A,
  "Conformal tính ngưỡng riêng cho từng lớp nên phủ đúng khoảng 90% cả lớp tử vong hiếm. Ca có tập dự đoán chứa cả hai kết cục là ca mô hình không phân định được: ROC-AUC ở nhóm này 0,62, so với 0,91 ở nhóm không có cờ. Với từng lý do, nhóm so Brier chuẩn hoá của ca bị gắn cờ với ca còn lại. Hai lý do có tác dụng ở P1; bốn lý do còn lại chưa cho thấy tác dụng. Cờ thiếu xét nghiệm chính vẫn giữ vì lý do an toàn đã nêu ở phần thiếu dữ liệu.", 7);
IMG(s, "coverage", X0, 1.45, 4.5, "Độ phủ conformal P1: lớp sống 90,0%, lớp tử vong 89,8%");
FX(s, "conformal", X0, 5.35, "độ phủ tối thiểu 1 trừ alpha cho từng lớp", 1.6);
CAP(s, "P2: 90,1 / 90,5% · P3: 89,7 / 91,1%", X0, 5.65, 4.5, { fontSize: 14 });
H(s, "Lý do nào bắt đúng ca mô hình dễ sai? (P1)", 5.6, 1.42, 7.1);
[["Cờ conformal: không loại được kết cục nào", 1], ["Gần ngưỡng mức CAO", 1], ["Năm mô hình lệch nhau", 0], ["Thiếu xét nghiệm chính (giữ vì an toàn)", 0], ["Thiếu nhiều dữ liệu", 0], ["Ngoài phân phối", 0]].forEach(([r, ok], i) => {
  const y = 1.84 + i * 0.47;
  R(s, 5.6, y, 0.4, 0.4, ok ? K.teal : K.grey);
  T(s, ok ? "✓" : "✗", 5.6, y, 0.4, 0.4, { fontSize: 16, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, r, 6.15, y, 4.3, 0.4, { fontSize: 16, bold: !!ok, valign: "middle" });
  T(s, ok ? "có tác dụng" : "chưa thấy tác dụng", 10.6, y, 2.15, 0.4, { fontSize: 15, color: ok ? K.teal : K.grey, valign: "middle" });
});
stat(s, 5.6, 4.85, 3.45, "0,62", "ROC-AUC P1 ở ca có cờ conformal", K.bad, 1.35, 32);
stat(s, 9.3, 4.85, 3.45, "0,91", "ROC-AUC P1 ở ca không có cờ", K.teal, 1.35, 32);
MEAN(s, "Mô hình biết khi nào mình không chắc, và từng lý do gắn cờ đều được đo lại.");

// 23 ----------------------------------------------------------------
s = S("Hệ thống demo: cổng người dùng", "Hệ thống demo: màn hình dự đoán cho bác sĩ", P.B,
  "Đây là sản phẩm. Bác sĩ nhập ca hoặc đọc giá trị xét nghiệm từ file PDF, rồi bấm Dự đoán. Thẻ tin cậy gom toàn bộ kết quả phân tích: xác suất đã hiệu chuẩn, mức nguy cơ, độ tin cậy kèm lý do, năm yếu tố SHAP, và trạng thái chuyển xem xét thủ công. Ảnh chụp từ ứng dụng chạy với gói mô hình demo và ca tổng hợp.");
{
  const h = IMG(s, "ui_predict", X0, 1.45, 7.4, "Màn hình dự đoán một ca của cổng người dùng");
  s.addShape(pres.shapes.RECTANGLE, { x: X0, y: 1.45, w: 7.4, h, fill: { color: K.white, transparency: 100 }, line: { color: K.line, width: 1 }, objectName: id("frame") });
  CAP(s, "Ứng dụng chạy với gói mô hình demo và ca tổng hợp, không phải bệnh nhân thật", X0, 1.45 + h + 0.03, 7.5);
}
[["Xác suất đã hiệu chuẩn", "29,9%, mức CAO, kèm vạch ngưỡng"], ["Độ tin cậy có lý do", "THẤP: các mô hình bất đồng, khác dữ liệu huấn luyện"], ["Năm yếu tố ảnh hưởng nhất", "Lactate 4,70 và BUN 72 đẩy nguy cơ lên"], ["Chuyển xem xét thủ công", "Tự vào hàng đợi với ưu tiên 1"], ["Đọc phiếu xét nghiệm PDF", "Điền sẵn biểu mẫu, quy đổi đơn vị"]].forEach(([t, d], i) => {
  const y = 1.5 + i * 0.93;
  s.addText(String(i + 1), { shape: pres.shapes.OVAL, x: 8.45, y: y + 0.03, w: 0.42, h: 0.42, fontFace: FONT, fontSize: 16, bold: true, color: K.white, fill: { color: K.ink }, align: "center", valign: "middle", margin: 0, objectName: id("goal") });
  T(s, [{ text: t, options: { bold: true, fontSize: 17, breakLine: true } }, { text: d, options: { fontSize: 14, color: K.grey } }], 9.03, y, 3.7, 0.85);
});
MEAN(s, "Một màn hình trả lời đủ ba câu: nguy cơ bao nhiêu, vì sao, có tin được không.");

// 24 ----------------------------------------------------------------
s = S("Hệ thống demo: danh sách ưu tiên và hàng đợi duyệt", "Hệ thống demo: danh sách ưu tiên và hàng đợi duyệt", P.B,
  "Bên trái là danh sách ưu tiên hằng ngày: tải lên file CSV các bệnh nhân, chọn năng lực duyệt, hệ thống xếp hạng và nêu lý do từng ca. Bên phải là hàng đợi của người duyệt: mỗi ca có mức ưu tiên, nguy cơ, lý do, và đi qua các trạng thái PENDING, IN_REVIEW, REVIEWED hoặc ESCALATED. Mọi thay đổi được ghi vào nhật ký kiểm toán.");
[["ui_worklist", X0, "Danh sách ưu tiên hằng ngày", "Tải CSV cả khoa, chọn năng lực duyệt; mỗi ca có hạng và lý do"], ["ui_reviews", 6.8, "Hàng đợi xem xét thủ công", "Bốn trạng thái, từ PENDING tới REVIEWED; mọi thay đổi vào nhật ký"]].forEach(([f, x, t, d]) => {
  H(s, t, x, 1.45, 5.9);
  const h = IMG(s, f, x, 1.85, 5.93, t);
  s.addShape(pres.shapes.RECTANGLE, { x, y: 1.85, w: 5.93, h, fill: { color: K.white, transparency: 100 }, line: { color: K.line, width: 1 }, objectName: id("frame") });
  T(s, d, x, 5.88, 5.93, 0.4, { fontSize: 14, color: K.grey, valign: "middle" });
});
MEAN(s, "Xem xét thủ công thành việc hằng ngày của khoa: xếp sẵn ca cần xem theo nguồn lực đang có.");

// 25 ----------------------------------------------------------------
s = S("Kết luận", "Kết luận", P.C,
  "Bốn kết luận. Một: xử lý được dữ liệu mà một máy không xử lý nổi. Hai: xác suất khớp thực tế, tốt hơn thang điểm lâm sàng. Ba: độ tin cậy là của cả hệ thống, năm trong tám loại lỗi đã thực sự xuất hiện và được lớp kiểm chứng phát hiện, không phải nhờ AUC. Bốn: máy và người phối hợp. Hạn chế: dữ liệu một bệnh viện, EMR mới đo hai điểm, P2 còn khó, sự cố dữ liệu là mô phỏng. Hướng tiếp theo là kiểm định ngoài, kể cả dữ liệu Việt Nam, và thử nghiệm cùng bác sĩ.");
[["3,51×", "Xử lý được dữ liệu một máy không kham nổi", "606,6 triệu dòng, 8 lõi nhanh hơn 3,51 lần, trong khi pandas hết bộ nhớ", "Xử lý phân tán"],
 ["1,00–1,02", "Xác suất khớp thực tế", "ROC-AUC 0,856 / 0,681 / 0,802 và O/E gần 1 trên cả ba bài; hơn thang điểm lâm sàng", "Mô hình, hiệu chuẩn"],
 ["5/8", "Phát hiện lỗi mà AUC không cho thấy", "Năm trong tám loại lỗi đã xuất hiện thật và bị bắt; 42 chênh lệch giữa các nhóm còn 6", "Giám sát, nhất quán"],
 ["54,9%", "Máy và người chia việc hợp lý", "Mỗi ca có 5 yếu tố giải thích; duyệt 10% ca gặp hơn nửa số ca tử vong trong viện", "Giải thích, duyệt ca"]].forEach(([b, t, d, g], i) => {
  const x = X0 + (i % 2) * 6.17, y = 1.5 + Math.floor(i / 2) * 1.78;
  R(s, x, y, 5.96, 1.58, K.tint, null, { round: true });
  T(s, b, x + 0.2, y + 0.12, 1.95, 0.85, { fontSize: 28, bold: true, color: K.red, valign: "middle" });
  T(s, g, x + 0.2, y + 1.0, 1.95, 0.35, { fontSize: 13, color: K.grey, valign: "middle" });
  T(s, [{ text: t, options: { bold: true, fontSize: 17, breakLine: true } }, { text: d, options: { fontSize: 15 } }], x + 2.2, y + 0.12, 3.6, 1.34, { valign: "middle" });
});
H(s, "Hạn chế", X0, 5.18, 5.9);
T(s, "Dữ liệu một bệnh viện, chưa kiểm định ngoài. EMR mới đo một và hai node. P2 chỉ đạt ROC-AUC 0,681. Sự cố dữ liệu là mô phỏng.", X0, 5.5, 5.85, 0.8, { fontSize: 15 });
H(s, "Hướng phát triển", 6.77, 5.18, 5.9);
T(s, "Kiểm định trên bệnh viện khác, kể cả dữ liệu Việt Nam. Đánh giá thẻ tin cậy cùng bác sĩ. Thêm đặc trưng từ ghi chú lâm sàng.", 6.77, 5.5, 5.95, 0.8, { fontSize: 15 });
T(s, "Cảm ơn thầy cô đã lắng nghe. Nhóm xin nhận câu hỏi.", X0, 6.45, 7.4, 0.45, { fontSize: 20, bold: true, color: K.ink, valign: "middle" });
T(s, "Nguyên mẫu nghiên cứu, không dùng cho quyết định lâm sàng.", 8.0, 6.45, 4.75, 0.45, { fontSize: 13, color: K.grey, align: "right", valign: "middle" });

// Nguồn và chú thích từng slide: dòng nhỏ ở chân trang, bản đầy đủ trong ghi chú PowerPoint.
const SRC = JSON.parse(fs.readFileSync(path.join(__dirname, "ghi_chu_slide.json"), "utf8"));
pres._slides.forEach((sl, i) => {
  const q = SRC[i + 1];
  if (!q) throw new Error("Thiếu nguồn cho trang " + (i + 1));
  if (q.src) T(sl, [{ text: "Nguồn: ", options: { bold: true } }, { text: q.src + ".", options: { breakLine: true } }, { text: "Ghi chú: ", options: { bold: true } }, { text: q.cap + "." }], X0, 6.86, LEAD[i + 1] ? 6.1 : CW, 0.34, { fontSize: 9, color: K.grey, valign: "middle" });
  sl._slideObjects = sl._slideObjects.filter((o) => o._type !== "notes");
  sl.addNotes(q.note);
});

pres.writeFile({ fileName: OUT }).then((f) => console.log("wrote", f, pres._slides.length));
