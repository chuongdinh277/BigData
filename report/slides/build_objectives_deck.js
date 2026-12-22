// Bộ slide theo bảy mục tiêu của đề. Chạy: node build_objectives_deck.js [out.pptx]  (cần pptxgenjs; ảnh từ make_objective_assets.py)
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const OUT = process.argv[2] || path.join(__dirname, "..", "HeartGuard_AI_BayMucTieu_Nhom11.pptx");
const A = (n) => path.join(__dirname, "assets", "v3", n + ".png");
const WH = (n) => { const b = fs.readFileSync(A(n)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

// Khung và bảng màu theo bộ slide tím của nhóm (build_deck.js). K.red là màu nhấn, đổi theo mục tiêu đang trình bày.
let ACC = "2E2B9F";
const K = { get red() { return ACC; }, bad: "B3261E", ink: "2E2B9F", text: "1F2233", navy: "1B1A5E", teal: "1F6F6A", tealT: "E5F1EF", redT: "ECEBF7", grey: "5B6478", line: "C9CBD6", tint: "EEF0F3", white: "FFFFFF", soft: "C3C6D4" };
const REQC = { 0: "2E2B9F", 1: "1F6F6A", 2: "C9781A", 3: "C9781A", 4: "2E2B9F", 5: "B3261E", 6: "B3261E", 7: "2E7D32" };
const REQT = { 0: "ECEBF7", 1: "E5F1EF", 2: "FBF1E4", 3: "FBF1E4", 4: "ECEBF7", 5: "FBECEB", 6: "FBECEB", 7: "E8F3E9" };
const TAGS = ["Dữ liệu lớn", "Mô hình", "Hiệu chuẩn", "Giải thích", "Thay đổi", "Nhóm BN", "Duyệt ca"];
let GOAL = 0;
const FONT = "Calibri", W = 13.333, X0 = 0.55, CW = 12.2;
const P = { C: "Đinh Văn Quốc Chưởng", H: "Đoàn Thái Hùng", K: "Tôn Thiện Khoẻ", A: "Đặng Thái Hà", B: "Bùi Anh Chiến" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.title = "HeartGuard AI: bảy mục tiêu";
pres.author = "Nhóm 11";
pres.defineSlideMaster({
  title: "CONTENT", background: { color: K.white },
  objects: [
    { rect: { x: 0, y: 0, w: W, h: 0.78, fill: { color: "2E2B9F" } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.45, y: 0.06, w: 12.4, h: 0.66, fontSize: 26, bold: true, color: K.white, fontFace: FONT, align: "left", valign: "middle", margin: 0 }, text: "" } },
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
const STAT = (s, big, lab, x, y, w, color = K.red, fs = 24, h2 = 0.55) => {
  R(s, x, y, w, 0.5, color); T(s, big, x, y, w, 0.5, { fontSize: Math.min(fs, 24), bold: true, color: K.white, align: "center", valign: "middle" });
  R(s, x, y + 0.5, w, h2 + 0.03, K.tint); T(s, lab, x + 0.06, y + 0.5, w - 0.12, h2 + 0.03, { fontSize: 14, align: "center", valign: "middle" });
};
const BAR = (s, items, x, y, w, max, o = {}) => items.forEach(([lab, v, txt, c], i) => {
  const rh = o.rh || 0.44, yy = y + i * rh, lw = o.lw || 2.1, bw = Math.max(0.03, (w - lw - (o.vw || 0.85)) * v / max);
  T(s, lab, x, yy, lw - 0.12, rh, { fontSize: 14, valign: "middle", align: "right" });
  R(s, x + lw, yy + rh * 0.17, bw, rh * 0.66, c || K.soft);
  T(s, txt, x + lw + bw + 0.08, yy, 1.2, rh, { fontSize: 14, bold: true, valign: "middle", color: c && c !== K.soft ? c : K.text });
});
const MEAN = (s, t) => {
  R(s, X0, 6.5, CW, 0.56, REQT[GOAL]); R(s, X0, 6.5, 1.25, 0.56, ACC);
  T(s, "Ý nghĩa", X0, 6.5, 1.25, 0.56, { fontSize: 17, bold: true, color: K.white, align: "center", valign: "middle" });
  T(s, t, X0 + 1.4, 6.5, CW - 1.5, 0.56, { fontSize: t.length > 98 ? 16 : 17, bold: true, valign: "middle" });
};
const GOALS = ["Xử lý dữ liệu phân tán", "Huấn luyện và so sánh mô hình", "Đánh giá và hiệu chuẩn", "Giải thích cấp bệnh nhân", "Phát hiện thay đổi", "Nhất quán giữa các nhóm", "Xem xét thủ công"];
const S = (kick, title, who, notes, goal = 0) => {
  GOAL = goal; ACC = REQC[goal];
  const s = pres.addSlide({ masterName: "CONTENT" });
  s.addText(goal ? `Mục tiêu ${goal}. ${title}` : title, { placeholder: "title" });
  T(s, String(pres._slides.length), 11.3, 7.22, 1.75, 0.28, { fontSize: 11, color: K.white, align: "right", valign: "middle" });
  TAGS.forEach((nm, i) => {
    const x = X0 + i * 1.12, on = i + 1 === goal;
    R(s, x, 0.9, 1.08, 0.3, on ? ACC : K.tint);
    T(s, `${i + 1} ${nm}`, x, 0.9, 1.08, 0.3, { fontSize: 11, bold: on, color: on ? K.white : K.grey, align: "center", valign: "middle" });
  });
  T(s, [{ text: "Trình bày: ", options: { color: K.grey } }, { text: who, options: { bold: true, color: K.ink } }], 8.75, 0.9, 4.0, 0.3, { fontSize: 12, align: "right", valign: "middle" });
  s.addNotes(notes);
  return s;
};
let s;

// 1 ----------------------------------------------------------------
s = pres.addSlide({ masterName: "PLAIN" });
R(s, 0, 0, W, 2.55, K.ink);
T(s, "HeartGuard AI", 0.8, 0.45, 11.7, 0.8, { fontSize: 40, bold: true, color: K.white, align: "center", valign: "middle" });
T(s, "Dự đoán nguy cơ đáng tin cậy cho bệnh nhân suy tim trên MIMIC-IV với pipeline Spark phân tán", 0.8, 1.3, 11.7, 0.9, { fontSize: 22, color: K.white, align: "center", valign: "middle" });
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
s = S("Bố cục", "Nội dung trình bày", P.C,
  "Bài trình bày có bốn phần. Phần một: bài toán và các giải pháp hiện nay. Phần hai: bảy mục tiêu của đề và kiến trúc hệ thống. Phần ba là phần chính, đi lần lượt từng mục tiêu. Phần bốn: sản phẩm và kết luận.");
[["1", "Đặt vấn đề", "3–4", ["Bóc tách bài toán", "Giải pháp trên thế giới"]],
 ["2", "Cách giải quyết", "5–6", ["Bảy mục tiêu và số đo", "Kiến trúc hệ thống"]],
 ["4", "Sản phẩm", "19–21", ["Cổng người dùng", "Cổng quản trị, triển khai"]],
 ["5", "Kết luận", "22–23", ["Ý nghĩa và hạn chế", "Phân công công việc"]]].forEach(([k, t, pg, it], i) => {
  const x = i < 2 ? X0 : 9.93, y = 1.6 + (i % 2) * 2.6;
  R(s, x, y, 2.8, 2.35, K.tint, null, { round: true });
  T(s, `Phần ${k}, trang ${pg}`, x + 0.2, y + 0.16, 2.45, 0.3, { fontSize: 13, color: K.grey });
  T(s, t, x + 0.2, y + 0.46, 2.45, 0.42, { fontSize: 20, bold: true, valign: "middle" });
  T(s, it.map((q, j) => ({ text: q, options: { breakLine: j < it.length - 1, paraSpaceAfter: 6 } })), x + 0.2, y + 1.08, 2.45, 1.1, { fontSize: 15 });
});
R(s, 3.7, 1.6, 5.93, 4.95, K.navy, null, { round: true });
T(s, "Phần 3, trang 7–18", 3.98, 1.76, 5, 0.3, { fontSize: 13, color: "AEB7C9" });
T(s, "Bảy mục tiêu của đề", 3.98, 2.06, 5.3, 0.42, { fontSize: 20, bold: true, color: K.white, valign: "middle" });
["7–9", "10–11", "12–13", "14", "15–16", "17", "18"].forEach((pg, i) => {
  const y = 2.68 + i * 0.52;
  s.addText(String(i + 1), { shape: pres.shapes.OVAL, x: 3.98, y: y + 0.03, w: 0.36, h: 0.36, fontFace: FONT, fontSize: 14, bold: true, color: K.white, fill: { color: REQC[i + 1] }, line: { color: K.white, width: 1 }, align: "center", valign: "middle", margin: 0, objectName: id("goal") });
  T(s, GOALS[i], 4.5, y, 3.9, 0.42, { fontSize: 16, color: K.white, valign: "middle" });
  T(s, pg, 8.4, y, 0.95, 0.42, { fontSize: 14, color: "AEB7C9", align: "right", valign: "middle" });
});

// 3 ----------------------------------------------------------------
s = S("Bóc tách bài toán", "Bóc tách bài toán: một câu hỏi lâm sàng, ba bài toán dự đoán", P.C,
  "Suy tim ảnh hưởng hơn 60 triệu người. Mỗi lượt nhập viện có hai thời điểm bác sĩ phải quyết định: giờ thứ 24 và lúc ra viện. Từ đó nhóm em tách thành ba bài toán. P1: tử vong trong viện, dự đoán ở giờ 24. P2: tái nhập viện trong 30 ngày. P3: tử vong trong 90 ngày, đều dự đoán lúc ra viện. Về toán học, đặc trưng chỉ gồm các sự kiện đã lưu vào hệ thống trước mốc dự đoán; mục tiêu là tối đa PR-AUC với ràng buộc xác suất phải hiệu chuẩn, tức O/E gần 1.");
{
  const tx = [3.2, 5.0, 7.0, 8.5, 10.1], names = ["Nhập viện", "Giờ 24", "Ra viện", "+30 ngày", "+90 ngày"];
  tx.forEach((x, i) => { T(s, names[i], x - 0.7, 1.45, 1.4, 0.3, { fontSize: 14, bold: true, align: "center", valign: "middle" }); L(s, x, 1.78, x, 3.6, K.line, { arrow: false, w: 1 }); });
  T(s, "Tỷ lệ gặp", 10.95, 1.45, 1.78, 0.3, { fontSize: 14, bold: true, align: "right", valign: "middle" });
  [["P1", "Tử vong trong viện", 1, 2, "4,86%"], ["P2", "Tái nhập viện 30 ngày", 2, 3, "24,49%"], ["P3", "Tử vong 90 ngày", 2, 4, "10,06%"]].forEach(([k, t, a, b, r], i) => {
    const y = 1.88 + i * 0.58;
    T(s, [{ text: k + "  ", options: { bold: true, color: K.red } }, { text: t }], X0, y, 2.55, 0.44, { fontSize: 15, valign: "middle" });
    R(s, tx[0], y + 0.13, tx[a] - tx[0], 0.18, K.soft);
    R(s, tx[a], y + 0.13, tx[b] - tx[a], 0.18, K.red);
    s.addShape(pres.shapes.OVAL, { x: tx[a] - 0.13, y: y + 0.09, w: 0.26, h: 0.26, fill: { color: K.white }, line: { color: K.red, width: 2.5 }, objectName: id("mark") });
    T(s, r, 10.95, y, 1.78, 0.44, { fontSize: 20, bold: true, color: K.red, align: "right", valign: "middle" });
  });
  CAP(s, "Xám: dữ liệu được phép dùng. Vòng tròn: mốc dự đoán. Tím: khoảng xảy ra kết cục.", 3.2, 3.62, 7.5);
}
[["Vì sao khó", [["Quy mô: ", "606,6 triệu dòng, pandas hết bộ nhớ trên máy 32 GB"], ["Rò rỉ: ", "dễ dùng nhầm kết quả chưa có ở mốc dự đoán"], ["Tin cậy: ", "AUC cao vẫn có thể cho xác suất sai lệch"]]],
 ["Đầu vào và đầu ra", [["Vào: ", "80.746 lượt nhập viện của 31.423 bệnh nhân suy tim, 114–146 đặc trưng"], ["Ra: ", "xác suất đã hiệu chuẩn, mức nguy cơ, 5 yếu tố giải thích, cờ chuyển duyệt"]]]].forEach(([h, rows], i) => {
  const x = X0 + i * 4.15;
  H(s, h, x, 4.08, 3.85, K.red);
  T(s, rows.flatMap(([a, b], j) => [{ text: a, options: { bold: true } }, { text: b, options: { breakLine: j < rows.length - 1 } }]), x, 4.44, 3.85, 1.75, { fontSize: 15, paraSpaceAfter: 5 });
});
H(s, "Mô hình hoá", 8.9, 4.08, 3.8, K.red);
FX(s, "window", 8.9, 4.68, "đặc trưng chỉ gồm sự kiện đã lưu trước mốc dự đoán", 1.5);
CAP(s, "Chỉ dùng sự kiện đã lưu vào hệ thống trước mốc", 8.9, 4.87, 3.85);
FX(s, "objective", 8.9, 5.52, "tối đa AP với ràng buộc O/E gần 1", 1.5);
CAP(s, "Xếp hạng tốt nhất, với xác suất phải khớp thực tế", 8.9, 5.76, 3.85);
MEAN(s, "Ở mỗi mốc quyết định, bác sĩ biết ca nào cần ưu tiên và xác suất đó tin được đến đâu.");

// 4 ----------------------------------------------------------------
s = S("Giải pháp hiện nay trên thế giới", "Giải pháp hiện nay trên thế giới và khoảng trống", P.C,
  "Trên thế giới có năm nhóm giải pháp. Thang điểm lâm sàng đơn giản nhưng ROC-AUC chỉ 0,60 đến 0,75. Mô hình học máy trên bệnh án chủ yếu báo cáo AUC. MIMIC-Extract tiền xử lý trên một máy chủ. Khung AI đáng tin cậy mới là khuyến nghị. Giám sát drift dùng ngưỡng PSI cố định thì báo động giả khi lô nhỏ. Khoảng trống nhóm em hướng tới là nối các khâu này thành một quy trình có số đo ở từng khâu.");
TB(s, ["Nhóm giải pháp", "Tiêu biểu", "Đã làm được", "Còn thiếu", "HeartGuard AI bổ sung"], [
  [B("Thang điểm lâm sàng"), "GWTG-HF (2010), LACE (2010), HOSPITAL (2013)", "Vài biến, dễ tính tại giường", "ROC-AUC chỉ 0,60–0,75", B("114–146 đặc trưng, so trên cùng bệnh nhân")],
  [B("Học máy trên bệnh án"), "Tổng quan của Christodoulou (2019)", "Cây tăng cường nhỉnh hơn hồi quy", "Ít báo cáo hiệu chuẩn, nhóm con, drift", B("Tám lớp kiểm chứng quanh mô hình")],
  [B("Tiền xử lý MIMIC"), "MIMIC-Extract (2020), PostgreSQL", "Chuẩn hoá dữ liệu ICU", "Một máy chủ, không mở rộng", B("Spark trên S3 và EMR, lineage từng giá trị")],
  [B("Khung AI đáng tin cậy"), "TRIPOD+AI (2024)", "Hướng dẫn báo cáo và đánh giá", "Là khuyến nghị, chưa thành hệ thống", B("Thẻ tin cậy và hàng đợi duyệt chạy thật")],
  [B("Giám sát drift"), "PSI ngưỡng cố định; Rabanser (2019)", "Phát hiện dịch chuyển phân phối", "Báo động giả khi lô nhỏ", B("Ngưỡng theo cỡ lô, gắn với O/E để quyết định")],
], X0, 1.55, [2.1, 2.7, 2.35, 2.35, 2.63], { rowH: 0.78, left: [0, 1, 2, 3, 4], fs: 15 });
MEAN(s, "Khoảng trống không nằm ở một mô hình tốt hơn, mà ở một quy trình trọn vẹn trong đó mỗi khâu có số đo riêng.");

// 5 ----------------------------------------------------------------
s = S("Bảy mục tiêu", "Bảy mục tiêu của dự án và kết quả đo được", P.C,
  "Đây là khung của cả bài. Mỗi dòng là một mục tiêu của đề, câu hỏi thực tế mà nó trả lời, cách nhóm em giải quyết và kết quả đo được. Các trang sau đi lần lượt từng dòng.");
{
  const g = (i) => ({ text: `${i}. ${GOALS[i - 1]}`, options: { bold: true, color: REQC[i] } });
  const v = (t) => ({ text: t, options: { bold: true, fontSize: 16 } });
  TB(s, ["Mục tiêu", "Câu hỏi cần trả lời", "Cách giải quyết", "Kết quả đo được"], [
    [g(1), "Dữ liệu quá lớn thì xử lý thế nào?", "PySpark trên S3, Bronze–Silver–Gold", v("606,6 triệu dòng, nhanh 3,51×")],
    [g(2), "Mô hình nào hợp với dữ liệu này?", "Logistic, XGBoost, LightGBM; CV theo bệnh nhân", v("27 cấu hình, bootstrap ghép cặp")],
    [g(3), "Dự đoán có đúng, xác suất có khớp?", "Tập test mở một lần, hiệu chuẩn cross-fit", v("ROC-AUC 0,856; O/E 1,00–1,02")],
    [g(4), "Vì sao bệnh nhân này nguy cơ cao?", "SHAP, 5 yếu tố cho mỗi ca", v("Ổn định 0,94–0,98")],
    [g(5), "Dữ liệu đổi thì mô hình còn dùng được?", "PSI, phân loại miền, ba chiến lược bảo trì", v("O/E 1,26 → 1,16")],
    [g(6), "Có nhóm bệnh nhân nào bị thiệt?", "13 trục nhóm, hiệu chỉnh Holm", v("42 → 6 chênh lệch")],
    [g(7), "Khi nào phải để người quyết định?", "7 lý do gắn cờ, conformal, hàng đợi", v("Duyệt 10% ca, gặp 54,9% ca tử vong")],
  ], X0, 1.5, [3.2, 3.2, 3.18, 2.55], { rowH: 0.565, left: [0, 1, 2, 3], fs: 15 });
}
MEAN(s, "Dự án không chỉ đưa ra dự đoán, mà còn cho biết dự đoán đó tin được tới đâu và khi nào phải xem lại.");

// 6 ----------------------------------------------------------------
s = S("Kiến trúc hệ thống", "Kiến trúc hệ thống: bảy mục tiêu nằm ở khối nào", P.C,
  "Tầng dữ liệu chạy PySpark trên EC2 hoặc EMR, đi từ Bronze tới Gold, có cổng chất lượng chặn trước khi ghi Gold. Tầng mô hình và độ tin cậy chạy theo lượt: chia tập, huấn luyện, đánh giá, kiểm chứng rồi đóng gói. Tầng ứng dụng chạy liên tục, chỉ nạp gói mô hình đã kiểm chứng và không truy cập dữ liệu MIMIC thô. Số tròn đỏ ở góc mỗi khối là mục tiêu mà khối đó phục vụ.");
{
  const TC = [REQC[1], REQC[2], REQC[7]], TT = [REQT[1], REQT[2], REQT[7]];
  const bw = 1.47, gap = 0.22, bx = (c) => 2.62 + c * (bw + gap), ry = [1.68, 3.2, 4.72], bh = 0.95;
  [["Dữ liệu", "PySpark trên EC2, EMR; lưu ở Amazon S3"], ["Mô hình và độ tin cậy", "Chạy theo lượt, xong thì tắt máy"], ["Ứng dụng", "Docker Compose, chạy liên tục"]].forEach(([t, d], r) => {
    R(s, X0, ry[r] - 0.18, CW, bh + 0.36, TT[r]); R(s, X0, ry[r] - 0.18, 1.9, bh + 0.36, TC[r]);
    T(s, [{ text: t, options: { bold: true, fontSize: 16, breakLine: true } }, { text: d, options: { fontSize: 12 } }], X0 + 0.1, ry[r] - 0.1, 1.7, bh + 0.2, { color: K.white, align: "center", valign: "middle" });
  });
  const node = (c, r, t, d, goals = [], o = {}) => {
    R(s, bx(c), ry[r], bw, bh, o.fill || K.white, o.line || TC[r], { round: true, lw: 1.5, dash: o.dash });
    T(s, [{ text: t, options: { bold: true, fontSize: 14, breakLine: true } }, { text: d, options: { fontSize: 12, color: o.fill ? K.white : K.grey } }], bx(c) + 0.05, ry[r], bw - 0.1, bh, { align: "center", valign: "middle", color: o.fill ? K.white : K.text });
    goals.forEach((g, i) => s.addText(String(g), { shape: pres.shapes.OVAL, x: bx(c) + bw - 0.2 - i * 0.29, y: ry[r] - 0.15, w: 0.28, h: 0.28, fontFace: FONT, fontSize: 12, bold: true, color: K.white, fill: { color: REQC[g] }, align: "center", valign: "middle", margin: 0, objectName: id("goal") }));
  };
  const hz = (a, b, r, o = {}) => L(s, a < b ? bx(a) + bw : bx(a), ry[r] + bh / 2, a < b ? bx(b) : bx(b) + bw, ry[r] + bh / 2, TC[r], o);
  node(0, 0, "MIMIC-IV v3.1", "10 bảng nguồn", [], { fill: K.grey, line: K.grey });
  node(1, 0, "Bronze", "csv.gz gốc, chỉ đọc", [1]);
  node(2, 0, "Silver", "Parquet, lược đồ", [1]);
  node(3, 0, "Processed", "cohort, nhãn P1–P3", [1]);
  node(4, 0, "Cổng chất lượng", "lineage, cột cấm", [1], { dash: true, line: K.red });
  node(5, 0, "Gold", "114–146 đặc trưng", [1]);
  for (let i = 0; i < 5; i++) hz(i, i + 1, 0);
  node(5, 1, "Chia tập", "theo bệnh nhân, 70/15/15");
  node(4, 1, "Huấn luyện", "3 họ, CV 5 fold", [2]);
  node(3, 1, "Đánh giá", "AUC, F1, hiệu chuẩn", [3]);
  node(2, 1, "Độ tin cậy", "SHAP, drift, nhóm", [6, 5, 4]);
  node(1, 1, "Gói mô hình", "bất biến, SHA256");
  node(0, 1, "Giám sát lô Gold", "Data SLO, 6 trụ cột", [5], { dash: true, line: K.red });
  L(s, bx(5) + bw / 2, ry[0] + bh, bx(5) + bw / 2, ry[1], TC[1]);
  for (let i = 5; i > 1; i--) hz(i, i - 1, 1);
  node(0, 2, "PostgreSQL", "dự đoán, kiểm toán");
  node(1, 2, "API FastAPI", "dự đoán, giải thích", [4]);
  node(2, 2, "Gắn cờ", "7 lý do, conformal", [7]);
  node(3, 2, "Hàng đợi", "theo năng lực duyệt", [7]);
  node(4, 2, "Web React", "hai cổng");
  node(5, 2, "Bác sĩ, người duyệt", "xem và quyết định", [], { fill: K.grey, line: K.grey });
  L(s, bx(1) + bw / 2, ry[1] + bh, bx(1) + bw / 2, ry[2], TC[2]);
  hz(0, 1, 2, { both: true }); hz(1, 2, 2); hz(2, 3, 2); hz(3, 4, 2); hz(4, 5, 2, { both: true });
}
MEAN(s, "Tầng ứng dụng không chạm dữ liệu thô: chỉ gói mô hình đã qua kiểm chứng mới tới tay bác sĩ.");

// 7 ----------------------------------------------------------------
s = S("", "Khối lượng dữ liệu (workload) và vì sao cần Spark", P.H,
  "Workload của dự án là mười bảng MIMIC-IV, tổng 606,6 triệu dòng, 6,2 GB nén. Hai bảng chartevents và labevents chiếm gần hết. Riêng việc chuyển từ Bronze sang Silver mất 1.918,5 giây trên 8 lõi, thông lượng khoảng 282 đến 347 nghìn dòng mỗi giây với hai bảng lớn. pandas trên cùng máy 32 GB bị dừng vì hết bộ nhớ sau 244,9 giây khi mới nạp labevents, còn Spark làm xong cả job tạo đặc trưng P1 trong 193,4 giây.", 1);
[["606,6 triệu", "dòng trong 10 bảng MIMIC-IV"], ["6,2 GB", "csv.gz gốc, còn 3,5 GB Parquet"], ["1.918,5 s", "nạp Bronze sang Silver, 8 lõi"], ["546.028", "lượt nhập viện, lọc còn 80.746"]].forEach(([b, t], i) => STAT(s, b, t, X0 + i * 3.1, 1.45, 2.9, K.red, 24, 0.32));
H(s, "Năm bảng nguồn lớn (triệu dòng)", X0, 2.6, 6.2);
BAR(s, [["chartevents", 433.0, "433,0", K.red], ["labevents", 158.37, "158,4", K.red], ["omr", 7.75, "7,8", K.soft], ["diagnoses_icd", 6.36, "6,4", K.soft], ["admissions", 0.55, "0,5", K.soft]], X0, 2.98, 6.2, 433, { rh: 0.4, lw: 1.5 });
H(s, "Thời gian nạp Bronze sang Silver, 8 lõi", 7.2, 2.6, 5.55);
TB(s, ["Bảng", "Thời gian", "Nghìn dòng/giây"], [["chartevents", "1.247,7 s", "347,0"], ["labevents", "561,9 s", "281,9"], ["omr", "35,4 s", "219,0"], ["diagnoses_icd", "30,7 s", "207,3"]], 7.2, 2.98, [2.15, 1.5, 1.9], { rowH: 0.38 });
H(s, "Cùng máy 32 GB: pandas và Spark", X0, 5.15, 8);
[["pandas", "hết bộ nhớ sau 244,9 s, khi mới nạp bảng labevents", K.bad], ["Spark", "xong cả job đặc trưng P1 trong 193,4 s với 8 lõi", K.teal]].forEach(([b, t, c], i) => {
  const x = X0 + i * 6.2; R(s, x, 5.52, 1.35, 0.72, c); T(s, b, x, 5.52, 1.35, 0.72, { fontSize: 20, bold: true, color: K.white, align: "center", valign: "middle" });
  R(s, x + 1.35, 5.52, 4.65, 0.72, K.tint); T(s, t, x + 1.47, 5.52, 4.45, 0.72, { fontSize: 16, valign: "middle" });
});
MEAN(s, "Dữ liệu vượt quá bộ nhớ một máy, nên xử lý phân tán là điều kiện bắt buộc của dự án.");

s = S("", "Pipeline Spark: từ dữ liệu thô tới bảng đặc trưng", P.H,
  "Dữ liệu đi qua bốn lớp trên S3. Hai bảng lớn nhất là chartevents 433 triệu dòng và labevents 158 triệu dòng. Với nhánh xét nghiệm của P1, lọc sớm 20 loại xét nghiệm bỏ 61% số dòng ngay khi đọc; join với cohort bằng broadcast; cửa sổ thời gian dùng storetime, tức lúc kết quả được lưu. Cuối cùng còn 2,59 triệu phép đo, tổng hợp thành một dòng cho mỗi lượt nhập viện. Nhóm em cũng phát hiện 31,2% phép đo troponin T bị đọc thành giá trị thiếu và đã khôi phục.", 1);
[["Bronze", "10 bảng csv.gz gốc, 6,2 GB"], ["Silver", "Parquet có lược đồ, 3,5 GB"], ["Processed", "80.746 lượt, ba nhãn"], ["Gold", "Một dòng mỗi lượt, qua cổng"]].forEach(([t, d], i) => {
  const x = X0 + i * 3.11;
  R(s, x, 1.5, 2.8, 0.85, i === 3 ? K.teal : K.tint, null, { round: true });
  T(s, [{ text: t, options: { bold: true, fontSize: 17, breakLine: true } }, { text: d, options: { fontSize: 14, color: i === 3 ? "FFFFFF" : K.grey } }], x + 0.1, 1.5, 2.6, 0.85, { align: "center", valign: "middle", color: i === 3 ? K.white : K.text });
  if (i < 3) L(s, x + 2.83, 1.925, x + 3.09, 1.925, K.teal);
});
H(s, "Phễu xét nghiệm của P1 (triệu dòng)", X0, 2.62, 6.6);
BAR(s, [["labevents gốc", 158.37, "158,37", K.soft], ["Lọc 20 loại xét nghiệm", 61.94, "61,94", K.soft], ["Join cohort suy tim", 20.27, "20,27", K.soft], ["Cửa sổ [−6h, +24h]", 2.59, "2,59", K.red]], X0, 3.0, 6.7, 158.37, { rh: 0.5, lw: 2.25 });
H(s, "Chặn rò rỉ thông tin tương lai", X0, 5.18, 6.6);
FX(s, "window", X0, 5.67, "cửa sổ đặc trưng", 1.55);
T(s, "s(e) là lúc kết quả được lưu; mọi giá trị khác rỗng phải truy được về nguồn", 4.35, 5.4, 3.0, 0.6, { fontSize: 14, color: K.grey, valign: "middle" });
H(s, "Ba quyết định có số đo", 7.85, 2.62, 4.88);
[["−61%", "số dòng đọc, nhờ lọc 20 xét nghiệm ngay từ Parquet"], ["−22%", "thời gian chạy, nhờ broadcast cohort thay cho shuffle (253,4 s còn 198,2 s)"], ["24.073", "phép đo troponin T (31,2%) được khôi phục từ chuỗi như “<0,01”"]].forEach(([b, t], i) => {
  const y = 3.05 + i * 1.02;
  T(s, b, 7.85, y, 1.6, 0.8, { fontSize: 28, bold: true, color: K.red, valign: "middle" });
  T(s, t, 9.5, y, 3.23, 0.8, { fontSize: 15, valign: "middle" });
});
MEAN(s, "Mô hình chỉ học từ những gì bác sĩ thực sự đã biết tại thời điểm dự đoán.");

// 8 ----------------------------------------------------------------
s = S("", "Khả năng mở rộng: 8 lõi nhanh 3,51×, 2 node nhanh 1,65×", P.H,
  "Đối chứng là pandas: đọc labevents trên máy 32 GB thì hết bộ nhớ sau 244,9 giây. Với Spark, từ 1 lên 8 lõi, thời gian giảm từ 678,7 xuống 193,4 giây. Theo định luật Amdahl, phần tuần tự khoảng 18% nên không thể đạt 8 lần. Thêm máy hiệu quả hơn thêm lõi: hai node EMR đạt hiệu suất 83%, trong khi 2 lên 4 lõi trên một máy chỉ đạt 78%, vì mỗi node có băng thông S3 và đĩa riêng.", 1);
H(s, "Thời gian tạo đặc trưng P1 trên toàn cohort", X0, 1.45, 6.4);
IMG(s, "scaling", X0, 1.8, 6.3, "Thời gian chạy theo số lõi: 678,7; 391,3; 250,2; 193,4 giây");
CAP(s, "Trung vị ba lần chạy trên EC2 m5.2xlarge", X0, 5.78, 6.3);
TB(s, ["Cấu hình", "Thời gian", "Speedup", "Hiệu suất"], [
  ["pandas, một máy", { text: "Hết bộ nhớ", options: { bold: true, color: K.bad } }, "–", "–"],
  ["EC2, 1 lõi", "678,7 s", "1,00", "100%"],
  ["EC2, 4 lõi", "250,2 s", "2,71", "68%"],
  [B("EC2, 8 lõi"), B("193,4 s"), B("3,51"), "44%"],
  ["EMR, 1 node", "445,2 s", "1,00", "100%"],
  [B("EMR, 2 node"), B("269,3 s"), B("1,65"), "83%"],
], 7.35, 1.5, [1.75, 1.33, 1.1, 1.2], { rowH: 0.4, hi: [3, 5], fs: 15 });
H(s, "Công thức đo và giới hạn", 7.35, 4.42, 5.3);
FX(s, "speedup", 7.35, 5.12, "speedup và hiệu suất", 1.4);
FX(s, "amdahl", 7.35, 5.75, "định luật Amdahl, phần tuần tự 0,18", 1.4);
T(s, "Phần tuần tự 18% giới hạn việc thêm lõi", 10.85, 5.42, 1.88, 0.66, { fontSize: 14, color: K.grey, valign: "middle" });
MEAN(s, "Dữ liệu lớn hơn thì thêm máy, không phải viết lại mã: cùng một chương trình chạy trên EC2 và cụm EMR.");

// 9 ----------------------------------------------------------------
s = S("", "Các mô hình và lý do chọn", P.K,
  "Bảng Gold là dữ liệu bảng cỡ vừa, khoảng 73 nghìn dòng, nhiều giá trị thiếu có ý nghĩa lâm sàng, và lớp dương hiếm. Vì vậy nhóm em chọn hồi quy logistic làm mốc nền, vì đơn giản và trên dữ liệu lâm sàng thường gần bằng mô hình phức tạp. XGBoost và LightGBM là cây tăng cường, thường tốt nhất trên dữ liệu bảng và tính được SHAP chính xác. Mạng nơ-ron sâu không được chọn vì cỡ dữ liệu này cây tăng cường thường tốt hơn. Thang điểm lâm sàng được dùng làm đối chứng.", 2);
H(s, "Bảng Gold của P1", X0, 1.45, 8);
[["73.768", "lượt nhập viện: cỡ vừa"], ["114", "đặc trưng dạng bảng"], ["77%", "lượt thiếu sinh hiệu ICU"], ["4,86%", "ca dương: lớp hiếm"]].forEach(([b, t], i) => STAT(s, b, t, X0 + i * 3.1, 1.78, 2.9, K.red, 30, 0.3));
TB(s, ["Mô hình", "Vì sao chọn để so sánh", "Điểm cần lưu ý", "Vai trò sau so sánh"], [
  [B("Hồi quy logistic"), "Đơn giản, đọc được hệ số; trên dữ liệu lâm sàng thường gần bằng mô hình phức tạp", "Chỉ học quan hệ tuyến tính trên log-odds", "Mốc nền cho cả ba bài"],
  [B("XGBoost"), "Cây tăng cường, mạnh trên dữ liệu bảng cỡ vừa; tự xử lý giá trị thiếu; TreeSHAP tính chính xác", "Nhạy tham số: dò Optuna tăng PR-AUC từ 0,229 lên 0,322", { text: "Được chọn cho P1 và P3", options: { bold: true, color: K.red } }],
  [B("LightGBM"), "Cùng họ cây tăng cường, huấn luyện nhanh hơn: CV P1 mất 10,7 s so với 18,4 s", "Thua XGBoost ở P1, P3; ngang ở P2", { text: "Được chọn cho P2", options: { bold: true, color: K.red } }],
], X0, 2.95, [1.9, 5.0, 2.83, 2.4], { rowH: 0.62, left: [0, 1, 2, 3], fs: 15 });
T(s, [{ text: "Không chọn mạng nơ-ron sâu: ", options: { bold: true } }, { text: "với dữ liệu bảng cỡ này, cây tăng cường thường tốt hơn (Grinsztajn, 2022).  " }, { text: "Thang điểm lâm sàng: ", options: { bold: true } }, { text: "dùng làm đối chứng ở mục tiêu 3." }], X0, 5.55, CW, 0.6, { fontSize: 15, valign: "middle" });
MEAN(s, "Mô hình được chọn vì hợp với dữ liệu và giải thích được, không phải vì phức tạp hơn.");

// 10 ---------------------------------------------------------------
s = S("", "So sánh: XGBoost thắng ở P1, P3; LightGBM ở P2", P.K,
  "Mỗi họ có ba cấu hình trên ba bài, tổng 27 cấu hình. Mỗi chấm là một fold, vạch là trung bình. Chênh lệch trung bình nhỏ hơn dao động giữa các fold, nên không thể chọn bằng mắt. Nhóm em đặt luật trước: mô hình phức tạp hơn chỉ được chọn khi khoảng tin cậy 95% của chênh lệch PR-AUC, tính bằng 1.000 lần bootstrap ghép cặp theo bệnh nhân, không chứa 0. Ở P2 khoảng này chứa 0, hai mô hình cây ngang nhau, nên chọn LightGBM có PR-AUC kiểm định chéo cao hơn rất ít.", 2);
H(s, "PR-AUC của từng fold, chia theo bệnh nhân", X0, 1.45, 6.6);
IMG(s, "cv", X0, 1.82, 6.6, "PR-AUC từng fold của ba mô hình trên ba bài toán");
CAP(s, "LR: hồi quy logistic; LGBM: LightGBM; XGB: XGBoost. Vạch ngang và số: trung bình 5 fold.", X0, 5.4, 6.6);
H(s, "Chênh lệch PR-AUC, bootstrap ghép cặp", 7.55, 1.45, 5.18);
const ok = { text: "có", options: { bold: true, color: K.teal } }, no = { text: "không", options: { bold: true, color: K.bad } };
TB(s, ["Bài", "So sánh", "Δ", "CI 95%", "Khác biệt"], [
  [B("P1"), "XGB − LGBM", "+0,0079", "0,0038; 0,0117", ok],
  ["", "XGB − LR", "+0,0137", "0,0048; 0,0222", ok],
  [B("P2"), "LGBM − XGB", "−0,0002", "−0,0016; 0,0014", no],
  ["", "LGBM − LR", "+0,0068", "0,0033; 0,0107", ok],
  [B("P3"), "XGB − LGBM", "+0,0069", "0,0042; 0,0100", ok],
  ["", "XGB − LR", "+0,0198", "0,0114; 0,0275", ok],
], 7.55, 1.85, [0.45, 1.22, 0.9, 1.66, 0.95], { fs: 13, rowH: 0.38, left: [0, 1] });
H(s, "Luật chọn đặt trước khi xem kết quả", 7.55, 4.75, 5.18);
FX(s, "select", 7.55, 5.27, "chọn A khi khoảng tin cậy của chênh lệch không chứa 0", 1.42);
T(s, "27 cấu hình = 3 họ × 3 cấu hình (mặc định, trọng số lớp, Optuna 50 lượt) × 3 bài", 7.55, 5.55, 5.18, 0.55, { fontSize: 14, color: K.grey, valign: "middle" });
MEAN(s, "Lựa chọn dựa trên bằng chứng thống kê, không dựa vào chênh lệch ngẫu nhiên giữa các lần chia dữ liệu.");

// 11 ---------------------------------------------------------------
s = S("", "Đánh giá trên tập test: ROC-AUC, PR-AUC, F1", P.K,
  "Tập test chỉ mở một lần sau khi chốt mô hình. P1 đạt ROC-AUC 0,856, PR-AUC 0,344, gấp khoảng 7 lần tỷ lệ nền. P3 đạt 0,802. P2 khó nhất, 0,681, nằm trong khoảng 0,60 đến 0,72 mà các nghiên cứu thường đạt. PR-AUC là chỉ số chính vì lớp dương hiếm. So với thang điểm lâm sàng trên cùng bệnh nhân, mô hình đều cao hơn: 0,776 so với 0,656 của GWTG-HF.", 3);
TB(s, ["Bài", "Mô hình", "ROC-AUC", "PR-AUC", "F1", "Brier", "O/E"], [
  [B("P1"), B("XGBoost"), B("0,856"), B("0,344"), B("0,380"), B("0,0382"), B("1,01")],
  ["", "Hồi quy logistic", "0,835", "0,303", "0,349", "0,0394", "0,99"],
  [B("P2"), B("LightGBM"), B("0,681"), B("0,415"), B("0,457"), B("0,1709"), B("1,02")],
  ["", "Hồi quy logistic", "0,673", "0,408", "0,453", "0,1721", "1,02"],
  [B("P3"), B("XGBoost"), B("0,802"), B("0,353"), B("0,385"), B("0,0777"), B("1,00")],
  ["", "Hồi quy logistic", "0,783", "0,302", "0,355", "0,0802", "0,99"],
], X0, 1.55, [0.6, 1.95, 1.05, 1.0, 0.85, 0.95, 0.8], { rowH: 0.42, left: [0, 1], hi: [0, 2, 4], fs: 15 });
H(s, "Vì sao dùng ba chỉ số", X0, 4.7, 7.2);
[["ap", "Chỉ số chính: lớp dương hiếm", 0], ["f1", "Chọn ngưỡng HIGH", 3.0], ["lift", "So với tỷ lệ nền", 5.1]].forEach(([f, t, dx]) => { FX(s, f, X0 + dx, 5.36, t, 1.5); CAP(s, t, X0 + dx, 5.78, 2.8, { fontSize: 13 }); });
H(s, "So với thang điểm lâm sàng, cùng bệnh nhân", 8.35, 1.5, 4.4);
CAP(s, "ROC-AUC, dự đoán ngoài fold trên tập phát triển", 8.35, 1.82, 4.4);
BAR(s, [["GWTG-HF", 0.656 - 0.5, "0,656", K.soft], ["Mô hình P1", 0.776 - 0.5, "0,776", K.red], ["LACE", 0.607 - 0.5, "0,607", K.soft], ["HOSPITAL", 0.643 - 0.5, "0,643", K.soft], ["Mô hình P2", 0.68 - 0.5, "0,680", K.red]], 8.35, 2.18, 4.38, 0.28, { rh: 0.44, lw: 1.3, vw: 0.8 });
CAP(s, "Thanh bắt đầu từ 0,5 (đoán ngẫu nhiên)", 8.35, 4.4, 4.4);
STAT(s, "7,0×", "PR-AUC P1 so với tỷ lệ nền trên tập test", 8.35, 4.85, 2.05);
STAT(s, "0,681", "P2 khó nhất, ngang mức 0,60–0,72 đã công bố", 10.7, 4.85, 2.05, K.ink);
MEAN(s, "Kết quả đo trên bệnh nhân mô hình chưa từng gặp, và so với thang điểm lâm sàng hiện có.");

// 12 ---------------------------------------------------------------
s = S("", "Hiệu chuẩn: nói 20% thì khoảng 20% gặp biến cố", P.A,
  "Hiệu chuẩn trả lời câu hỏi: xác suất hiển thị có khớp thực tế không. Ba đồ thị trên tập test đều bám sát đường chéo. Nhóm em so ba cách: không hiệu chuẩn, Platt và isotonic, bằng cross-fit, rồi chọn cách có Brier thấp nhất. P1 và P2 đã tốt sẵn nên không cần hiệu chuẩn, P3 chọn Platt. Bài học quan trọng: huấn luyện có trọng số lớp làm Brier tăng 2 đến 4 lần dù AUC gần như không đổi, nên nhóm em không dùng.", 3);
H(s, "Đường hiệu chuẩn trên tập test", X0, 1.45, 7.3);
IMG(s, "reliability", X0, 1.78, 7.35, "Đường hiệu chuẩn của P1, P2, P3 trên tập test, bám sát đường chéo");
H(s, "Bốn công thức đo và hiệu chỉnh", X0, 4.7, 7.3);
[["brier", "sai số bình phương", 0], ["ece", "độ lệch theo nhóm", 1.95], ["oe", "quan sát : dự đoán", 4.1], ["platt", "hiệu chuẩn Platt", 5.7]].forEach(([f, t, dx]) => { FX(s, f, X0 + dx, 5.36, t, 1.2); CAP(s, t, X0 + dx, 5.74, 1.8, { fontSize: 13 }); });
H(s, "Chọn cách hiệu chuẩn bằng cross-fit", 8.35, 1.45, 4.4);
TB(s, ["Bài", "Cách chọn", "Slope", "ECE", "O/E test"], [
  [B("P1"), "Không cần", "1,02", "0,0028", B("1,01")],
  [B("P2"), "Không cần", "1,02", "0,0045", B("1,02")],
  [B("P3"), "Platt", "1,00", "0,0032", B("1,00")],
], 8.35, 1.85, [0.55, 1.18, 0.75, 0.9, 1.0], { rowH: 0.4, left: [0, 1] });
CAP(s, "Đã so ba cách: không hiệu chuẩn, Platt, isotonic", 8.35, 3.5, 4.4);
H(s, "Trọng số lớp làm hỏng xác suất (Brier P1)", 8.35, 4.0, 4.4);
BAR(s, [["LR mặc định", 0.0396, "0,0396", K.soft], ["LR trọng số", 0.1578, "0,1578", K.bad], ["LGBM mặc định", 0.0396, "0,0396", K.soft], ["LGBM trọng số", 0.112, "0,1120", K.bad]], 8.35, 4.36, 4.38, 0.1578, { rh: 0.42, lw: 1.55, vw: 0.8 });
MEAN(s, "Bác sĩ đọc được con số xác suất như một tỷ lệ thật, không chỉ là thứ hạng nguy cơ.");

// 13 ---------------------------------------------------------------
s = S("", "Giải thích từng bệnh nhân bằng SHAP", P.K,
  "Với mỗi bệnh nhân, thẻ tin cậy hiển thị năm yếu tố đẩy nguy cơ lên hoặc xuống, kèm giá trị đo. SHAP phân rã đúng đầu ra của mô hình thành tổng đóng góp từng đặc trưng. Nhóm em kiểm bốn tính chất: tính cộng, ổn định giữa năm fold, che yếu tố quan trọng thì dự đoán đổi gấp 6 đến 12 lần che ngẫu nhiên, và chiều tác động khớp y văn. Ảnh là ca demo tổng hợp, không phải bệnh nhân thật.", 4);
H(s, "Thẻ giải thích của một bệnh nhân", X0, 1.45, 7);
{
  const ph = path.join(__dirname, "..", "figures", "ui", "risk_card.png"), w = 7.1, h = w * 800 / 2090;
  s.addImage({ path: ph, x: X0, y: 1.82, w, h, altText: "Thẻ tin cậy: xác suất 29,9%, năm yếu tố SHAP", objectName: id("img") });
  CAP(s, "Ca demo tổng hợp với gói mô hình demo, không phải bệnh nhân thật", X0, 4.57, w);
}
H(s, "SHAP cộng lại đúng bằng dự đoán", X0, 4.98, 4);
FX(s, "shap", X0, 5.65, "logit p bằng tổng đóng góp", 1.65);
T(s, "Mỗi yếu tố có một phần đóng góp: dương là tăng nguy cơ, âm là giảm. Sai số tính cộng dưới 10⁻⁵.", 3.5, 5.32, 4.2, 0.66, { fontSize: 14, color: K.grey, valign: "middle" });
H(s, "Bốn phép kiểm lời giải thích", 8.05, 1.45, 4.7);
TB(s, ["Phép kiểm", "P1", "P2", "P3"], [
  ["Sai số tính cộng", "< 10⁻⁵", "< 10⁻⁵", "< 10⁻⁵"],
  ["Ổn định giữa 5 fold", B("0,97"), B("0,94"), B("0,98")],
  ["Che top 5 / ngẫu nhiên", B("6,1×"), B("11,6×"), B("7,1×")],
  ["Đúng chiều y văn", "35/41", "40/53", "43/53"],
], 8.05, 1.85, [2.52, 0.72, 0.72, 0.72], { rowH: 0.38 });
H(s, "Che yếu tố quan trọng thì dự đoán đổi mạnh (P1)", 8.05, 3.9, 4.7);
IMG(s, "deletion", 8.25, 4.2, 3.4, "Đường cong xoá P1: che theo SHAP so với che ngẫu nhiên");
MEAN(s, "Bác sĩ thấy lý do của từng ca, đối chiếu được với hồ sơ và biết khi nào nên nghi ngờ mô hình.");

// 14 ---------------------------------------------------------------
s = S("", "Phát hiện thay đổi dữ liệu (data drift)", P.B,
  "Dữ liệu được chia theo năm giai đoạn. Đo từng cột bằng PSI, và đo tổng thể bằng một bộ phân loại miền: nếu phân biệt được lô mới với lô cũ thì dữ liệu đã đổi. AUC miền tăng từ 0,73 lên 0,99, cột đổi mạnh nhất là nơi nhập viện. Với từng lô Gold mới, module giám sát dùng ngưỡng PSI lấy từ dữ liệu không drift theo cỡ lô, nên ít báo động giả. Trên 170 sự cố mô phỏng, module bắt 99,4%, so với 35,3% của cổng chất lượng ban đầu. Các sự cố do nhóm tự thiết kế trên dữ liệu giả.", 5);
H(s, "Bộ phân loại miền, so với 2008–2010", X0, 1.45, 5.0);
IMG(s, "domain", X0, 1.8, 4.7, "AUC miền tăng từ 0,73 lên 0,99");
H(s, "Cột đổi nhiều nhất (PSI, lô 2020–2022)", 5.75, 1.45, 4.4);
IMG(s, "psi", 5.75, 1.85, 4.3, "PSI của năm cột đổi nhiều nhất");
STAT(s, "91/114", "cột vượt ngưỡng ở lô 2020–2022", 10.45, 1.8, 2.28, K.red, 30);
STAT(s, "3,7 → 7,9%", "tỷ lệ tử vong P1 theo giai đoạn", 10.45, 3.1, 2.28, K.ink, 26);
H(s, "Đo thay đổi của từng cột", X0, 4.88, 5.2);
FX(s, "psi", X0, 5.45, "PSI", 1.35);
FX(s, "psinull", 2.95, 5.45, "ngưỡng null theo cỡ lô", 1.35);
CAP(s, "Ngưỡng lấy từ dữ liệu không đổi, theo cỡ lô: báo động giả chỉ khoảng 1%", X0, 5.83, 6.2, { fontSize: 13 });
H(s, "Giám sát từng lô: tỷ lệ bắt được 170 sự cố mô phỏng", 7.0, 4.36, 5.75);
BAR(s, [["Cổng chất lượng", 35.3, "35,3%", K.soft], ["Thêm PSI > 0,25", 58.8, "58,8%", K.soft], ["Đề xuất", 99.4, "99,4%", K.red]], 7.0, 4.68, 5.73, 100, { rh: 0.4, lw: 1.65 });
CAP(s, "Báo động giả 0,2% trên 510 lô sạch; phát hiện trung bình sau 12,7 phút", 7.0, 5.89, 5.73, { fontSize: 13 });
MEAN(s, "Lô dữ liệu lỗi bị chặn hoặc cảnh báo trước khi tới mô hình, thay vì âm thầm làm sai dự đoán.");

// 15 ---------------------------------------------------------------
s = S("", "Phát hiện thay đổi mô hình và cách bảo trì", P.B,
  "Để đo thay đổi mô hình, nhóm em huấn luyện trên 2008–2013 rồi đánh giá từng giai đoạn sau. ROC-AUC giữ 0,833, nghĩa là xếp hạng vẫn đúng. Nhưng O/E tăng lên 1,26: thực tế có nhiều ca tử vong hơn dự đoán 26%. Ba chiến lược được so: giữ nguyên, hiệu chỉnh intercept và huấn luyện lại. Hiệu chỉnh intercept đưa O/E về 1,16 với chi phí thấp nhất; huấn luyện lại cho PR-AUC cao hơn, 0,374. Ở P2 thì cả thứ hạng cũng giảm, ROC-AUC còn 0,628, nên cần cải thiện đặc trưng.", 5);
H(s, "O/E của P1 khi huấn luyện trên 2008–2013", X0, 1.45, 6.4);
IMG(s, "maintenance", X0, 1.82, 6.4, "O/E theo giai đoạn của ba chiến lược bảo trì");
CAP(s, "O/E > 1: số ca tử vong thật nhiều hơn dự đoán", X0, 5.7, 6.4);
H(s, "Ba chiến lược trên lô 2020–2022", 7.4, 1.45, 5.3);
TB(s, ["Chiến lược", "ROC-AUC", "PR-AUC", "O/E"], [
  ["Giữ nguyên", "0,833", "0,348", { text: "1,26", options: { bold: true, color: K.red } }],
  [B("Hiệu chỉnh intercept"), "0,833", "0,348", { text: "1,16", options: { bold: true, color: K.teal } }],
  ["Huấn luyện lại", "0,833", B("0,374"), "1,20"],
], 7.4, 1.85, [2.3, 1.05, 1.05, 0.93], { rowH: 0.42, fs: 15 });
H(s, "Sửa bằng một tham số", 7.4, 3.8, 5.3);
FX(s, "recal", 7.4, 4.32, "hiệu chỉnh hệ số chặn a", 1.6);
T(s, "a học từ các giai đoạn đã có nhãn trước đó", 9.95, 4.05, 2.78, 0.55, { fontSize: 14, color: K.grey, valign: "middle" });
H(s, "Khi nào làm gì", 7.4, 4.78, 5.3);
T(s, [{ text: "O/E lệch, ROC-AUC giữ nguyên: ", options: { bold: true } }, { text: "hiệu chỉnh intercept (P1)", options: { breakLine: true } }, { text: "ROC-AUC cũng giảm: ", options: { bold: true } }, { text: "bổ sung đặc trưng, học lại (P2 còn 0,628)", options: { breakLine: true } }, { text: "Cả hai ổn định: ", options: { bold: true } }, { text: "giữ nguyên (P3)" }], 7.4, 5.12, 5.33, 0.95, { fontSize: 15 });
MEAN(s, "Drift dữ liệu mạnh chưa có nghĩa mô hình hỏng; quyết định bảo trì phải dựa trên O/E và PR-AUC.");

// 16 ---------------------------------------------------------------
s = S("", "Nhất quán giữa các nhóm bệnh nhân: 42 chênh lệch còn 6", P.B,
  "Nhóm em đánh giá trên 13 trục nhóm bệnh nhân: giới, tuổi, chủng tộc, bảo hiểm, ICU và các trục khác. So hàng chục nhóm thì sẽ có nhiều chênh lệch chỉ do ngẫu nhiên, nên phải hiệu chỉnh Holm. 42 chênh lệch thô còn 6, trong đó 5 ở P2. Ở P2, mô hình kém hơn ở người từ 80 tuổi, 0,645 so với 0,715 ở nhóm trẻ. Với nhóm hiệu chuẩn kém nhất của mỗi bài, hiệu chuẩn lại riêng đưa O/E về 1,00. Chủng tộc và bảo hiểm chỉ dùng để kiểm tra, không làm đầu vào.", 6);
H(s, "ROC-AUC theo giới, tuổi và chủng tộc", X0, 1.45, 6.6);
IMG(s, "subgroup", X0, 1.8, 6.4, "ROC-AUC và khoảng tin cậy 95% theo nhóm bệnh nhân, P1 và P2");
CAP(s, "Đỏ: CI 95% không chứa mức chung, chưa hiệu chỉnh đa so sánh", X0, 5.96, 6.4);
H(s, "Số chênh lệch có ý nghĩa", 7.4, 1.45, 5.3);
T(s, [{ text: "42", options: { color: K.grey } }, { text: "  →  ", options: { color: K.grey } }, { text: "6", options: { color: K.red } }], 7.4, 1.78, 2.6, 0.8, { fontSize: 44, bold: true, valign: "middle" });
FX(s, "holm", 9.95, 2.18, "hiệu chỉnh Holm", 1.35);
T(s, "Hiệu chỉnh Holm", 11.55, 1.95, 1.2, 0.46, { fontSize: 14, color: K.grey, valign: "middle" });
TB(s, ["Bài", "Số nhóm", "Thô", "Sau Holm", "Còn lại ở"], [
  [B("P1"), "46", "4", B("1"), "không ghi nhận chủng tộc"],
  [B("P2"), "53", "23", B("5"), "tuổi, nơi ra viện, chủng tộc"],
  [B("P3"), "51", "15", B("0"), "không còn"],
], 7.4, 2.75, [0.45, 0.88, 0.5, 0.9, 2.6], { rowH: 0.36, fs: 13, left: [0, 4] });
H(s, "Hiệu chuẩn lại nhóm kém nhất (O/E)", 7.4, 4.5, 5.3);
TB(s, ["Bài", "Nhóm", "Trước", "Sau"], [
  [B("P1"), "Bảo hiểm khác, không ICU", "1,48", { text: "1,00", options: { bold: true, color: K.teal } }],
  [B("P2"), "Không ghi nhận chủng tộc", "0,41", { text: "1,00", options: { bold: true, color: K.teal } }],
  [B("P3"), "Mỹ Latinh", "0,81", { text: "1,00", options: { bold: true, color: K.teal } }],
], 7.4, 4.9, [0.5, 3.03, 0.9, 0.9], { rowH: 0.32, left: [0, 1] });
MEAN(s, "Biết rõ mô hình kém ở nhóm nào và sửa được, thay vì chỉ báo cáo một con số trung bình.");

// 17 ---------------------------------------------------------------
s = S("", "Xem xét thủ công: duyệt 10% ca, gặp 54,9% ca tử vong", P.A,
  "Ca được chuyển cho người khi có một trong bảy lý do hoặc cờ conformal, tức mô hình không loại được khả năng nào. Các ca có cờ được xếp ưu tiên và giới hạn theo năng lực người duyệt. Trên tập test, duyệt 10% số ca đã gặp 54,9% ca tử vong P1, duyệt 20% gặp 69,6%. Conformal bảo đảm tập dự đoán chứa kết cục thật khoảng 90%, đo được 90,0 và 89,8%. Kết quả thẳng thắn: cờ conformal và cờ gần ngưỡng tách được ca khó, còn cờ ngoài phân phối thì chưa.", 7);
[["Dự đoán", "xác suất đã hiệu chuẩn"], ["Gắn cờ", "7 lý do + conformal"], ["Xếp ưu tiên", "nguy cơ cao trước"], ["Người duyệt", "theo năng lực 10–20%"], ["Nhật ký", "chỉ ghi thêm"]].forEach(([t, d], i) => {
  const x = X0 + i * 2.48;
  R(s, x, 1.48, 2.2, 0.78, i === 3 ? K.red : K.tint, null, { round: true });
  T(s, [{ text: t, options: { bold: true, fontSize: 16, breakLine: true } }, { text: d, options: { fontSize: 13, color: i === 3 ? K.white : K.grey } }], x + 0.05, 1.48, 2.1, 0.78, { align: "center", valign: "middle", color: i === 3 ? K.white : K.text });
  if (i < 4) L(s, x + 2.22, 1.87, x + 2.46, 1.87, K.red);
});
H(s, "Khi nào chuyển cho người", X0, 2.5, 3.5);
T(s, ["Nguy cơ cao", "Gần ngưỡng HIGH", "Năm mô hình fold lệch nhau", "Thiếu nhiều dữ liệu", "Thiếu xét nghiệm chính", "Ngoài phân phối", "Ngoài khoảng sinh lý"].map((t, i) => ({ text: t, options: { bullet: { type: "number" }, breakLine: i < 6, paraSpaceAfter: 4 } })), X0, 2.86, 3.4, 2.3, { fontSize: 15 });
T(s, [{ text: "Cờ conformal: ", options: { bold: true, color: K.red } }, { text: "tập dự đoán chứa cả hai kết cục, mô hình không phân định được" }], X0, 5.25, 3.4, 0.8, { fontSize: 15 });
H(s, "Tỷ lệ biến cố gặp được (tập test)", 4.3, 2.5, 5.0);
IMG(s, "capacity", 4.3, 2.84, 4.95, "Tỷ lệ biến cố gặp được theo tỷ lệ ca duyệt");
H(s, "Bảo đảm của conformal", 9.55, 2.5, 3.2);
FX(s, "conformal", 9.55, 2.98, "độ phủ tối thiểu 1 trừ alpha cho từng lớp", 1.1);
TB(s, ["Độ phủ", "Lớp 0", "Lớp 1"], [[B("P1"), "90,0%", "89,8%"], [B("P2"), "90,1%", "90,5%"], [B("P3"), "89,7%", "91,1%"]], 9.55, 3.25, [1.0, 1.09, 1.09], { rowH: 0.34 });
H(s, "ROC-AUC của P1", 9.55, 4.78, 3.2);
T(s, [{ text: "0,62", options: { bold: true, color: K.bad, fontSize: 24 } }, { text: " có cờ conformal", options: { breakLine: true } }, { text: "0,91", options: { bold: true, color: K.teal, fontSize: 24 } }, { text: " không có cờ" }], 9.55, 5.1, 3.2, 0.95, { fontSize: 15 });
MEAN(s, "Máy xử lý ca dễ, người tập trung vào ca nguy cơ cao hoặc khó; mọi quyết định đều truy vết được.");

// 18 ---------------------------------------------------------------
s = S("Sản phẩm: cổng người dùng", "Sản phẩm: màn hình dự đoán cho bác sĩ", P.B,
  "Đây là sản phẩm. Bác sĩ nhập ca hoặc đọc giá trị xét nghiệm từ file PDF, rồi bấm Dự đoán. Thẻ tin cậy gom kết quả của các mục tiêu: xác suất đã hiệu chuẩn, mức nguy cơ, độ tin cậy kèm lý do, năm yếu tố SHAP, và trạng thái chuyển xem xét thủ công. Ảnh chụp từ ứng dụng chạy với gói mô hình demo và ca tổng hợp.");
{
  const h = IMG(s, "ui_predict", X0, 1.45, 7.4, "Màn hình dự đoán một ca của cổng người dùng");
  s.addShape(pres.shapes.RECTANGLE, { x: X0, y: 1.45, w: 7.4, h, fill: { color: K.white, transparency: 100 }, line: { color: K.line, width: 1 }, objectName: id("frame") });
  CAP(s, "Ứng dụng chạy với gói mô hình demo và ca tổng hợp, không phải bệnh nhân thật", X0, 1.45 + h + 0.03, 7.5);
}
[["3", "Xác suất đã hiệu chuẩn", "29,9%, mức CAO, kèm vạch ngưỡng"], ["7", "Độ tin cậy có lý do", "THẤP: các mô hình bất đồng, khác dữ liệu huấn luyện"], ["4", "Năm yếu tố ảnh hưởng nhất", "Lactate 4,70 và BUN 72 đẩy nguy cơ lên"], ["7", "Chuyển xem xét thủ công", "Tự vào hàng đợi với ưu tiên 1"], ["1", "Đọc phiếu xét nghiệm PDF", "Điền sẵn biểu mẫu, quy đổi đơn vị"]].forEach(([g, t, d], i) => {
  const y = 1.5 + i * 0.93;
  s.addText(g, { shape: pres.shapes.OVAL, x: 8.45, y: y + 0.03, w: 0.42, h: 0.42, fontFace: FONT, fontSize: 16, bold: true, color: K.white, fill: { color: REQC[g] }, align: "center", valign: "middle", margin: 0, objectName: id("goal") });
  T(s, [{ text: t, options: { bold: true, fontSize: 17, breakLine: true } }, { text: d, options: { fontSize: 14, color: K.grey } }], 9.03, y, 3.7, 0.85);
});
MEAN(s, "Một màn hình trả lời đủ ba câu: nguy cơ bao nhiêu, vì sao, có tin được không. Số tròn là mục tiêu.");

// 19 ---------------------------------------------------------------
s = S("Sản phẩm: danh sách ưu tiên và hàng đợi duyệt", "Sản phẩm: danh sách ưu tiên và hàng đợi duyệt", P.B,
  "Bên trái là danh sách ưu tiên hằng ngày: tải lên file CSV các bệnh nhân, chọn năng lực duyệt, hệ thống xếp hạng và nêu lý do từng ca. Bên phải là hàng đợi của người duyệt: mỗi ca có mức ưu tiên, nguy cơ, lý do, và đi qua các trạng thái PENDING, IN_REVIEW, REVIEWED hoặc ESCALATED. Mọi thay đổi được ghi vào nhật ký kiểm toán.");
[["ui_worklist", X0, "Danh sách ưu tiên hằng ngày", "Tải CSV cả khoa, chọn năng lực duyệt; mỗi ca có hạng và lý do"], ["ui_reviews", 6.8, "Hàng đợi xem xét thủ công", "Bốn trạng thái, từ PENDING tới REVIEWED; mọi thay đổi vào nhật ký"]].forEach(([f, x, t, d]) => {
  H(s, t, x, 1.45, 5.9);
  const h = IMG(s, f, x, 1.85, 5.93, t);
  s.addShape(pres.shapes.RECTANGLE, { x, y: 1.85, w: 5.93, h, fill: { color: K.white, transparency: 100 }, line: { color: K.line, width: 1 }, objectName: id("frame") });
  T(s, d, x, 5.88, 5.93, 0.4, { fontSize: 14, color: K.grey, valign: "middle" });
});
MEAN(s, "Mục tiêu 7 thành việc hằng ngày của khoa: xếp sẵn ca cần xem theo nguồn lực đang có.");

// 20 ---------------------------------------------------------------
s = S("Sản phẩm: giám sát và triển khai", "Sản phẩm: giám sát sau triển khai và công nghệ", P.C,
  "Cổng quản trị có trang giám sát drift: so từng lô dự đoán với tham chiếu trong gói mô hình, nhập kết cục thật để tính lại ROC-AUC và O/E, và đưa ra việc cần làm. Về triển khai, ứng dụng đã chạy bằng Docker trên EC2 với ba gói mô hình thật từ S3, đạt 17/17 kiểm tra đầu cuối và 213/213 test tự động. Máy chỉ bật khi chạy, tổng chi phí các lần tạo cụm EMR dưới 3 USD.");
{
  H(s, "Trang giám sát drift của cổng quản trị", X0, 1.45, 6.9);
  const h = IMG(s, "ui_drift", X0, 1.85, 6.5, "Trang giám sát drift");
  s.addShape(pres.shapes.RECTANGLE, { x: X0, y: 1.85, w: 6.5, h, fill: { color: K.white, transparency: 100 }, line: { color: K.line, width: 1 }, objectName: id("frame") });
}
H(s, "Đã kiểm thử và triển khai", 7.55, 1.45, 5.2);
STAT(s, "17/17", "kiểm tra đầu–cuối trên EC2 với ba gói mô hình thật", 7.55, 1.8, 2.45, K.red, 30);
STAT(s, "213/213", "test tự động đạt", 10.28, 1.8, 2.45, K.red, 30);
STAT(s, "< 3 USD", "tổng chi phí các lần tạo cụm EMR", 7.55, 3.05, 2.45, K.ink, 30);
STAT(s, "SHA256", "khoá gói mô hình và bản chia tập", 10.28, 3.05, 2.45, K.ink, 30);
TB(s, ["Tầng", "Công nghệ"], [
  [B("Lưu trữ, xử lý"), "S3, Parquet, PySpark, EC2, EMR"],
  [B("Mô hình"), "XGBoost, LightGBM, Optuna, SHAP"],
  [B("Ứng dụng"), "FastAPI, PostgreSQL 16, React, nginx"],
  [B("Vận hành"), "Docker Compose, GitHub Actions"],
], 7.55, 4.25, [1.6, 3.58], { rowH: 0.35, left: [0, 1] });
MEAN(s, "Sau khi triển khai, hệ thống vẫn biết khi nào mô hình cần hiệu chỉnh hoặc học lại.");

// 21 ---------------------------------------------------------------
s = S("Kết luận", "Kết luận: bốn ý nghĩa lớn nhất của dự án", P.C,
  "Bốn ý nghĩa. Một: xử lý được dữ liệu mà một máy không xử lý nổi. Hai: xác suất khớp thực tế, tốt hơn thang điểm lâm sàng. Ba: độ tin cậy là của cả hệ thống, năm trong tám loại lỗi đã thực sự xuất hiện và được lớp kiểm chứng phát hiện, không phải nhờ AUC. Bốn: máy và người phối hợp. Hạn chế: dữ liệu một bệnh viện, EMR mới đo hai điểm, P2 còn khó, sự cố dữ liệu là mô phỏng. Hướng tiếp theo là kiểm định ngoài, kể cả dữ liệu Việt Nam, và thử nghiệm cùng bác sĩ.");
[["3,51×", "Xử lý được dữ liệu một máy không kham nổi", "606,6 triệu dòng, 8 lõi nhanh hơn 3,51 lần, trong khi pandas hết bộ nhớ", "Mục tiêu 1"],
 ["1,00–1,02", "Xác suất khớp thực tế", "ROC-AUC 0,856 / 0,681 / 0,802 và O/E gần 1 trên cả ba bài; hơn thang điểm lâm sàng", "Mục tiêu 2, 3"],
 ["5/8", "Phát hiện lỗi mà AUC không cho thấy", "Năm trong tám loại lỗi đã xuất hiện thật và bị bắt; 42 chênh lệch giữa các nhóm còn 6", "Mục tiêu 5, 6"],
 ["54,9%", "Máy và người chia việc hợp lý", "Mỗi ca có 5 yếu tố giải thích; duyệt 10% ca gặp hơn nửa số ca tử vong trong viện", "Mục tiêu 4, 7"]].forEach(([b, t, d, g], i) => {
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
T(s, "Nguyên mẫu nghiên cứu, không dùng cho quyết định lâm sàng.", X0, 6.5, CW, 0.3, { fontSize: 13, color: K.grey, valign: "middle" });

// 22 ---------------------------------------------------------------
s = S("Phân công công việc", "Phân công công việc", P.C, "Đây là phân công của nhóm. Nhóm em xin cảm ơn thầy cô và xin nhận câu hỏi.");
TB(s, ["Thành viên", "Phần việc chính", "Mục tiêu"], [
  [B(P.C + " (trưởng nhóm)"), "Kiến trúc; pipeline Silver–Gold; cổng chất lượng, lineage; chia tập; giám sát sự cố dữ liệu; vận hành AWS", "1, 5"],
  [B(P.H), "Nạp Bronze; pipeline Bronze–Silver; phễu labevents; đo hiệu năng Spark trên EC2 và EMR", "1"],
  [B(P.K), "Ba họ mô hình; Optuna; kiểm định chéo và bootstrap; mở tập test; đóng gói mô hình; SHAP", "2, 3, 4"],
  [B(P.A), "Cohort và nhãn; thang điểm lâm sàng; hiệu chuẩn và ngưỡng; quy trình duyệt ca", "3, 7"],
  [B(P.B), "Nhóm bệnh nhân; drift; phân tích độ nhạy; API, PostgreSQL, ứng dụng web, Docker", "5, 6"],
], X0, 1.55, [3.4, 7.43, 1.3], { rowH: 0.74, left: [0, 1], fs: 16 });
T(s, "Cảm ơn thầy cô đã lắng nghe. Nhóm xin nhận câu hỏi.", X0, 6.2, CW, 0.5, { fontSize: 20, bold: true, color: K.red, valign: "middle" });

pres.writeFile({ fileName: OUT }).then((f) => console.log("wrote", f, pres._slides.length));
