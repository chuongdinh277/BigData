// HeartGuard AI — slide thuyết trình 30 phút (pptxgenjs, bộ slide có theme + layout).
//   npm install pptxgenjs@3.12.0 && node report/slides/build_slides.js report/HeartGuard_AI_Nhom11.pptx
// Số liệu trên slide lấy từ results/ (dữ liệu thật đã kiểm chứng); slide nào ghi "sau lượt C/D" cập nhật khi có kết quả.
// Màu theme: nếu đặt SKILL_DIR (công cụ apply_theme.js) thì ghi bảng màu vào theme của file; không có thì vẫn dựng được.
const pptxgen = require("pptxgenjs");
const path = require("path");
let applyTheme = async () => {};
try { ({ applyTheme } = require(process.env.SKILL_DIR + "/scripts/apply_theme.js")); } catch (e) { /* không bắt buộc */ }

const OUT = process.argv[2] || "HeartGuard_AI_Nhom11.pptx";
const THEME = {
  name: "HeartGuard",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1B1F2B", lt1: "FFFFFF", dk2: "3A4152", lt2: "F3F1F2",
    accent1: "B3122E", accent2: "1F7A70", accent3: "E3A33B", accent4: "6B7280",
    accent5: "F4D7DC", accent6: "D7ECE9", hlink: "1F7A70", folHlink: "6B7280",
  },
};
const HEX = THEME.colors;
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "HeartGuard AI — Nhóm 11";
pres.author = "Nhóm 11";
const C = pres.SchemeColor;

// ---------------- layouts ----------------
pres.defineSlideMaster({
  title: "TITLE_DARK",
  background: { color: HEX.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.1, w: 11.7, h: 1.6, fontSize: 40, bold: true, color: C.background1, valign: "bottom", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.9, w: 11.7, h: 1.2, fontSize: 18, color: C.accent5, valign: "top" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.lt1 },
  margin: [0.5, 0.6, 0.6, 0.6],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 32, bold: true, color: C.text1, valign: "middle", align: "left" }, text: "" } },
    { text: { text: "HeartGuard AI · Nhóm 11 · INT3229", options: { x: 0.6, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: C.accent4 } } },
  ],
  slideNumber: { x: 12.2, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: HEX.accent4 },
});
pres.defineSlideMaster({
  title: "SECTION",
  background: { color: HEX.accent1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.6, w: 11.7, h: 1.3, fontSize: 40, bold: true, color: C.background1, align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.9, w: 11.7, h: 1.0, fontSize: 18, color: C.background1 }, text: "" } },
  ],
});

// ---------------- helpers ----------------
let n = 0;
const card = (s, x, y, w, h, fill) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x, y, w, h, rectRadius: 0.12, fill: { color: fill || C.background2 }, line: { type: "none" }, objectName: `card-${++n}`,
});
const text = (s, t, o) => s.addText(t, { isTextBox: true, fontSize: 17, color: C.text1, valign: "top", margin: 0.08, objectName: `txt-${++n}`, ...o });
const dot = (s, x, y, label, fill) => {
  s.addShape(pres.shapes.OVAL, { x, y, w: 0.62, h: 0.62, fill: { color: fill || C.accent1 }, line: { type: "none" }, objectName: `dot-${++n}` });
  s.addText(String(label), { isTextBox: true, x, y, w: 0.62, h: 0.62, align: "center", valign: "middle", fontSize: 16, bold: true, color: C.background1, margin: 0, objectName: `dotlbl-${n}` });
};
const bullets = (items, size = 16) => items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1, paraSpaceAfter: 6, fontSize: size + 2 } }));
const stat = (s, x, y, w, big, label, color) => {
  card(s, x, y, w, 1.9);
  text(s, big, { x: x + 0.2, y: y + 0.15, w: w - 0.4, h: 0.95, fontSize: 40, bold: true, color: color || C.accent1, fontFace: THEME.headFontFace });
  text(s, label, { x: x + 0.2, y: y + 1.1, w: w - 0.4, h: 0.7, fontSize: 14, color: C.text2 });
};
const chartStyle = (title) => ({
  showTitle: !!title, title, titleFontSize: 14, titleColor: HEX.dk1, titleFontFace: "+mn-lt",
  catAxisLabelColor: HEX.dk2, valAxisLabelColor: HEX.dk2, catAxisLabelFontSize: 14, valAxisLabelFontSize: 12,
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt",
  valGridLine: { color: "E5E7EB", size: 0.5 }, catGridLine: { style: "none" }, showLegend: false,
  showValue: true, dataLabelFontSize: 14, dataLabelColor: HEX.dk1,
});
const S = (layout, section) => pres.addSlide({ masterName: layout, sectionTitle: section });

// =====================================================================================================
pres.addSection({ title: "Mở đầu" });
let s = S("TITLE_DARK", "Mở đầu");
s.addText("HeartGuard AI: dự đoán nguy cơ đáng tin cậy cho bệnh nhân suy tim", { placeholder: "title" });
s.addText("Đề tài 4 · Trustworthy Heart Failure Risk Intelligence · MIMIC-IV v3.1 · Apache Spark trên AWS\nNhóm 11: Đinh Văn Quốc Chưởng, Tôn Thiện Khoẻ, Đặng Thái Hà, Bùi Anh Chiến, Đoàn Thái Hùng", { placeholder: "body" });
s.addNotes("Chào thầy cô. Nhóm 11 trình bày HeartGuard AI: hệ thống dự đoán nguy cơ cho bệnh nhân suy tim trên MIMIC-IV, xử lý dữ liệu bằng Spark trên AWS, và trọng tâm là làm cho dự đoán ĐÁNG TIN CẬY. Thời lượng khoảng 30 phút, gồm 5 phần: bài toán, dữ liệu và pipeline, mô hình, lớp độ tin cậy, hệ thống và demo.");

s = S("CONTENT", "Mở đầu");
s.addText("Ba câu hỏi bác sĩ cần trả lời cho một bệnh nhân suy tim", { placeholder: "title" });
stat(s, 0.6, 1.6, 3.9, "4,86%", "P1 · tử vong trong viện, dự đoán ở giờ 24 · 73.768 lượt nhập viện");
stat(s, 4.72, 1.6, 3.9, "24,49%", "P2 · tái nhập viện ngoài kế hoạch trong 30 ngày · 72.666 lượt", C.accent2);
stat(s, 8.84, 1.6, 3.9, "10,06%", "P3 · tử vong 90 ngày sau xuất viện · 75.285 lượt", C.accent3);
text(s, [{ text: "Vì sao \"chính xác\" là chưa đủ: ", options: { bold: true } }, { text: "xác suất có thể lệch mức, mô hình có thể dựa vào tín hiệu vô nghĩa, kém ở một nhóm bệnh nhân, trôi theo thời gian, hoặc tự tin sai ở ca thiếu dữ liệu. Đề yêu cầu một hệ thống đáng tin cậy, không chỉ một mô hình." }],
  { x: 0.6, y: 3.9, w: 12.1, h: 1.2, fontSize: 17 });
text(s, "Tỷ lệ là tỷ lệ ca dương trong quần thể của từng bài; lớp dương hiếm nên PR-AUC là chỉ số chính.", { x: 0.6, y: 5.3, w: 12.1, h: 0.5, fontSize: 12, color: C.accent4 });
s.addNotes("Ba bài toán trên cùng cohort suy tim. Điểm mấu chốt: tỷ lệ dương rất khác nhau, P1 chỉ 4,86%, nên ROC-AUC dễ đẹp mà vô dụng; nhóm dùng PR-AUC làm chỉ số chính và luôn báo kèm lift so với tỷ lệ nền.");

s = S("CONTENT", "Mở đầu");
s.addText("Bảy yêu cầu của đề và thành phần đáp ứng", { placeholder: "title" });
const req = [
  ["Pipeline đặc trưng phân tán", "Spark Bronze → Silver → Gold trên S3, kiểm tra lineage"],
  ["So sánh mô hình nền phù hợp", "LR, XGBoost, LightGBM, Dummy, GWTG-HF / HOSPITAL / LACE"],
  ["ROC-AUC, PR-AUC, F1, hiệu chuẩn", "CI bootstrap theo bệnh nhân, O/E, slope, ECE, DCA"],
  ["Giải thích từng bệnh nhân", "SHAP có 4 kiểm chứng, thẻ tin cậy"],
  ["Drift dữ liệu và mô hình", "PSI + ngưỡng null, bộ phân loại miền, 3 chiến lược bảo trì"],
  ["Nhất quán giữa nhóm", "13 trục kể cả giao nhau, CI, nhóm kém nhất"],
  ["Xem xét thủ công", "7 lý do gắn cờ, hàng đợi + nhật ký kiểm toán"],
];
req.forEach(([a, b], i) => {
  const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4;
  const x = 0.6 + col * 6.2, y = 1.55 + row * 1.3;
  dot(s, x, y + 0.12, i + 1, i < 4 ? C.accent1 : C.accent2);
  text(s, a, { x: x + 0.8, y, w: 5.2, h: 0.45, fontSize: 17, bold: true });
  text(s, b, { x: x + 0.8, y: y + 0.45, w: 5.2, h: 0.6, fontSize: 16, color: C.text2 });
});
s.addNotes("Đây là bản đồ của cả bài. Mỗi yêu cầu của đề ứng với một thành phần cụ thể trong mã nguồn và một bằng chứng trong results. Báo cáo LaTeX có bảng truy vết đầy đủ.");

// =====================================================================================================
pres.addSection({ title: "Dữ liệu và pipeline" });
s = S("SECTION", "Dữ liệu và pipeline");
s.addText("Dữ liệu lớn và pipeline Spark", { placeholder: "title" });
s.addText("MIMIC-IV v3.1 · 10 GB nén · labevents và chartevents hàng trăm triệu dòng", { placeholder: "body" });

s = S("CONTENT", "Dữ liệu và pipeline");
s.addText("Kiến trúc bốn tầng, trao đổi qua hợp đồng dữ liệu", { placeholder: "title" });
const flow = [["Bronze", "csv.gz gốc\nchỉ đọc"], ["Silver", "Parquet\nschema cố định"], ["Gold", "P1 · P2 · P3\nqua cổng PASSED"], ["Mô hình + độ tin cậy", "CV, hiệu chuẩn,\nSHAP, drift, review"], ["API + Web", "FastAPI, PostgreSQL\nReact 2 cổng"]];
flow.forEach(([h, b], i) => {
  const x = 0.6 + i * 2.5;
  card(s, x, 1.8, 2.2, 2.2, i < 3 ? C.accent5 : C.accent6);
  text(s, h, { x: x + 0.1, y: 1.95, w: 2.0, h: 0.6, fontSize: 18, bold: true, align: "center" });
  text(s, b, { x: x + 0.1, y: 2.6, w: 2.0, h: 1.2, fontSize: 16, align: "center", color: C.text2 });
  if (i < 4) s.addShape(pres.shapes.RIGHT_TRIANGLE, { x: x + 2.25, y: 2.75, w: 0.2, h: 0.3, rotate: 90, fill: { color: C.accent4 }, line: { type: "none" }, objectName: `arrow-${i}` });
});
text(s, bullets([
  "S3 riêng tư (DUA PhysioNet), EC2 m5.2xlarge chạy theo lượt rồi tự tắt",
  "Hợp đồng Gold liệt kê cột được phép và cột cấm (chống rò rỉ)",
  "Thư viện trustworthy_ai dùng chung cho báo cáo và API: số trên web = số trong báo cáo",
]), { x: 0.6, y: 4.5, w: 12.1, h: 2.0 });
s.addNotes("Bốn tầng tách biệt. Spark chỉ chạy theo lô trên EC2; ứng dụng chỉ nạp gói mô hình đã đóng băng. Thư viện độ tin cậy dùng chung nên xác suất, ngưỡng, cờ review trên web khớp đúng với báo cáo.");

s = S("CONTENT", "Dữ liệu và pipeline");
s.addText("Phễu cohort: từ 546 nghìn lượt còn 73.768 lượt cho P1", { placeholder: "title" });
s.addChart(pres.charts.BAR, [{ name: "Lượt nhập viện", labels: ["Toàn bộ MIMIC-IV", "Có mã suy tim", "Thời gian hợp lệ, ≥18 tuổi", "Quần thể P1 (còn nằm viện giờ 24)"], values: [546028, 80767, 80746, 73768] }],
  { x: 0.6, y: 1.5, w: 7.6, h: 5.2, barDir: "bar", chartColors: [HEX.accent1], ...chartStyle(""), dataLabelFormatCode: "#,##0", valAxisHidden: true, catAxisOrientation: "maxMin" });
card(s, 8.6, 1.6, 4.1, 5.0);
text(s, bullets([
  "31.423 bệnh nhân suy tim; 15.105 lượt suy tim là chẩn đoán chính",
  "P1 loại 6.977 lượt ra viện trước giờ 24 và 417 ca tử vong trước giờ 24",
  "Chia 70/15/15 theo bệnh nhân, seed 42, khoá bằng sha256",
  "0 ca lệch khi kiểm tra chéo nhãn giữa các nguồn",
], 15), { x: 8.8, y: 1.8, w: 3.7, h: 4.6 });
s.addNotes("Phễu cohort trên dữ liệu thật. Chia tập theo bệnh nhân để mô hình không nhớ bệnh nhân; mã sha256 của bản chia được khoá trong configs và mọi script kiểm tra trước khi chạy.");

s = S("CONTENT", "Dữ liệu và pipeline");
s.addText("Spark làm việc lớn: lọc sớm, broadcast join, AQE", { placeholder: "title" });
const opt = [["Lọc sớm", "Chỉ giữ 20 itemid ngay khi đọc labevents; Parquet bỏ qua row group không liên quan"], ["Broadcast join", "Bảng cohort nhỏ phát tới mọi executor, bảng xét nghiệm lớn không phải shuffle"], ["AQE", "Gộp partition nhỏ sau shuffle, xử lý lệch dữ liệu"], ["Schema cố định", "Không suy luận kiểu trên csv.gz (tránh đọc 2 lần, đoán sai)"]];
opt.forEach(([h, b], i) => {
  const x = 0.6 + (i % 2) * 6.2, y = 1.55 + Math.floor(i / 2) * 1.55;
  card(s, x, y, 5.9, 1.35);
  text(s, h, { x: x + 0.2, y: y + 0.1, w: 5.5, h: 0.45, fontSize: 18, bold: true, color: C.accent1 });
  text(s, b, { x: x + 0.2, y: y + 0.55, w: 5.5, h: 0.75, fontSize: 16 });
});
text(s, [{ text: "Bằng chứng: ", options: { bold: true } }, { text: "physical plan được lưu (BroadcastHashJoin khi bật, SortMergeJoin + Exchange khi tắt); benchmark strong scaling 1/2/4/8 core, weak scaling, ablation, và pandas nạp toàn bộ labevents trên cùng máy (lượt C)." }],
  { x: 0.6, y: 4.8, w: 12.1, h: 1.2, fontSize: 17 });
text(s, "Đo sơ bộ GĐ1 (mẫu 10%): local[1] 77,1 s → local[3] 29,3 s, speedup 2,63×. Bản đầy đủ thay thế số này sau lượt C.", { x: 0.6, y: 6.1, w: 12.1, h: 0.5, fontSize: 12, color: C.accent4 });
s.addNotes("Đây là phần Big Data. Benchmark GĐ1 chỉ đo chi phí cố định nên nhóm thiết kế lại: strong scaling trên toàn cohort, weak scaling, ablation từng tối ưu, và cho pandas thử nạp toàn bộ labevents trên cùng máy. Kết quả lượt C sẽ điền vào slide này.");

s = S("CONTENT", "Dữ liệu và pipeline");
s.addText("Độ tin cậy bắt đầu từ việc đọc đúng một con số", { placeholder: "title" });
stat(s, 0.6, 1.6, 3.9, "31,2%", "phép đo troponin T bị coi nhầm là thiếu (24.073 / 77.209)");
stat(s, 4.72, 1.6, 3.9, "99,9%", "eGFR ngoại trú thiếu vì kết quả ghi \">60\"", C.accent3);
stat(s, 8.84, 1.6, 3.9, "0", "giá trị đặc trưng không truy được nguồn — điều kiện để ghi Gold", C.accent2);
text(s, bullets([
  "Máy xét nghiệm trả chuỗi \"<0.01\", \">60\" khi ngoài khoảng đo; cột số rỗng → pipeline cũ coi là thiếu",
  "Dataset v1.1 đọc chuỗi thành số + cờ censored; mô hình cũ vẫn \"chạy tốt\" nên không chỉ số nào phát hiện",
  "Kiểm tra lineage từng giá trị đã chặn một lần ghi Gold sai ngày 29/11 cho tới khi sửa",
]), { x: 0.6, y: 3.9, w: 12.1, h: 2.4 });
s.addNotes("Câu chuyện quan trọng nhất về dữ liệu. Troponin là dấu ấn tim quan trọng, vậy mà 31% phép đo bị coi là thiếu. Mô hình vẫn học được rằng 'thiếu troponin' là tín hiệu, nên các chỉ số hiệu năng không phát hiện. Kiểm tra lineage là cổng bắt buộc: nó đã chặn một lần ghi Gold sai.");

// =====================================================================================================
pres.addSection({ title: "Mô hình" });
s = S("SECTION", "Mô hình");
s.addText("Mô hình và đánh giá trung thực", { placeholder: "title" });
s.addText("Chia theo bệnh nhân · CV 5 fold · bootstrap ghép cặp · test mở một lần", { placeholder: "body" });

s = S("CONTENT", "Mô hình");
s.addText("Quy trình đánh giá không cho phép tự lừa mình", { placeholder: "title" });
const steps = [["Chia theo bệnh nhân", "70/15/15, sha256"], ["CV 5 fold", "GroupKFold, dự đoán ngoài fold"], ["Bootstrap ghép cặp", "CI của ΔPR-AUC"], ["Luật chọn đặt trước", "phức tạp hơn phải hơn có ý nghĩa"], ["Test mở 1 lần", "test_lock.json"]];
steps.forEach(([h, b], i) => {
  const x = 0.6 + i * 2.5;
  dot(s, x + 0.8, 1.7, i + 1, i === 4 ? C.accent1 : C.accent2);
  text(s, h, { x, y: 2.45, w: 2.3, h: 0.5, fontSize: 16, bold: true, align: "center" });
  text(s, b, { x, y: 2.95, w: 2.3, h: 0.7, fontSize: 13, align: "center", color: C.text2 });
});
card(s, 0.6, 4.1, 12.1, 2.4);
text(s, bullets([
  "Mọi phân tích độ tin cậy (hiệu chuẩn, SHAP, nhóm con, review) chạy trên dự đoán ngoài fold của tập phát triển",
  "So với Dummy (PR-AUC = tỷ lệ nền) và thang điểm lâm sàng GWTG-HF, HOSPITAL, LACE trên cùng tập con",
  "Cổng chất lượng tự động: ROC-AUC > 0,95 bị coi là dấu hiệu rò rỉ; O/E phải trong [0,8; 1,25]",
]), { x: 0.8, y: 4.25, w: 11.7, h: 2.1 });
s.addNotes("Nguyên tắc: không để mình tự lừa mình. Tập test chỉ mở một lần sau khi nhóm họp chốt, và lần mở được ghi lại. Luật chọn mô hình được viết trước khi xem kết quả.");

s = S("CONTENT", "Mô hình");
s.addText("Cây tăng cường đạt PR-AUC 0,32, gấp 6,7 lần tỷ lệ nền", { placeholder: "title" });
s.addChart(pres.charts.BAR, [{ name: "PR-AUC", labels: ["LightGBM", "XGBoost", "Logistic Regression", "Dummy (tỷ lệ nền)"], values: [0.3223, 0.3202, 0.3019, 0.0483] }],
  { x: 0.6, y: 1.5, w: 7.4, h: 5.1, barDir: "col", chartColors: [HEX.accent1, HEX.accent1, HEX.accent2, HEX.accent4], ...chartStyle("PR-AUC trên validation P1 (Dataset v1.1)"), dataLabelFormatCode: "0.000", valAxisMinVal: 0, valAxisMaxVal: 0.4 });
card(s, 8.4, 1.6, 4.3, 5.0);
text(s, bullets([
  "ROC-AUC: LightGBM 0,845 · XGBoost 0,846 · LR 0,834",
  "Brier 0,039 ở bản không dùng trọng số lớp; có trọng số thì Brier tăng 2–4 lần",
  "Hai mô hình cây gần như ngang nhau → chọn bằng CV + bootstrap + hiệu chuẩn",
  "Kết quả test và CI 95%: sau lượt D",
], 15), { x: 8.6, y: 1.8, w: 3.9, h: 4.6 });
s.addNotes("Số trên validation P1 của Dataset v1.1, Optuna 50 lượt. Cây tăng cường hơn LR khoảng 0,02 PR-AUC. Câu hỏi là chênh lệch đó có ý nghĩa không: bootstrap ghép cặp trả lời, và luật đặt trước quyết định. Trọng số lớp phá hiệu chuẩn nên bản tốt nhất không dùng.");

// =====================================================================================================
pres.addSection({ title: "Độ tin cậy" });
s = S("SECTION", "Độ tin cậy");
s.addText("Lớp độ tin cậy", { placeholder: "title" });
s.addText("Hiệu chuẩn · giải thích · thiếu dữ liệu · nhóm con · drift · xem xét thủ công", { placeholder: "body" });

s = S("CONTENT", "Độ tin cậy");
s.addText("\"30%\" phải nghĩa là 30%: hiệu chuẩn và ngưỡng", { placeholder: "title" });
const cal = [["Chọn bằng cross-fit", "none / Platt / isotonic, chọn theo Brier trên dự đoán ngoài fold"], ["Đo đủ 4 góc", "O/E, calibration slope, intercept, ECE + reliability diagram"], ["Ngưỡng có ý nghĩa", "HIGH = tối đa F1; MEDIUM = vẫn bắt ≥ 80% ca dương"], ["Giá của cảnh báo", "tỷ lệ cảnh báo, PPV, NNE = 1/PPV, Decision Curve"]];
cal.forEach(([h, b], i) => {
  const y = 1.55 + i * 1.25;
  dot(s, 0.6, y + 0.1, i + 1, C.accent2);
  text(s, h, { x: 1.4, y, w: 4.6, h: 0.45, fontSize: 17, bold: true });
  text(s, b, { x: 1.4, y: y + 0.45, w: 4.6, h: 0.7, fontSize: 16, color: C.text2 });
});
card(s, 6.6, 1.6, 6.1, 4.9, C.accent6);
text(s, [{ text: "Vì sao quan trọng\n", options: { bold: true, fontSize: 18, breakLine: true } }, { text: "Bác sĩ đọc con số, không đọc thứ hạng. Một mô hình xếp hạng tốt nhưng nói \"30%\" khi thực tế 10% sẽ dẫn tới quyết định sai. Trọng số lớp tăng nhẹ độ nhạy nhưng phá hiệu chuẩn; hiệu chuẩn khôi phục xác suất đúng mức mà không đổi thứ hạng.", options: { fontSize: 17 } }],
  { x: 6.85, y: 1.8, w: 5.6, h: 4.5 });
s.addNotes("Hiệu chuẩn chọn bằng cross-fitting nên đánh giá không lạc quan. Ngưỡng đặt trên xác suất đã hiệu chuẩn, và mỗi ngưỡng đi kèm giá của nó: bao nhiêu phần trăm ca bị cảnh báo, phải xem bao nhiêu ca để gặp một ca dương.");

s = S("CONTENT", "Độ tin cậy");
s.addText("Giải thích từng ca, và kiểm chứng lời giải thích", { placeholder: "title" });
const shap = [["Đúng về toán", "giá trị nền + ΣSHAP = logit(p), sai số < 10⁻³"], ["Ổn định", "Spearman, Jaccard top-20 giữa 5 mô hình fold"], ["Trung thực", "che yếu tố SHAP lớn nhất làm dự đoán đổi nhiều hơn che ngẫu nhiên"], ["Hợp lý lâm sàng", "chiều của tuổi, BUN, natri, lactate, NT-proBNP… đúng y văn"]];
shap.forEach(([h, b], i) => {
  const x = 0.6 + (i % 2) * 3.15, y = 1.55 + Math.floor(i / 2) * 2.1;
  card(s, x, y, 2.95, 1.9);
  text(s, h, { x: x + 0.15, y: y + 0.15, w: 2.65, h: 0.45, fontSize: 17, bold: true, color: C.accent1 });
  text(s, b, { x: x + 0.15, y: y + 0.65, w: 2.65, h: 1.15, fontSize: 16 });
});
card(s, 7.1, 1.55, 5.6, 4.0, C.accent5);
text(s, [{ text: "Thẻ tin cậy cho mỗi dự đoán\n", options: { bold: true, fontSize: 18, breakLine: true } }, { text: "xác suất đã hiệu chuẩn + vạch ngưỡng · mức nguy cơ · độ lệch giữa 5 mô hình fold · độ tin cậy kèm lý do · 5 yếu tố SHAP · trạng thái review · phiên bản mô hình", options: { fontSize: 17 } }],
  { x: 7.35, y: 1.75, w: 5.1, h: 3.6 });
text(s, "Ba ca mẫu mỗi bài (dương bắt đúng, âm đúng, dương bị bỏ sót) giải thích bằng mô hình fold không thấy ca đó; không công bố giá trị bệnh nhân.", { x: 0.6, y: 5.85, w: 12.1, h: 0.8, fontSize: 13, color: C.text2 });
s.addNotes("Giải thích sai còn nguy hiểm hơn không giải thích, nên nhóm kiểm chứng bốn tính chất. Lưu ý khi đọc SHAP: cờ thiếu sinh hiệu thực chất là 'không nằm ICU', và SHAP không phải quan hệ nhân quả.");

s = S("CONTENT", "Độ tin cậy");
s.addText("Có đều với mọi nhóm bệnh nhân không", { placeholder: "title" });
const axes = ["Giới", "Nhóm tuổi (≥80)", "Giai đoạn", "Nằm ICU", "Suy tim chính/phụ", "Phiên bản ICD", "Loại nhập viện", "Có NT-proBNP", "Mức thiếu dữ liệu", "Chủng tộc", "Bảo hiểm", "Giới × tuổi", "Bảo hiểm × ICU"];
axes.forEach((a, i) => {
  const x = 0.6 + (i % 4) * 1.95, y = 1.6 + Math.floor(i / 4) * 0.9;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 1.8, h: 0.7, rectRadius: 0.1, fill: { color: i >= 11 ? C.accent5 : C.background2 }, line: { type: "none" }, objectName: `axis-${i}` });
  text(s, a, { x, y, w: 1.8, h: 0.7, fontSize: 13, align: "center", valign: "middle", margin: 0.04 });
});
card(s, 8.6, 1.6, 4.1, 4.9, C.accent6);
text(s, bullets([
  "Mỗi nhóm: ROC-AUC, PR-AUC + lift, O/E, ECE, độ nhạy, FPR, kèm CI bootstrap",
  "Chủng tộc, bảo hiểm chỉ để kiểm tra công bằng, không làm đầu vào",
  "Nhóm hiệu chuẩn kém nhất: tìm nguyên nhân, thử hiệu chuẩn lại theo nhóm",
], 15), { x: 8.8, y: 1.8, w: 3.7, h: 4.5 });
text(s, "Nhóm giao nhau (tô hồng) bắt chênh lệch ẩn mà từng trục riêng không thấy. Nhóm < 10 ca dương không tính chỉ số.", { x: 0.6, y: 5.3, w: 7.7, h: 0.9, fontSize: 13, color: C.text2 });
s.addNotes("13 trục, mỗi trục có lý do lâm sàng hoặc công bằng. Hiệu chuẩn lại theo nhóm sửa được lệch mức nguy cơ trung bình nhưng không sửa được khả năng phân biệt kém; khi đó cần dữ liệu tốt hơn.");

s = S("CONTENT", "Độ tin cậy");
s.addText("Drift là có thật: tỷ lệ tử vong P1 tăng gấp đôi trong 12 năm", { placeholder: "title" });
s.addChart(pres.charts.LINE, [{ name: "Tỷ lệ tử vong P1", labels: ["2008–10", "2011–13", "2014–16", "2017–19", "2020–22"], values: [3.79, 4.86, 5.49, 6.45, 8.01] }],
  { x: 0.6, y: 1.5, w: 6.6, h: 5.0, chartColors: [HEX.accent1], lineSize: 3, lineDataSymbolSize: 9, ...chartStyle("Tỷ lệ tử vong P1 theo giai đoạn (%)"), dataLabelFormatCode: "0.00", dataLabelPosition: "t", valAxisMinVal: 0, valAxisMaxVal: 10 });
card(s, 7.6, 1.55, 5.1, 5.0);
text(s, bullets([
  "Drift dữ liệu: PSI từng đặc trưng + ngưỡng null bootstrap theo cỡ lô",
  "Đa biến: bộ phân loại miền, AUC ≈ 0,5 là không drift",
  "Hệ mã đổi ICD-9 → ICD-10 (10/2015)",
  "Drift mô hình: huấn luyện 2008–2013, đánh giá các lô sau",
  "3 chiến lược: giữ nguyên · hiệu chỉnh intercept · huấn luyện lại",
  "API kiểm tra một lô mới không cần nhãn",
], 14), { x: 7.8, y: 1.75, w: 4.7, h: 4.6 });
s.addNotes("Số tỷ lệ tử vong là thật. Cỡ lô giảm từ 34 nghìn xuống 5 nghìn, nên PSI cần ngưỡng null theo cỡ mẫu để không báo động giả. Độ trễ nhãn: P1 khi ra viện, P2 sau 30 ngày, P3 sau 90 ngày; trong lúc chờ chỉ có drift dữ liệu.");

s = S("CONTENT", "Độ tin cậy");
s.addText("Máy không chắc thì người quyết", { placeholder: "title" });
const reasons = [["1", "Nguy cơ cao", C.accent1], ["2", "Sát ngưỡng", C.accent3], ["2", "Các mô hình fold bất đồng", C.accent3], ["2", "Thiếu nhiều dữ liệu", C.accent3], ["2", "Khác dữ liệu huấn luyện", C.accent3], ["3", "Ngoài khoảng sinh lý", C.accent4], ["3", "Thiếu xét nghiệm chính", C.accent4]];
reasons.forEach(([p, r, col], i) => {
  const y = 1.5 + i * 0.68;
  dot(s, 0.6, y, p, col);
  text(s, r, { x: 1.4, y: y + 0.05, w: 4.5, h: 0.5, fontSize: 16, valign: "middle" });
});
card(s, 6.4, 1.55, 6.3, 2.2, C.accent5);
text(s, [{ text: "Vòng đời có kiểm toán\n", options: { bold: true, fontSize: 18, breakLine: true } }, { text: "PENDING → IN_REVIEW → REVIEWED / ESCALATED. Sai thứ tự bị từ chối (409); đóng ca phải ghi quyết định; mỗi lần chuyển ghi nhật ký. Hệ thống không tự đóng ca.", options: { fontSize: 17 } }],
  { x: 6.6, y: 1.7, w: 5.9, h: 2.0 });
card(s, 6.4, 4.0, 6.3, 2.5, C.accent6);
text(s, [{ text: "Chứng minh có tác dụng\n", options: { bold: true, fontSize: 18, breakLine: true } }, { text: "Brier / ECE của nhóm bị gắn cờ \"tin cậy thấp\" so với nhóm còn lại; đường risk–coverage; với năng lực xem K% ca thì bắt được bao nhiêu ca dương.", options: { fontSize: 17 } }],
  { x: 6.6, y: 4.15, w: 5.9, h: 2.2 });
s.addNotes("Bảy lý do, ba mức ưu tiên. Định nghĩa dựa trên phân vị của tập phát triển nên tự thích nghi. Quan trọng là chứng minh luật bắt đúng ca khó, không chỉ gắn cờ nhiều.");

// =====================================================================================================
pres.addSection({ title: "Hệ thống và demo" });
s = S("CONTENT", "Hệ thống và demo");
s.addText("Hai cổng web trên một API", { placeholder: "title" });
card(s, 0.6, 1.55, 5.9, 4.9, C.accent5);
text(s, [{ text: "Cổng người dùng /app\n", options: { bold: true, fontSize: 20, breakLine: true } }, { text: "Nhân viên y tế", options: { fontSize: 16, color: C.text2, breakLine: true } }], { x: 0.85, y: 1.7, w: 5.4, h: 0.9 });
text(s, bullets(["Dự đoán → thẻ tin cậy", "Giải thích SHAP, ba ca mẫu", "Kiểm tra đầu vào", "Lịch sử dự đoán"], 16), { x: 0.85, y: 2.7, w: 5.4, h: 3.5 });
card(s, 6.8, 1.55, 5.9, 4.9, C.accent6);
text(s, [{ text: "Cổng quản trị /admin\n", options: { bold: true, fontSize: 20, breakLine: true } }, { text: "Vận hành, người duyệt · cần khoá quản trị", options: { fontSize: 16, color: C.text2, breakLine: true } }], { x: 7.05, y: 1.7, w: 5.4, h: 0.9 });
text(s, bullets(["Hàng đợi review, nhật ký kiểm toán", "Dữ liệu & pipeline, danh mục mô hình", "Đánh giá: hiệu chuẩn, nhóm con, thiếu dữ liệu", "Drift, hệ thống"], 16), { x: 7.05, y: 2.7, w: 5.4, h: 3.5 });
text(s, "FastAPI + PostgreSQL + React, Docker Compose; gói mô hình kiểm SHA256 khi nạp; mỗi dự đoán lưu phiên bản mô hình.", { x: 0.6, y: 6.55, w: 12.1, h: 0.4, fontSize: 12, color: C.accent4 });
s.addNotes("Hàng đợi review chứa đầu vào ca bệnh nên khoá ở phía máy chủ, không chỉ ẩn trên giao diện. Chuyển sang demo.");

s = S("CONTENT", "Hệ thống và demo");
s.addText("Kịch bản demo 5 phút", { placeholder: "title" });
const demo = [["Cổng người dùng", "Chọn P1, ca \"nguy cơ cao\" → thẻ tin cậy, đọc 5 yếu tố SHAP"], ["Ca thiếu dữ liệu", "Ca \"thiếu dữ liệu\" → độ tin cậy THẤP, tự chuyển review"], ["Cổng quản trị", "Hàng đợi: nhận ca → đóng ca với quyết định → xem nhật ký kiểm toán"], ["Đánh giá", "Tab hiệu chuẩn, nhóm con (nhóm kém nhất), drift theo giai đoạn"], ["Dữ liệu", "Phễu cohort, lỗi đã sửa ở v1.1, danh mục mô hình"]];
demo.forEach(([h, b], i) => {
  const y = 1.5 + i * 1.0;
  dot(s, 0.6, y + 0.05, i + 1, C.accent1);
  text(s, h, { x: 1.4, y, w: 3.0, h: 0.7, fontSize: 17, bold: true, valign: "middle" });
  text(s, b, { x: 4.4, y, w: 8.3, h: 0.7, fontSize: 17, valign: "middle" });
});
s.addNotes("Demo trên ứng dụng chạy thật. Nếu mạng lỗi, dùng bản chạy cục bộ: make_demo_bundles, make api, make web.");

s = S("CONTENT", "Hệ thống và demo");
s.addText("Giới hạn và bài học", { placeholder: "title" });
card(s, 0.6, 1.55, 5.9, 5.0);
text(s, [{ text: "Giới hạn\n", options: { bold: true, fontSize: 19, breakLine: true } }], { x: 0.8, y: 1.65, w: 5.5, h: 0.5 });
text(s, bullets(["Một bệnh viện (BIDMC), chưa kiểm định ngoài", "Cohort chọn bằng mã ICD lúc xuất viện (phân tích C2)", "Sinh hiệu chỉ có ở ca ICU (77% thiếu)", "Thang điểm lâm sàng là bản xấp xỉ", "Người duyệt là thành viên nhóm, chưa phải bác sĩ"], 19), { x: 0.8, y: 2.2, w: 5.5, h: 4.2 });
card(s, 6.8, 1.55, 5.9, 5.0, C.accent6);
text(s, [{ text: "Bài học\n", options: { bold: true, fontSize: 19, breakLine: true } }], { x: 7.0, y: 1.65, w: 5.5, h: 0.5 });
text(s, bullets(["Chất lượng dữ liệu là điều kiện tiên quyết của độ tin cậy", "Hiệu chuẩn quan trọng ngang khả năng phân biệt", "Mô hình phức tạp phải chứng minh giá trị bằng thống kê", "Drift là có thật; hiệu chỉnh intercept là biện pháp rẻ"], 19), { x: 7.0, y: 2.2, w: 5.5, h: 4.2 });
s.addNotes("Nói thẳng về giới hạn. Phân tích độ nhạy C0–C6 kiểm tra trực tiếp một số giới hạn này.");

pres.addSection({ title: "Kết luận" });
s = S("TITLE_DARK", "Kết luận");
s.addText("Độ tin cậy là thuộc tính của cả hệ thống", { placeholder: "title" });
s.addText("Từ cách đọc một giá trị xét nghiệm, cách chia tập, cách chọn mô hình, tới cách hiển thị một con số.\nHướng tiếp: kiểm định ngoài · drift theo luồng · thử với bác sĩ thật · ghi chú lâm sàng. Cảm ơn thầy cô — mời câu hỏi.", { placeholder: "body" });
s.addNotes("Tổng kết một câu: độ tin cậy không nằm ở mô hình mà ở cả hệ thống. Mời thầy cô đặt câu hỏi.");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", path.resolve(OUT));
})();
