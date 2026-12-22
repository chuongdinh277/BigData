const fs = require("fs");
const path = require("path");
const Module = require("module");

const N = {};

N.agenda = () => {
  const s = S("Nội dung trình bày");
  who(s, "Đinh Văn Quốc Chưởng");
  const AG = [
    ["1", "Bài toán", "Bài toán thực tế, các giải pháp hiện có, mô hình hoá bài toán", "Chưởng", "3–5"],
    ["2", "Kiến trúc", "Ý tưởng tám lớp kiểm chứng, kiến trúc bốn tầng, chạy theo lượt", "Chưởng", "6–8"],
    ["3", "Dữ liệu lớn", "Data lake trên S3, tạo đặc trưng bằng Spark, đo hiệu năng", "Hùng", "9–11"],
    ["4", "Mô hình", "Mô hình, luật chọn, hiệu chuẩn; kết quả trên tập test", "Khoẻ", "12–13"],
    ["5", "Độ tin cậy", "SHAP, nhóm bệnh nhân, thiếu dữ liệu, drift, hàng đợi duyệt", "Chiến, Hà", "14–15"],
    ["6", "Ứng dụng", "Xử lý một ca qua API, duyệt ca, giám sát sự cố dữ liệu", "Chiến, Chưởng", "16–18"],
    ["7", "Đánh giá", "Thiết kế thực nghiệm, so sánh với đối chứng, kết luận", "Hà, Chưởng", "19–21"],
  ];
  AG.forEach(([k, t, d, p, pg], i) => {
    const y = 1.3 + i * 0.72, c = CHC[k];
    rect(s, 0.9, y, 0.62, 0.6, c);
    T(s, k, { x: 0.9, y, w: 0.62, h: 0.6, fontSize: 20, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    rect(s, 1.52, y, 10.9, 0.6, K.greyTint);
    T(s, t, { x: 1.65, y, w: 1.9, h: 0.6, fontSize: 16, bold: true, color: c, valign: "middle", margin: 0 });
    T(s, d, { x: 3.6, y, w: 5.9, h: 0.6, fontSize: F.body, valign: "middle", margin: 0 });
    T(s, p, { x: 9.55, y, w: 1.85, h: 0.6, fontSize: F.body, bold: true, color: c, valign: "middle", margin: 0 });
    T(s, "slide " + pg, { x: 11.4, y, w: 0.95, h: 0.6, fontSize: F.cap, color: K.muted, align: "right", valign: "middle", margin: 0 });
  });
  s.addNotes("Bài trình bày của nhóm em gồm bảy phần. Phần một em trình bày bài toán và lý do nhóm chọn. Phần hai là kiến trúc của hệ thống. Ba phần tiếp theo đi theo đường đi của dữ liệu: bạn Hùng trình bày xử lý dữ liệu lớn bằng Spark, bạn Khoẻ trình bày mô hình, bạn Chiến và bạn Hà trình bày phần kiểm chứng độ tin cậy. Phần sáu là ứng dụng mà nhóm em triển khai. Cuối cùng bạn Hà trình bày thực nghiệm và so sánh với đối chứng, em tổng kết.");
};

N.problem = () => {
  const s = S("Bài toán thực tế, lý do chọn và mục tiêu");
  who(s, "Đinh Văn Quốc Chưởng");
  const CW = 3.85, CX = [0.55, 4.72, 8.9];
  label(s, "BÀI TOÁN THỰC TẾ", CX[0], 1.3, CW, K.indigo);
  T(s, "Bệnh nhân suy tim nhập viện, bác sĩ cần quyết định ở hai thời điểm:", { x: CX[0], y: 1.6, w: CW, h: 0.55, margin: 0 });
  [["P1", "Giờ thứ 24", "Tử vong trong viện · 4,86%"], ["P2", "Lúc ra viện", "Tái nhập viện 30 ngày · 24,49%"], ["P3", "Lúc ra viện", "Tử vong 90 ngày · 10,06%"]].forEach(([k, t, d], i) => {
    const y = 2.25 + i * 0.8;
    rect(s, CX[0], y, 0.5, 0.7, K.indigo);
    T(s, k, { x: CX[0], y, w: 0.5, h: 0.7, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    rect(s, CX[0] + 0.5, y, CW - 0.5, 0.7, K.tint);
    T(s, [{ text: t, options: { bold: true, breakLine: true } }, { text: d, options: { color: K.muted } }], { x: CX[0] + 0.6, y, w: CW - 0.7, h: 0.7, valign: "middle", margin: 0 });
  });
  block(s, CX[0], 4.75, CW, 1.45, "Hiện nay", "Dựa vào kinh nghiệm hoặc thang điểm GWTG-HF: ROC-AUC 0,656, chỉ tính đủ cho 18% số lượt.", K.indigo, K.tint);

  label(s, "LÝ DO NHÓM CHỌN", CX[1], 1.3, CW, K.red);
  [["1 / 4", "ca ra viện phải nhập viện lại trong 30 ngày"],
   ["158 tr", "dòng xét nghiệm; pandas hết bộ nhớ trên máy 32 GB"],
   ["AUC", "cao nhưng xác suất vẫn có thể lệch, kém ở nhóm bệnh nhân"]].forEach(([b, t], i) => {
    const y = 1.6 + i * 1.55;
    rect(s, CX[1], y, 1.3, 1.4, K.red);
    T(s, b, { x: CX[1], y, w: 1.3, h: 1.4, fontSize: 20, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    rect(s, CX[1] + 1.3, y, CW - 1.3, 1.4, K.redTint);
    T(s, t, { x: CX[1] + 1.42, y, w: CW - 1.54, h: 1.4, fontSize: 14, valign: "middle", margin: 0 });
  });

  label(s, "MỤC TIÊU", CX[2], 1.3, CW, K.teal);
  [["Không rò rỉ, chạy phân tán", "chỉ dùng dữ liệu có trước mốc; Spark trên AWS"],
   ["Xác suất đúng mức", "O/E gần 1; tốt hơn thang điểm lâm sàng"],
   ["Báo khi không nên tin", "mỗi ca có thẻ tin cậy và cờ duyệt"],
   ["Vừa sức người duyệt", "hàng đợi giữ trong 10–20% số ca"]].forEach(([t, d], i) => {
    const y = 1.6 + i * 1.17;
    rect(s, CX[2], y, 0.5, 1.05, K.teal);
    T(s, "M" + (i + 1), { x: CX[2], y, w: 0.5, h: 1.05, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    rect(s, CX[2] + 0.5, y, CW - 0.5, 1.05, K.tealTint);
    T(s, [{ text: t, options: { bold: true, breakLine: true } }, { text: d, options: { color: K.muted } }], { x: CX[2] + 0.6, y, w: CW - 0.7, h: 1.05, valign: "middle", margin: 0 });
  });
  [0, 1].forEach((i) => arr(s, CX[i] + CW + 0.04, 3.9, CX[i + 1] - 0.04, 3.9, K.muted));
  takeaway(s, "Nhóm cần trả lời: ở giờ 24 và lúc ra viện, ca nào cần ưu tiên, với xác suất tin được.", 6.45);
  s.addNotes("Khi bệnh nhân suy tim nhập viện, bác sĩ phải quyết định ở hai thời điểm. Ở giờ thứ 24, có cần theo dõi sát hay chuyển hồi sức không. Lúc ra viện, có cần hẹn tái khám sớm và có cần trao đổi mục tiêu điều trị không. Ba câu hỏi này là ba bài toán P1, P2, P3. Hiện nay việc này dựa vào kinh nghiệm hoặc thang điểm GWTG-HF, nhưng trên dữ liệu của nhóm em thang điểm này chỉ đạt ROC-AUC 0,656 và chỉ tính đủ cho 18% số lượt. Nhóm em chọn bài toán vì ba lý do: cứ bốn ca ra viện thì một ca quay lại trong 30 ngày; dữ liệu đủ lớn để cần xử lý phân tán, đọc bảng xét nghiệm bằng pandas thì hết bộ nhớ; và một mô hình có AUC cao chưa chắc dùng được. Từ đó nhóm em đặt bốn mục tiêu ở cột bên phải.");
};

N.related = () => {
  const s = S("Các giải pháp hiện có và khoảng trống");
  who(s, "Đinh Văn Quốc Chưởng");
  label(s, "CHỌN CÔNG NGHỆ XỬ LÝ DỮ LIỆU", 0.55, 1.3, 5.5, K.indigo);
  const ok = (t) => ({ text: t, bold: true, color: K.teal }), no = (t) => ({ text: t, bold: true, color: K.red });
  table(s, ["Công nghệ", "Vượt RAM", "Nhiều máy", "Nhận xét"], [
    [{ text: "pandas", bold: true }, no("không"), no("không"), "hết bộ nhớ ở labevents"],
    [{ text: "PostgreSQL", bold: true }, ok("có"), no("không"), "chỉ chạy một máy"],
    [{ text: "Dask", bold: true }, ok("có"), ok("có"), "khó xem kế hoạch truy vấn"],
    [{ text: "Apache Spark", bold: true }, ok("có"), ok("có"), { text: "nhóm chọn", bold: true, color: K.teal }],
  ], { x: 0.55, y: 1.62, w: 5.5, colW: [1.45, 1.05, 1.05, 1.95], rowH: 0.48, leftCols: [3], align: "center", head: K.indigo, highlight: [3] });
  label(s, "SPARK DÙNG TRONG HỆ THỐNG", 0.55, 4.25, 5.5, K.indigo);
  [["S3 + Parquet", "đọc theo cột"], ["Catalyst, AQE", "đẩy lọc xuống"], ["Broadcast", "tránh shuffle"], ["YARN, EMR", "nhiều máy"]].forEach(([t, d], i) =>
    box(s, 0.55 + i * 1.39, 4.58, 1.3, 1.0, t, d, K.indigo));
  label(s, "CÁC NHÓM GIẢI PHÁP HIỆN CÓ", 6.45, 1.3, 6.3, K.ink);
  table(s, ["Giải pháp", "Hạn chế", "Nhóm em bổ sung"], [
    [{ text: "Thang điểm lâm sàng", bold: true }, "ít biến, ROC-AUC 0,60–0,75", "114–146 đặc trưng"],
    [{ text: "Học máy trên MIMIC", bold: true }, "thường chỉ báo AUC", "tám lớp kiểm chứng"],
    [{ text: "MIMIC-Extract", bold: true }, "PostgreSQL một máy", "Spark trên S3, EMR"],
    [{ text: "Khung TRIPOD+AI", bold: true }, "danh mục khuyến nghị", "thư viện chạy được"],
    [{ text: "Giám sát PSI 0,1/0,25", bold: true }, "báo động giả khi lô nhỏ", "ngưỡng null bootstrap"],
  ], { x: 6.45, y: 1.62, w: 6.3, colW: [2.2, 2.1, 2.0], rowH: 0.56, leftCols: [1, 2], head: K.ink });
  takeaway(s, "Mỗi giải pháp làm tốt một khâu; chưa có hệ thống nối từ dữ liệu thô tới dự đoán có kiểm chứng.", 6.45);
  s.addNotes("Về công nghệ, nhóm em so bốn lựa chọn. pandas không đọc nổi bảng xét nghiệm. PostgreSQL như cách MIMIC-Extract làm thì chỉ chạy trên một máy. Dask chạy được nhiều máy nhưng khó xem kế hoạch thực thi. Nhóm em chọn Spark vì cùng một mã chạy được từ máy cá nhân tới cụm EMR, và kiểm tra được physical plan. Về các giải pháp hiện có: thang điểm lâm sàng dễ dùng nhưng kém chính xác; các mô hình học máy trên MIMIC chủ yếu báo cáo AUC; khung TRIPOD+AI chỉ là danh mục khuyến nghị. Khoảng trống nhóm em nhắm tới là nối các khâu này thành một hệ thống chạy được và có số đo cho từng khâu.");
};

N.formulation = () => {
  const s = S("Mô hình hoá bài toán");
  who(s, "Đinh Văn Quốc Chưởng");
  label(s, "PHÁT BIỂU HÌNH THỨC", 0.55, 1.3, 6.6, K.green);
  fcard(s, 0.55, 1.62, 6.6, [
    ["feature", "Đặc trưng chỉ lấy sự kiện đã lưu vào hệ thống (s) trước mốc dự đoán t"],
    ["objective", "Tối đa PR-AUC, với ràng buộc hiệu chuẩn"],
    ["noleak", "Mỗi giá trị truy được nguồn; một bệnh nhân chỉ nằm ở một tập"],
  ], 1.5, K.green);
  label(s, "ĐẦU VÀO → ĐẦU RA", 0.55, 5.0, 6.6, K.green);
  [["MIMIC-IV trên S3", "10 bảng, 606,6 triệu dòng", K.grey], ["Bảng Gold", "1 dòng / lượt nhập viện", K.green], ["Thẻ tin cậy", "xác suất, mức, SHAP, cờ", K.teal]].forEach(([t, d, c], i) => {
    box(s, 0.55 + i * 2.3, 5.32, 2.0, 0.85, t, d, c);
    if (i < 2) arr(s, 2.55 + i * 2.3, 5.75, 2.85 + i * 2.3, 5.75, K.green);
  });
  label(s, "BA BÀI TOÁN", 7.45, 1.3, 5.3, K.green);
  table(s, ["Bài", "Kết cục", "Mốc", "Dương"], [
    [{ text: "P1", bold: true }, "Tử vong trong viện", "vào viện + 24h", "4,86%"],
    [{ text: "P2", bold: true }, "Tái nhập viện 30 ngày", "ra viện", "24,49%"],
    [{ text: "P3", bold: true }, "Tử vong 90 ngày", "ra viện", "10,06%"],
  ], { x: 7.45, y: 1.62, w: 5.3, colW: [0.55, 2.2, 1.55, 1.0], rowH: 0.42, leftCols: [1, 2], head: K.green });
  label(s, "RÀNG BUỘC VÀ GIẢ ĐỊNH", 7.45, 3.55, 5.3, K.green);
  [["Dữ liệu", "theo DUA, chỉ nằm trên S3"], ["Tài nguyên", "8 vCPU, ngân sách sinh viên"], ["Đánh giá", "tập test chỉ mở sau khi chốt mô hình"], ["Giả định", "storetime là lúc bác sĩ thấy kết quả"]].forEach(([k, t], i) => {
    const y = 3.88 + i * 0.58;
    rect(s, 7.45, y, 1.3, 0.5, K.green);
    T(s, k, { x: 7.45, y, w: 1.3, h: 0.5, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    rect(s, 8.75, y, 4.0, 0.5, K.greyTint);
    T(s, t, { x: 8.85, y, w: 3.85, h: 0.5, valign: "middle", margin: 0 });
  });
  takeaway(s, "Mục tiêu chính là PR-AUC vì ca dương ít; hiệu chuẩn là ràng buộc vì bác sĩ đọc trực tiếp xác suất.", 6.45);
  s.addNotes("Em phát biểu bài toán như sau. Đặc trưng của một lượt nhập viện chỉ được tính từ các sự kiện đã được lưu vào hệ thống trước mốc dự đoán; nhóm em dùng thời điểm lưu storetime chứ không dùng thời điểm lấy mẫu, vì kết quả xét nghiệm có thể trả về sau mốc. Mục tiêu tối ưu là PR-AUC, vì tỷ lệ ca dương thấp; ràng buộc là O/E gần 1, vì xác suất được hiển thị cho bác sĩ. Điều kiện không rò rỉ được kiểm tra ở mức từng giá trị bằng lineage, và chia tập theo bệnh nhân. Bên phải là ba bài toán cùng các ràng buộc và giả định của nhóm em.");
};

N.idea = () => {
  const s = S("Ý tưởng: kiểm chứng ở mọi khâu, không chỉ ở mô hình");
  who(s, "Đinh Văn Quốc Chưởng");
  const L = [
    ["L1 Đọc dữ liệu", "giá trị xét nghiệm bị đọc thành thiếu", "đếm giá trị ngoài ngưỡng đo", K.indigo],
    ["L2 Rò rỉ", "dùng thông tin sau mốc dự đoán", "lineage, cột cấm, chia theo bệnh nhân", K.indigo],
    ["L3 So sánh", "chọn mô hình do may rủi", "bootstrap ghép cặp, luật đặt trước", K.orange],
    ["L4 Hiệu chuẩn", "xác suất lệch so với thực tế", "O/E, ECE, cross-fit", K.orange],
    ["L5 Giải thích", "giải thích không đúng mô hình", "bốn phép kiểm SHAP", K.teal],
    ["L6 Nhóm con", "kém ở một nhóm bệnh nhân", "13 trục, hiệu chỉnh Holm", K.teal],
    ["L7 Drift, thiếu", "dữ liệu đổi theo năm, thiếu xét nghiệm", "PSI với ngưỡng null", K.teal],
    ["L8 Người duyệt", "dự đoán sai ở ca khó", "cờ, conformal, năng lực duyệt", K.teal],
  ];
  [["DỮ LIỆU", K.indigo, 0], ["ĐÁNH GIÁ", K.orange, 2]].forEach(([t, c, j]) => label(s, t, 0.55 + j * 3.08, 1.3, 2.96, c));
  label(s, "ĐẦU RA VÀ CÁCH DÙNG", 0.55, 3.38, 12.2, K.teal);
  L.forEach(([n, e, m, c], i) => {
    const x = 0.55 + (i % 4) * 3.08, y = i < 4 ? 1.6 : 3.68;
    rrect(s, x, y, 2.96, 1.55, K.white, c, 1.25);
    rect(s, x, y, 2.96, 0.42, c);
    T(s, n, { x: x + 0.1, y, w: 2.76, h: 0.42, bold: true, color: K.white, valign: "middle", margin: 0 });
    T(s, [{ text: e, options: { breakLine: true } }, { text: "→ " + m, options: { color: c, bold: true } }], { x: x + 0.1, y: y + 0.48, w: 2.76, h: 1.0, fontSize: F.body, valign: "middle", margin: 0 });
  });
  [["Giả thuyết lỗi", "AUC không phát hiện"], ["Phép kiểm tự động", "nằm trong cổng chất lượng"], ["Số đo trên MIMIC-IV", "báo cáo ở các phần sau"]].forEach(([t, d], i) => {
    const x = 0.55 + i * 4.15;
    box(s, x, 5.45, 3.75, 0.75, t, d, K.ink, K.tint);
    if (i < 2) arr(s, x + 3.75, 5.82, x + 4.15, 5.82, K.ink);
  });
  takeaway(s, "Năm trong tám loại lỗi đã thật sự xảy ra trong lúc làm và được các lớp này phát hiện.", 6.45);
  s.addNotes("Ý tưởng chính của nhóm em là xem độ tin cậy là việc của cả hệ thống. ROC-AUC chỉ đo khả năng xếp hạng, nên nó không phát hiện được dữ liệu bị đọc sai, xác suất bị lệch hay mô hình kém ở một nhóm bệnh nhân. Nhóm em liệt kê tám loại lỗi như vậy thành tám lớp. Hai lớp đầu kiểm tra dữ liệu, hai lớp sau kiểm tra cách đánh giá, bốn lớp cuối kiểm tra đầu ra và cách dùng. Mỗi lớp có một phép kiểm tự động và một số đo trên dữ liệu thật. Trong lúc làm, năm loại lỗi đã xảy ra thật, ví dụ đọc sai giá trị troponin, lineage không khớp, hay xác suất lệch khi dùng trọng số lớp, và đều bị các lớp này bắt được.");
};

N.arch = () => {
  const s = S("Kiến trúc tổng thể: bốn tầng, xử lý theo lượt tách khỏi phục vụ");
  who(s, "Đinh Văn Quốc Chưởng");
  const [aw, ah] = pngWH(ASSET("architecture.png"));
  const W0 = 8.95, H0 = W0 * ah / aw;
  rrect(s, 0.55, 1.28, W0 + 0.2, H0 + 0.2, K.white, K.line, 0.75);
  s.addImage({ path: ASSET("architecture.png"), x: 0.65, y: 1.38, w: W0, h: H0, objectName: id("img"), altText: "Kiến trúc tổng thể HeartGuard AI" });
  label(s, "NGUYÊN TẮC", 9.95, 1.3, 2.8, K.ink);
  ["Hai phần chỉ trao đổi qua S3", "Gold chỉ ghi khi cổng đạt", "Gói mô hình kiểm SHA256", "Một mã chạy máy cá nhân, EC2, EMR"].forEach((t, i) => {
    const y = 1.62 + i * 0.8;
    s.addShape(pres.shapes.OVAL, { x: 9.95, y: y + 0.12, w: 0.42, h: 0.42, fill: { color: K.ink }, line: { type: "none" }, objectName: id("o") });
    T(s, String(i + 1), { x: 9.95, y: y + 0.12, w: 0.42, h: 0.42, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    T(s, t, { x: 10.45, y, w: 2.3, h: 0.66, valign: "middle", margin: 0 });
  });
  label(s, "CÁC PHẦN SAU ĐI THEO ĐƯỜNG CỦA DỮ LIỆU", 0.55, 5.15, 12.2, K.ink);
  [["(i) Tầng dữ liệu", "Phần 3 · Dữ liệu lớn", "3"], ["(ii) Tầng mô hình", "Phần 4 · Mô hình", "4"], ["(iii) Tầng tin cậy", "Phần 5 · Độ tin cậy", "5"], ["(iv) Tầng ứng dụng", "Phần 6 · Ứng dụng", "6"]].forEach(([t, d, k], i) => {
    const x = 0.55 + i * 3.08;
    rect(s, x, 5.47, 2.96, 0.78, CHC[k]);
    T(s, [{ text: t, options: { bold: true, breakLine: true } }, { text: d, options: { fontSize: F.cap } }], { x, y: 5.47, w: 2.96, h: 0.78, color: K.white, align: "center", valign: "middle", margin: 0 });
    if (i < 3) arr(s, x + 2.96, 5.86, x + 3.08, 5.86, K.muted);
  });
  takeaway(s, "Đổi mô hình chỉ cần đổi biến MODEL_VERSION; gói cũ vẫn trên S3 nên quay lại được ngay.", 6.45);
  s.addNotes("Đây là kiến trúc của hệ thống, cũng là hình 1 trong báo cáo. Hệ thống có bốn tầng. Tầng dữ liệu chạy PySpark trên EC2 hoặc EMR, lưu trên S3 theo Bronze, Silver, Gold. Tầng mô hình và tầng độ tin cậy chạy theo lượt: chia tập, huấn luyện, kiểm chứng rồi đóng gói mô hình. Tầng ứng dụng gồm API, cơ sở dữ liệu và web, chạy liên tục. Phần chạy theo lượt và phần chạy liên tục không gọi nhau trực tiếp, chỉ gặp nhau ở S3: API nạp gói mô hình một lần và kiểm SHA256. Hai khung đỏ là hai điểm kiểm soát: cổng chất lượng trước khi ghi Gold, và giám sát từng lô Gold. Các phần sau của bài trình bày đi lần lượt qua bốn tầng này.");
};

N.runs = () => {
  const s = S("Chạy theo lượt: cổng chất lượng chặn lỗi trước khi đi tiếp");
  who(s, "Đinh Văn Quốc Chưởng");
  const runs = [["Lượt A", "Silver → Gold", "st"], ["Cổng A", "lineage đủ", "g"], ["Lượt B", "CV, L1–L8 trên dev", "st"], ["Cổng B", "ROC-AUC ≤ 0,95", "g"], ["Lượt D", "mở test, đóng gói", "st"], ["Cổng D", "đủ 11 tệp, SHA256", "g"], ["Triển khai", "đổi MODEL_VERSION", "ok"]];
  runs.forEach(([t, sub, k], i) => {
    const x = 0.55 + i * 1.77, c = k === "g" ? K.orange : (k === "ok" ? K.green : K.indigo), f = k === "g" ? K.orangeTint : K.white;
    box(s, x, 1.3, 1.55, 0.95, t, sub, c, f);
    if (i < runs.length - 1) arr(s, x + 1.55, 1.78, x + 1.77, 1.78, K.indigo);
  });
  box(s, 4.09, 2.5, 1.55, 0.62, "Lượt C", "đo hiệu năng", K.grey);
  T(s, "chạy độc lập", { x: 5.75, y: 2.5, w: 1.6, h: 0.62, fontSize: F.cap, italic: true, color: K.muted, valign: "middle", margin: 0 });
  label(s, "KHI CỔNG KHÔNG ĐẠT", 0.55, 3.4, 5.3, K.orange);
  table(s, ["Cổng", "Kiểm tra", "Không đạt thì"], [
    [{ text: "A", bold: true, color: K.orange }, "khoá, nhãn, cột cấm, lineage", "giữ Gold cũ"],
    [{ text: "B", bold: true, color: K.orange }, "ROC-AUC CV không quá 0,95", "không mở test"],
    [{ text: "D", bold: true, color: K.orange }, "test_lock, gói đủ, SHA256", "không phát hành"],
  ], { x: 0.55, y: 3.72, w: 5.3, colW: [0.7, 2.8, 1.8], rowH: 0.48, leftCols: [1, 2], head: K.orange });
  label(s, "HAI LỖI THẬT ĐÃ BỊ CHẶN", 6.25, 3.4, 6.5, K.red);
  [["29/11", "Lineage không khớp: cổng A từ chối ghi, Gold cũ được giữ"], ["31,2%", "phép đo troponin T bị đọc thành thiếu; bản v1.1 khôi phục 24.073 phép đo"]].forEach(([b, t], i) => {
    const y = 3.72 + i * 1.05;
    rect(s, 6.25, y, 1.6, 0.92, K.red);
    T(s, b, { x: 6.25, y, w: 1.6, h: 0.92, fontSize: 20, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    rect(s, 7.85, y, 4.9, 0.92, K.redTint);
    T(s, t, { x: 7.97, y, w: 4.7, h: 0.92, valign: "middle", margin: 0 });
  });
  takeaway(s, "Mỗi lượt chạy mất vài giờ, nên lỗi phải bị chặn ở cổng, không để tới lúc xem kết quả mới thấy.", 6.45);
  s.addNotes("Trên dữ liệu thật, nhóm em chạy theo lượt bằng script run_batch.sh trên EC2, xong thì máy tự tắt. Lượt A tạo Gold, lượt B huấn luyện và chạy tám lớp kiểm chứng trên tập phát triển, lượt C đo hiệu năng, lượt D mở tập test và đóng gói mô hình. Sau mỗi lượt có một cổng kiểm tra tự động; không đạt thì lượt sau không chạy. Có hai lỗi thật đã bị chặn. Lần ghi Gold ngày 29/11, lineage không khớp nên cổng A từ chối ghi. Lỗi thứ hai: máy xét nghiệm ghi kết quả ngoài ngưỡng đo dưới dạng chuỗi, ví dụ nhỏ hơn 0,01; bản đầu tiên đọc thành thiếu, chiếm 31,2% phép đo troponin T. Bản v1.1 đã sửa và khôi phục 24.073 phép đo.");
};

N.lake = () => {
  const s = S("Data lake trên S3 theo kiến trúc medallion");
  who(s, "Đoàn Thái Hùng");
  const tiers = [["Bronze", "csv.gz gốc, chỉ đọc", "10 bảng · 6,2 GB"], ["Silver", "Parquet, chia theo itemid", "3,5 GB"], ["Processed", "cohort, nhãn P1–P3", "80.746 lượt"], ["Gold", "ghi qua staging + cổng", "114–146 cột"], ["Gói mô hình", "bất biến, SHA256", "3 bài toán"]];
  tiers.forEach(([t, d, n], i) => {
    const x = 0.55 + i * 2.48;
    box(s, x, 1.3, 2.2, 1.05, t, d, i === 4 ? K.orange : K.teal, i === 3 ? K.tealTint : K.white);
    T(s, n, { x, y: 2.4, w: 2.2, h: 0.3, fontSize: F.cap, bold: true, color: K.teal, align: "center", margin: 0 });
    if (i < 4) arr(s, x + 2.2, 1.82, x + 2.48, 1.82, K.teal);
  });
  s.addChart(pres.charts.BAR, [{ name: "Triệu dòng", labels: ["chartevents", "labevents", "omr", "diagnoses_icd", "admissions"], values: [433.0, 158.37, 7.75, 6.36, 0.55] }],
    { x: 0.55, y: 2.9, w: 6.2, h: 3.35, barDir: "bar", catAxisOrientation: "maxMin", chartColors: [K.teal], ...chartBase("Quy mô bảng nguồn (triệu dòng)"), dataLabelFormatCode: "0.0", valAxisMinVal: 0 });
  label(s, "PHỄU CHỌN COHORT (lượt nhập viện)", 7.15, 2.95, 5.6, K.teal);
  [["546.028", "toàn bộ"], ["80.767", "có mã suy tim"], ["80.746", "thời gian hợp lệ"], ["80.746", "tuổi ≥ 18"]].forEach(([v, t], i) => {
    const w = 5.6 - i * 0.6, x = 7.15 + i * 0.3, y = 3.28 + i * 0.55;
    rect(s, x, y, w, 0.48, i === 0 ? K.greyTint : K.tealTint);
    T(s, [{ text: v + "  ", options: { bold: true, color: K.teal } }, { text: t, options: { color: K.muted } }], { x, y, w, h: 0.48, align: "center", valign: "middle", margin: 0 });
  });
  chip(s, 7.15, 5.55, 5.6, "31.423", "bệnh nhân suy tim trong cohort", K.teal);
  takeaway(s, "Mỗi tầng chỉ sinh từ tầng trước; dữ liệu thật không rời S3.", 6.45);
  s.addNotes("Em tổ chức dữ liệu trên S3 thành các tầng. Bronze là bản csv.gz gốc tải từ PhysioNet, chỉ được đọc. Silver chuyển sang Parquet với schema khai báo trước; riêng bảng labevents em chia theo itemid để lọc sớm. Chuyển sang Parquet giảm dung lượng từ 6,2 xuống 3,5 GB. Processed chứa cohort và nhãn của ba bài toán. Gold là bảng đặc trưng, chỉ được ghi qua thư mục staging khi cổng chất lượng đạt. Hai bảng lớn nhất là chartevents 433 triệu dòng và labevents 158 triệu dòng. Bên phải là phễu chọn cohort: từ 546 nghìn lượt nhập viện còn 80.746 lượt của 31.423 bệnh nhân suy tim.");
};

N.features = () => {
  const s = S("Tạo đặc trưng bằng Spark: nhánh xét nghiệm của P1");
  who(s, "Đoàn Thái Hùng");
  rect(s, 0.55, 1.3, 1.0, 1.0, K.greyTint);
  T(s, [{ text: "labevents", options: { bold: true, breakLine: true } }, { text: "158,37 tr", options: { fontSize: F.cap, color: K.muted } }], { x: 0.55, y: 1.3, w: 1.0, h: 1.0, align: "center", valign: "middle", margin: 0 });
  [["Lọc 20 itemid", "đẩy lọc xuống Parquet", "61,94 tr"], ["Join cohort", "broadcast", "20,27 tr"], ["Lọc cửa sổ", "[−6h, +24h], storetime", "2,59 tr"], ["Lọc giá trị", "khoảng hợp lệ", ""], ["Tổng hợp", "đầu, min, max, cuối", ""], ["Kiểm lược đồ", "ghi vào staging", ""]].forEach(([t, d, o], i) => {
    const x = 1.85 + i * 1.83;
    arr(s, x - 0.3, 1.8, x, 1.8);
    box(s, x, 1.3, 1.6, 1.0, t, d, K.teal);
    if (o) T(s, "→ " + o + " dòng", { x, y: 2.33, w: 1.6, h: 0.28, fontSize: F.cap, bold: true, color: K.teal, align: "center", margin: 0 });
  });
  label(s, "NĂM NHÁNH ĐẶC TRƯNG (P1: 114 CỘT, P2 VÀ P3: 146 CỘT)", 0.55, 2.85, 7.3, K.teal);
  table(s, ["Nhánh", "Bảng nguồn", "Cửa sổ thời gian"], [
    [{ text: "Xét nghiệm", bold: true }, "labevents", "[−6h, +24h] quanh lúc vào viện"],
    [{ text: "Sinh hiệu", bold: true }, "chartevents", "24 giờ đầu, ca nằm ICU"],
    [{ text: "Tiền sử", bold: true }, "admissions", "các lượt trước đã kết thúc"],
    [{ text: "Ngoại trú", bold: true }, "omr", "365 ngày trước khi vào viện"],
    [{ text: "Nhân khẩu", bold: true }, "patients", "tại lúc vào viện"],
  ], { x: 0.55, y: 3.17, w: 7.3, colW: [1.6, 1.9, 3.8], rowH: 0.44, leftCols: [1, 2], head: K.teal });
  label(s, "HAI TỐI ƯU CHÍNH", 8.25, 2.85, 4.5, K.orange);
  chip(s, 8.25, 3.17, 4.5, "−61%", "số dòng đọc nhờ lọc itemid trước khi join", K.orange);
  chip(s, 8.25, 4.02, 4.5, "+28%", "thời gian chạy nếu tắt broadcast", K.red);
  chip(s, 8.25, 4.87, 4.5, "4 → 2", "số bước Exchange trong physical plan", K.indigo);
  takeaway(s, "Mọi cửa sổ đều kết thúc trước mốc dự đoán; cả phễu chạy 33,3 s trên 8 lõi.", 6.45);
  s.addNotes("Đây là luồng tạo đặc trưng xét nghiệm của P1, kèm số dòng em đo sau từng bước. Bước đầu chỉ đọc 20 loại xét nghiệm cần dùng; nhờ dữ liệu đã chia theo itemid nên Spark bỏ qua phần còn lại, từ 158 triệu còn 62 triệu dòng. Bảng cohort nhỏ được broadcast tới mọi executor nên không phải trộn bảng lớn qua mạng; khi em tắt broadcast, thời gian tăng 28% và physical plan có thêm hai bước Exchange. Bảng bên trái là năm nhánh đặc trưng và cửa sổ thời gian; tất cả đều kết thúc trước mốc dự đoán.");
};

N.spark = () => {
  const s = S("Hiệu năng Spark và khả năng mở rộng");
  who(s, "Đoàn Thái Hùng");
  table(s, ["Phép đo", "Cấu hình", "Kết quả"], [
    [{ text: "Đối chứng pandas", bold: true }, "đọc labevents, 32 GB", { text: "hết bộ nhớ sau 245 s", color: K.red, bold: true }],
    [{ text: "Strong scaling", bold: true }, "cùng dữ liệu, 1 → 8 lõi", "678,7 → 193,4 s"],
    [{ text: "Weak scaling", bold: true }, "dữ liệu tăng theo lõi", "hiệu suất còn 61%"],
    [{ text: "Cụm EMR", bold: true }, "1 → 2 node core", "445,2 → 269,3 s"],
    [{ text: "Bronze → Silver", bold: true }, "10 bảng, 8 lõi", "1.918 s"],
  ], { y: 1.3, w: 6.6, colW: [1.75, 2.25, 2.6], rowH: 0.46, leftCols: [1, 2] });
  label(s, "CHỈ SỐ ĐO", 0.55, 4.25, 6.6, K.teal);
  fcard(s, 0.55, 4.55, 6.6, [["scaling", "Speedup và hiệu suất theo số lõi n"]], 1.5, K.teal);
  const st = get("strong") || { 1: 678.7, 2: 391.3, 4: 250.2, 8: 193.4 };
  const cores = Object.keys(st).sort((a, b) => a - b);
  s.addChart(pres.charts.BAR, [{ name: "Giây", labels: cores.map((c) => `${c} lõi`), values: cores.map((c) => st[c]) }],
    { x: 7.45, y: 1.2, w: 3.05, h: 3.6, barDir: "col", chartColors: [K.teal], ...chartBase("Một máy EC2 (giây)"), dataLabelFormatCode: "0" });
  const em = get("emr") || { 2: 445.15, 4: 269.3 };
  const ec = Object.keys(em).map(Number).sort((a, b) => a - b);
  s.addChart(pres.charts.BAR, [{ name: "Giây", labels: ec.map((c) => `${c / ec[0]} node`), values: ec.map((c) => em[c]) }],
    { x: 10.95, y: 1.2, w: 1.8, h: 3.6, barDir: "col", chartColors: [K.indigo], ...chartBase("EMR (giây)"), dataLabelFormatCode: "0" });
  chip(s, 7.45, 5.0, 2.55, "3,51×", "nhanh hơn với 8 lõi", K.teal);
  chip(s, 10.2, 5.0, 2.55, "1,65×", "với 2 node EMR", K.indigo);
  takeaway(s, "Spark xử lý được khối dữ liệu mà một máy với pandas không đọc nổi; thêm lõi, thêm node đều nhanh hơn.", 6.45);
  s.addNotes("Em đo tổng cộng 37 lượt, 33 lượt trên EC2 và 4 lượt trên EMR. Đối chứng là pandas: đọc bảng labevents trên máy 32 GB thì hết bộ nhớ sau 245 giây. Với Spark, giữ nguyên dữ liệu và tăng từ 1 lên 8 lõi, thời gian giảm từ 678,7 xuống 193,4 giây, tức nhanh hơn 3,51 lần; không đạt 8 lần vì còn phần chạy tuần tự, em ước khoảng 18% theo định luật Amdahl. Khi dữ liệu tăng cùng số lõi, hiệu suất còn 61%. Trên EMR, từ một lên hai node thời gian giảm từ 445,2 xuống 269,3 giây. Cùng một mã chạy cả ba nơi, chỉ đổi biến HG_SPARK_MASTER.");
};

N.algo = () => {
  const s = S("Mô hình, luật chọn, hiệu chuẩn và ngưỡng");
  who(s, "Tôn Thiện Khoẻ");
  label(s, "CÁC MÔ HÌNH ĐƯỢC SO", 0.55, 1.3, 6.1, K.orange);
  table(s, ["Loại", "Mô hình", "Cấu hình"], [
    [{ text: "Mốc thấp", bold: true }, "Dummy", "tỷ lệ nền"],
    [{ text: "Lâm sàng", bold: true }, "GWTG-HF; HOSPITAL, LACE", "thang điểm gốc"],
    [{ text: "Học máy", bold: true }, "LR, XGBoost, LightGBM", "mặc định · trọng số lớp · Optuna"],
  ], { x: 0.55, y: 1.62, w: 6.1, colW: [1.1, 2.35, 2.65], rowH: 0.44, leftCols: [1, 2], head: K.orange });
  label(s, "LUẬT CHỌN, ĐẶT TRƯỚC KHI XEM KẾT QUẢ", 0.55, 3.6, 6.1, K.orange);
  fcard(s, 0.55, 3.92, 6.1, [["select", "Bootstrap 1.000 lần theo bệnh nhân; mô hình phức tạp hơn chỉ được chọn khi hơn rõ"]], 1.32, K.orange);
  label(s, "HIỆU CHUẨN CROSS-FIT", 6.95, 1.3, 5.8, K.orange);
  [["OOF thô", "5 fold"], ["Cross-fit", "học 4, chấm 1"], ["Chọn cách", "none, Platt, isotonic"], ["Học lại", "trên toàn OOF"]].forEach(([t, d], i) => {
    const x = 6.95 + i * 1.47;
    box(s, x, 1.62, 1.3, 0.95, t, d, K.orange);
    if (i < 3) arr(s, x + 1.3, 2.1, x + 1.47, 2.1, K.orange);
  });
  fcard(s, 6.95, 2.78, 5.8, [["calib", "Kiểm tra bằng O/E và độ dốc β; chọn cách có Brier thấp nhất"]], 1.4, K.orange);
  label(s, "BA MỨC NGUY CƠ", 6.95, 4.15, 5.8, K.orange);
  [["LOW", "dưới t_MED", K.green], ["MEDIUM", "t_MED đến t_HIGH", K.orange], ["HIGH", "từ t_HIGH", K.red]].forEach(([t, c, col], i) => {
    const x = 6.95 + i * 1.95;
    rect(s, x, 4.47, 1.87, 0.7, col);
    T(s, [{ text: t, options: { bold: true, breakLine: true } }, { text: c, options: { fontSize: F.cap } }], { x, y: 4.47, w: 1.87, h: 0.7, color: K.white, align: "center", valign: "middle", margin: 0 });
  });
  T(s, "t_HIGH: F1 lớn nhất · t_MED: độ nhạy ≥ 80%", { x: 6.95, y: 5.25, w: 5.8, h: 0.35, fontSize: F.cap, color: K.muted, margin: 0 });
  takeaway(s, "Trọng số lớp làm Brier tăng 2–4 lần nên nhóm không dùng; mất cân bằng lớp được xử lý bằng ngưỡng.", 6.45);
  s.addNotes("Em so ba họ mô hình học máy, mỗi họ ba cấu hình: tham số mặc định, có trọng số lớp, và dò tham số bằng Optuna 50 lượt. Mốc so sánh là Dummy và các thang điểm lâm sàng. Để chọn mô hình, em dùng bootstrap ghép cặp theo bệnh nhân: lấy mẫu lại 1.000 lần, mỗi lần tính chênh lệch PR-AUC của hai mô hình trên cùng mẫu. Mô hình phức tạp hơn chỉ được chọn khi khoảng tin cậy của chênh lệch không chứa 0; luật này em đặt trước khi xem kết quả. Về hiệu chuẩn, em so không hiệu chuẩn, Platt và isotonic bằng cross-fit để không dùng lại dữ liệu đã học, rồi chọn cách có Brier thấp nhất. Hai ngưỡng chia ba mức nguy cơ, đặt trên xác suất đã hiệu chuẩn.");
};

N.shap = () => {
  const s = S("Kiểm chứng giải thích, nhóm bệnh nhân và thiếu dữ liệu");
  who(s, "Bùi Anh Chiến");
  label(s, "KIỂM CHỨNG SHAP", 0.55, 1.3, 6.1, K.red);
  table(s, ["Phép kiểm", "P1", "P2", "P3"], [
    [{ text: "Sai số tính cộng", bold: true }, "< 10⁻⁵", "< 10⁻⁵", "< 10⁻⁵"],
    [{ text: "Ổn định giữa 5 fold", bold: true }, "0,97", "0,94", "0,98"],
    [{ text: "Che top-5 / che ngẫu nhiên", bold: true }, "6,1×", "11,6×", "7,1×"],
    [{ text: "Đúng chiều y văn", bold: true }, "35/41", "40/53", "43/53"],
  ], { x: 0.55, y: 1.62, w: 6.1, colW: [2.8, 1.1, 1.1, 1.1], rowH: 0.42, align: "center", head: K.red });
  fcard(s, 0.55, 3.95, 6.1, [["shap", "Tính cộng: tổng đóng góp SHAP phải bằng log-odds của dự đoán"]], 1.5, K.red);
  label(s, "13 TRỤC NHÓM BỆNH NHÂN, HIỆU CHỈNH HOLM", 6.95, 1.3, 5.8, K.red);
  table(s, ["Bài", "Ban đầu", "Sau Holm", "Còn lại"], [
    [{ text: "P1", bold: true }, "4", "1", "chủng tộc UNKNOWN"],
    [{ text: "P2", bold: true }, "23", "5", "tuổi, nơi xuất viện"],
    [{ text: "P3", bold: true }, "15", "0", "không có"],
  ], { x: 6.95, y: 1.62, w: 5.8, colW: [0.6, 1.0, 1.1, 3.1], rowH: 0.42, leftCols: [3], align: "center", head: K.red });
  label(s, "THIẾU DỮ LIỆU (P1, CHE TOÀN BỘ)", 6.95, 3.5, 5.8, K.red);
  table(s, ["Kịch bản", "PR-AUC", "O/E"], [
    ["Che giá trị xấu", "0,344 → 0,274", { text: "1,78", bold: true, color: K.red }],
    ["Che top-5 SHAP", "0,344 → 0,289", { text: "1,75", bold: true, color: K.red }],
    ["Che ngẫu nhiên", "0,344 → 0,180", { text: "1,91", bold: true, color: K.red }],
  ], { x: 6.95, y: 3.82, w: 5.8, colW: [2.6, 2.0, 1.2], rowH: 0.4, head: K.red });
  chip(s, 6.95, 5.5, 5.8, "Gắn cờ", "ca thiếu xét nghiệm then chốt (MISSING_KEY_LAB)", K.orange);
  takeaway(s, "42 chênh lệch giữa các nhóm còn 6 sau hiệu chỉnh Holm; khi thiếu xét nghiệm, mô hình đánh giá thấp nguy cơ.", 6.45);
  s.addNotes("Em kiểm tra giải thích SHAP bằng bốn phép trên cả ba bài. Tính cộng: tổng đóng góp bằng đúng đầu ra của mô hình, sai số nhỏ hơn 10 mũ trừ 5. Độ ổn định giữa năm fold từ 0,94 đến 0,98. Che năm đặc trưng có SHAP lớn nhất làm dự đoán thay đổi gấp 6 đến 12 lần so với che ngẫu nhiên, nghĩa là SHAP chỉ đúng các đặc trưng mô hình thật sự dùng. Về nhóm bệnh nhân, em xét 13 trục; ban đầu có 42 chênh lệch, sau hiệu chỉnh Holm còn 6, chủ yếu ở P2. Khi thiếu các xét nghiệm có giá trị xấu, O/E tăng lên 1,78, tức mô hình đánh giá thấp nguy cơ; vì vậy ca thiếu xét nghiệm then chốt luôn được gắn cờ để người duyệt xem.");
};

N.drift = () => {
  const s = S("Drift theo thời gian và hàng đợi duyệt ca");
  who(s, "Đặng Thái Hà");
  label(s, "DRIFT QUA 5 GIAI ĐOẠN 2008–2022", 0.55, 1.3, 6.1, K.red);
  s.addChart(pres.charts.LINE, [{ name: "Tử vong P1 (%)", labels: ["08–10", "11–13", "14–16", "17–19", "20–22"], values: [3.79, 4.86, 5.49, 6.45, 8.01] }],
    { x: 0.55, y: 1.6, w: 3.0, h: 2.6, chartColors: [K.red], lineSize: 3, lineDataSymbolSize: 7, ...chartBase("Tử vong P1 (%)"), dataLabelFormatCode: "0.0", dataLabelPosition: "t", valAxisMinVal: 0, valAxisMaxVal: 10 });
  const ml2 = (P1.maint_last || []);
  const oe2 = (k, d) => { const m = ml2.find((x) => x.strategy === k); return m ? Number(m.oe_ratio.toFixed(2)) : d; };
  s.addChart(pres.charts.BAR, [{ name: "O/E", labels: ["Giữ nguyên", "Hiệu chỉnh", "Học lại"], values: [oe2("static", 1.26), oe2("recalibrate", 1.16), oe2("retrain", 1.20)] }],
    { x: 3.85, y: 1.6, w: 2.8, h: 2.6, barDir: "col", chartColors: [K.grey, K.teal, K.indigo], ...chartBase("O/E lô 2020–22"), dataLabelFormatCode: "0.00", valAxisMinVal: 0.8, valAxisMaxVal: 1.4 });
  chip(s, 0.55, 4.35, 6.1, "0,99", "AUC phân biệt lô 2008–10 với lô 2020–22", K.red);
  chip(s, 0.55, 5.17, 6.1, "0,833", "ROC-AUC P1 ở lô cuối, gần như không đổi (0,834)", K.teal);
  label(s, "HÀNG ĐỢI THEO NĂNG LỰC NGƯỜI DUYỆT", 6.95, 1.3, 5.8, K.red);
  const cap2 = { "0.05": 0.380, "0.1": 0.549, "0.15": 0.633, "0.2": 0.696 };
  const ks2 = Object.keys(cap2);
  s.addChart(pres.charts.LINE, [
    { name: "Mô hình", labels: ks2.map((k) => Math.round(+k * 100) + "%"), values: ks2.map((k) => +(100 * cap2[k]).toFixed(1)) },
    { name: "Ngẫu nhiên", labels: ks2.map((k) => Math.round(+k * 100) + "%"), values: ks2.map((k) => +(100 * +k).toFixed(1)) },
  ], { x: 6.95, y: 1.6, w: 5.8, h: 2.6, chartColors: [K.teal, K.grey], lineSize: 3, lineDataSymbolSize: 7, ...chartBase("% ca tử vong P1 được duyệt, theo % ca duyệt (test)"), showLegend: true, legendPos: "b", legendFontSize: F.cap, legendFontFace: FONT, dataLabelFormatCode: "0", dataLabelPosition: "t", valAxisMinVal: 0, valAxisMaxVal: 100 });
  chip(s, 6.95, 4.35, 2.8, "54,9%", "ca tử vong nằm trong 10% ca duyệt", K.teal);
  chip(s, 9.95, 4.35, 2.8, "≈ 90%", "độ phủ conformal ở cả hai lớp", K.indigo);
  fcard(s, 6.95, 5.12, 5.8, [["conformal", "Ca có tập dự đoán {0, 1} được gắn cờ CONFORMAL_AMBIGUOUS"]], 1.35, K.red);
  takeaway(s, "Drift làm lệch hiệu chuẩn chứ không làm giảm thứ hạng; hiệu chỉnh intercept đủ, chưa cần học lại.", 6.45);
  s.addNotes("Em chia dữ liệu thành năm giai đoạn theo năm. Tỷ lệ tử vong P1 tăng từ 3,79% lên 8,01%. Một bộ phân loại phân biệt được lô đầu và lô cuối với AUC 0,99, tức dữ liệu thay đổi rất rõ. Nhưng ROC-AUC của P1 ở lô cuối vẫn là 0,833, gần như không đổi. Thứ thay đổi là hiệu chuẩn: O/E lên 1,26, và chỉ cần hiệu chỉnh intercept là về 1,16, không cần học lại. Bên phải là hàng đợi duyệt: nếu người duyệt xem 10% số ca có nguy cơ cao nhất thì đã gặp 54,9% số ca tử vong, so với 10% nếu chọn ngẫu nhiên. Em dùng thêm conformal theo từng lớp; độ phủ đo trên tập test khoảng 90%, ca mà mô hình không loại được lớp nào thì được gắn cờ.");
};

N.oneCase = () => {
  const s = S("Ứng dụng: từ một ca bệnh tới thẻ tin cậy");
  who(s, "Bùi Anh Chiến");
  ["Nhập form", "CSV đầu ca", "Phiếu PDF"].forEach((t, i) =>
    box(s, 0.55, 1.3 + i * 0.5, 1.75, 0.44, t, null, K.grey));
  arr(s, 2.3, 2.02, 2.55, 2.02, K.green);
  box(s, 2.55, 1.3, 1.75, 1.44, "POST /predict/{task}", "FastAPI; khoá, 120 ghi/phút", K.green, K.white, true);
  const steps6 = [["to_frame", "đúng lược đồ"], ["input_quality", "trường thiếu, ngoài khoảng"], ["predict_proba", "xác suất, lệch 5 fold"], ["flag_cases", "7 lý do gắn cờ"], ["conformal", "tập dự đoán"], ["explain_row", "5 yếu tố SHAP"]];
  steps6.forEach(([t, d], i) => {
    const x = 4.6 + i * 1.37;
    arr(s, x - 0.3, 2.02, x, 2.02, K.green);
    box(s, x, 1.3, 1.2, 1.44, t, d, K.ink, K.tint, true);
  });
  T(s, "Sáu bước trong thư viện trustworthy_ai, dùng chung với phần đánh giá", { x: 4.6, y: 2.78, w: 8.15, h: 0.28, fontSize: F.cap, italic: true, color: K.muted, align: "center", margin: 0 });
  label(s, "THẺ TIN CẬY TRÊN WEB (ca demo, không phải bệnh nhân thật)", 0.55, 3.2, 7.6, K.green);
  s.addImage({ path: path.join(__dirname, "..", "figures", "ui", "predict.png"), x: 0.55, y: 3.52, w: 7.6, h: 7.6 * 804 / 2095, objectName: id("img"), altText: "Thẻ tin cậy" });
  label(s, "SAU KHI DỰ ĐOÁN", 8.5, 3.2, 4.25, K.green);
  [["Ghi CSDL", "dự đoán, ca duyệt, nhật ký trong một giao dịch"], ["Có cờ", "vào hàng đợi, ưu tiên 1–3, giới hạn 10–20%"], ["Lỗi rõ", "503 khi chưa nạp gói, 422 khi dữ liệu sai"]].forEach(([t, d], i) => {
    const y = 3.52 + i * 0.95;
    rect(s, 8.5, y, 1.15, 0.85, K.green);
    T(s, t, { x: 8.5, y, w: 1.15, h: 0.85, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    rect(s, 9.65, y, 3.1, 0.85, K.greyTint);
    T(s, d, { x: 9.75, y, w: 2.95, h: 0.85, valign: "middle", margin: 0 });
  });
  takeaway(s, "Thẻ trên màn hình dùng đúng ngưỡng, bộ hiệu chuẩn và luật gắn cờ đã kiểm chứng ở phần trước.", 6.45);
  s.addNotes("Em trình bày đường đi của một ca. Người dùng nhập form, tải lên danh sách CSV đầu ca, hoặc tải phiếu xét nghiệm PDF để điền sẵn giá trị. API nhận ca qua POST predict, có khoá và giới hạn 120 lệnh ghi mỗi phút. Ca đi qua sáu bước trong thư viện trustworthy_ai: đưa về đúng lược đồ, kiểm tra trường thiếu và giá trị ngoài khoảng, tính xác suất đã hiệu chuẩn và độ lệch giữa năm mô hình fold, gắn cờ theo bảy lý do, tính tập conformal và năm yếu tố SHAP. Kết quả là thẻ tin cậy như ảnh bên trái. Dự đoán, ca duyệt và nhật ký được ghi trong một giao dịch. Vì API dùng chung thư viện với phần đánh giá, nên những gì bác sĩ thấy khớp với kết quả nhóm em đã đo.");
};

N.reviewOps = () => {
  const s = S("Duyệt ca, lưu vết và giám sát sau triển khai");
  who(s, "Bùi Anh Chiến");
  label(s, "CSDL VẬN HÀNH, POSTGRESQL 16", 0.55, 1.3, 6.1, K.green);
  const ent = (x, y, w, h, name, fields, c = K.green) => {
    rect(s, x, y, w, 0.38, c);
    T(s, name, { x, y, w, h: 0.38, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    rect(s, x, y + 0.38, w, h - 0.38, K.white, c);
    T(s, fields, { x: x + 0.1, y: y + 0.42, w: w - 0.2, h: h - 0.46, fontSize: F.cap, margin: 0 });
  };
  ent(0.55, 1.62, 2.85, 1.3, "predictions", "phiên bản mô hình\nxác suất, mức nguy cơ, cờ");
  ent(3.8, 1.62, 2.85, 1.3, "reviews", "lý do, ưu tiên\ntrạng thái, người duyệt");
  ent(0.55, 3.2, 2.85, 1.1, "prediction_outcomes", "kết cục thật 0 / 1");
  ent(3.8, 3.2, 2.85, 1.1, "review_audit", "trạng thái cũ → mới\nchỉ thêm, không sửa, xoá", K.red);
  arr(s, 3.4, 2.27, 3.8, 2.27, K.green); arr(s, 1.97, 2.92, 1.97, 3.2, K.green); arr(s, 5.22, 2.92, 5.22, 3.2, K.red);
  label(s, "VÒNG ĐỜI MỘT CA DUYỆT", 0.55, 4.55, 6.1, K.green);
  const st = (t, c, x, y, w, h) => { rect(s, x, y, w, h, c); T(s, t, { x, y, w, h, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 }); };
  st("PENDING", K.grey, 0.55, 4.9, 1.6, 0.55); arr(s, 2.15, 5.17, 2.5, 5.17, K.green);
  st("IN_REVIEW", K.indigo, 2.5, 4.9, 1.6, 0.55); arr(s, 4.1, 5.02, 4.45, 5.02, K.green); arr(s, 4.1, 5.32, 4.45, 5.32, K.green);
  st("REVIEWED", K.green, 4.45, 4.85, 2.2, 0.32); st("ESCALATED", K.red, 4.45, 5.18, 2.2, 0.32);
  T(s, "chuyển sai luồng trả 409; trigger chặn sửa nhật ký", { x: 0.55, y: 5.6, w: 6.1, h: 0.3, fontSize: F.cap, italic: true, color: K.muted, margin: 0 });
  label(s, "GIÁM SÁT SAU TRIỂN KHAI", 6.95, 1.3, 5.8, K.ink);
  [["Lưu", "mọi dự đoán kèm phiên bản mô hình"], ["Drift", "PSI theo cửa sổ, so với tham chiếu trong gói"], ["Kết cục", "nhập CSV, tính lại ROC-AUC và O/E"]].forEach(([t, d], i) => {
    const y = 1.62 + i * 0.62;
    rect(s, 6.95, y, 1.15, 0.52, K.ink);
    T(s, t, { x: 6.95, y, w: 1.15, h: 0.52, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    rect(s, 8.1, y, 4.65, 0.52, K.tint);
    T(s, d, { x: 8.2, y, w: 4.5, h: 0.52, valign: "middle", margin: 0 });
  });
  table(s, ["Tình huống", "Khuyến nghị"], [
    ["ROC-AUC giảm từ 0,05", "học lại"],
    ["O/E lệch, thứ hạng giữ", "hiệu chỉnh intercept"],
    ["Có drift, chưa có nhãn", "chờ thu kết cục"],
  ], { x: 6.95, y: 3.6, w: 5.8, colW: [3.2, 2.6], rowH: 0.4, leftCols: [0, 1], head: K.ink });
  [["Docker", "db · api · web"], ["CI", "213/213 test"], ["Kiểm tra", "17/17 gói thật"]].forEach(([b, t], i) =>
    box(s, 6.95 + i * 1.97, 5.25, 1.85, 0.72, b, t, K.grey));
  takeaway(s, "Hệ thống không tự học lại khi thấy drift; quyết định bảo trì dựa trên kết cục thật.", 6.45);
  s.addNotes("Cơ sở dữ liệu có bốn bảng chính. Bảng predictions lưu mỗi dự đoán kèm phiên bản mô hình. Ca có cờ tạo một dòng trong reviews. Mỗi lần đổi trạng thái ghi đúng một dòng review_audit; bảng này chỉ cho thêm, trigger trong PostgreSQL chặn sửa và xoá. Một ca đi từ PENDING sang IN_REVIEW rồi kết thúc ở REVIEWED hoặc ESCALATED, chuyển sai thứ tự thì API trả 409. Sau khi triển khai, hệ thống tính PSI theo cửa sổ thời gian, và khi quản trị viên nhập kết cục thì tính lại ROC-AUC, O/E. Khuyến nghị bảo trì theo bảng bên phải, dựa trên kết quả so sánh ba chiến lược của bạn Hà. Ứng dụng chạy bằng Docker Compose; CI chạy 213 test, và script verify_deploy đạt 17 trên 17 kiểm tra với ba gói mô hình thật từ S3.");
};

N.observ = () => {
  const s = S("Giám sát sự cố dữ liệu: phát hiện, chẩn đoán, khắc phục");
  who(s, "Đinh Văn Quốc Chưởng");
  label(s, "MỖI LÔ GOLD ĐI QUA NĂM BƯỚC", 0.55, 1.3, 6.1, K.green);
  [["Hồ sơ lô", "một lượt quét"], ["6 trụ cột", "Data SLO"], ["Chẩn đoán", "18 nguyên nhân"], ["Tác động", "bài, cột, ca"], ["Khắc phục", "hướng xử lý"]].forEach(([t, d], i) => {
    const x = 0.55 + i * 1.24;
    box(s, x, 1.62, 1.08, 0.85, t, d, i < 2 ? K.indigo : K.green);
    if (i < 4) arr(s, x + 1.08, 2.04, x + 1.24, 2.04, K.muted);
  });
  fcard(s, 0.55, 2.7, 6.1, [["psi_null", "Ngưỡng PSI từng cột lấy từ dữ liệu không drift; cả lô chỉ khoảng 1% báo động giả"]], 1.4, K.green);
  label(s, "17 KỊCH BẢN, 170 SỰ CỐ, 510 LÔ SẠCH (DỮ LIỆU GIẢ)", 0.55, 4.05, 6.1, K.green);
  table(s, ["Phương pháp", "Phát hiện", "Báo động giả"], [
    ["Cổng chất lượng hiện có", "35,3%", "0%"],
    ["Thêm PSI > 0,25 mỗi lô", "58,8%", "0%"],
    [{ text: "Đề xuất đầy đủ", bold: true }, { text: "99,4%", bold: true, color: K.teal }, "0,2%"],
  ], { x: 0.55, y: 4.37, w: 6.1, colW: [3.35, 1.25, 1.5], rowH: 0.42, head: K.green, highlight: [2] });
  s.addChart(pres.charts.BAR, [{ name: "%", labels: ["Cổng hiện có", "+ PSI 0,25", "Không cửa sổ", "Đầy đủ"], values: [35.3, 58.8, 92.4, 99.4] }],
    { x: 6.95, y: 1.25, w: 5.8, h: 2.75, barDir: "col", chartColors: [K.green], ...chartBase("% sự cố được phát hiện"), dataLabelFormatCode: "0.0", valAxisMinVal: 0, valAxisMaxVal: 100 });
  chip(s, 6.95, 4.15, 2.8, "12,7 phút", "MTTD trung bình", K.indigo);
  chip(s, 9.95, 4.15, 2.8, "0,10 s", "MTTDiag trung bình", K.green);
  chip(s, 6.95, 5.0, 2.8, "99,4%", "nguyên nhân đúng xếp đầu", K.teal);
  chip(s, 9.95, 5.0, 2.8, "56,9%", "ca ảnh hưởng ước tính (thật 55,0%)", K.orange);
  takeaway(s, "Cổng chất lượng chỉ bắt 35,3% sự cố; giám sát theo SLO bắt 99,4% và chỉ ra nguyên nhân.", 6.45);
  s.addNotes("Cổng chất lượng chỉ chạy một lần khi ghi Gold. Nếu Gold được tạo lại theo lô, nhóm em cần biết lô nào lỗi, lỗi ở tầng nào và ảnh hưởng bao nhiêu ca. Em viết module observability: mỗi lô được tóm tắt thành một hồ sơ thống kê, không chứa dòng bệnh nhân nào, rồi kiểm tra theo sáu trụ cột. Ngưỡng PSI của từng cột được lấy từ chính dữ liệu không có drift, để cả lô chỉ có khoảng 1% báo động giả. Khi có vi phạm, bộ chẩn đoán xếp hạng 18 nguyên nhân và ước tính số ca bị ảnh hưởng. Vì MIMIC-IV là dữ liệu tĩnh, em mô phỏng 17 kịch bản sự cố trên dữ liệu giả, mỗi kịch bản 10 lần. Cổng hiện có phát hiện 35,3%, cách của nhóm em phát hiện 99,4% với 0,2% báo động giả. Hạn chế là kịch bản do em tự thiết kế.");
};

N.expDesign = () => {
  const s = S("Thiết kế thực nghiệm");
  who(s, "Đặng Thái Hà");
  label(s, "MÔI TRƯỜNG, DỮ LIỆU", 0.55, 1.3, 4.0, K.indigo);
  table(s, ["Mục", "Cấu hình"], [
    [{ text: "EC2", bold: true }, "m5.2xlarge, 8 vCPU, 32 GB"],
    [{ text: "EMR", bold: true }, "1–2 node m4.large"],
    [{ text: "Phần mềm", bold: true }, "Spark 3.5.3, Python 3.12"],
    [{ text: "Dữ liệu", bold: true }, "MIMIC-IV v3.1, 80.746 lượt"],
    [{ text: "Chia tập", bold: true }, "theo bệnh nhân 70/15/15"],
    [{ text: "Lặp lại", bold: true }, "3 lần mỗi cấu hình, seed 42"],
  ], { x: 0.55, y: 1.62, w: 4.0, colW: [1.2, 2.8], rowH: 0.42, leftCols: [1], head: K.indigo });
  label(s, "KỊCH BẢN VÀ ĐỐI CHỨNG", 4.85, 1.3, 4.1, K.indigo);
  [["E1 Hiệu năng", "pandas; Spark 1 lõi; 1 node EMR"], ["E2 Mô hình", "Dummy; thang điểm; hồi quy logistic"], ["E3 Độ tin cậy", "không hiệu chỉnh; giữ nguyên mô hình"], ["E4 Hệ thống", "213 test; verify_deploy gói thật"]].forEach(([t, d], i) => {
    const y = 1.62 + i * 1.07;
    rect(s, 4.85, y, 4.1, 0.95, K.tint);
    T(s, [{ text: t, options: { bold: true, color: K.indigo, breakLine: true } }, { text: "Đối chứng: " + d, options: { color: K.text } }], { x: 4.97, y, w: 3.9, h: 0.95, valign: "middle", margin: 0 });
  });
  label(s, "CHỈ SỐ ĐÁNH GIÁ", 9.25, 1.3, 3.5, K.indigo);
  fcard(s, 9.25, 1.62, 3.5, [["ap", "Phân biệt (PR-AUC)"], ["brier", "Brier"], ["ece", "Hiệu chuẩn theo 10 bin"], ["psi", "Drift"]], 1.25, K.indigo);
  takeaway(s, "Chạy lại trên một tài khoản AWS mới cho cùng kết quả; mọi CI 95% dùng bootstrap theo bệnh nhân.", 6.45);
  s.addNotes("Em trình bày thiết kế thực nghiệm. Nhóm em chạy trên một EC2 m5.2xlarge và một cụm EMR nhỏ, với toàn bộ MIMIC-IV v3.1. Tập dữ liệu chia theo bệnh nhân 70, 15, 15, có lưu mã băm của bản chia. Có bốn kịch bản, mỗi kịch bản có đối chứng riêng: E1 so Spark với pandas và với 1 lõi, 1 node; E2 so mô hình với Dummy, thang điểm lâm sàng và hồi quy logistic; E3 so cách bảo trì với giữ nguyên mô hình; E4 kiểm tra hệ thống đã triển khai. Chỉ số chính là PR-AUC, kèm Brier, ECE cho hiệu chuẩn và PSI cho drift. Nhóm em đã chạy lại toàn bộ trên một tài khoản AWS mới và được cùng kết quả.");
};

N.conclusion = () => {
  const s = S("Kết luận và hướng phát triển");
  who(s, "Đinh Văn Quốc Chưởng");
  label(s, "ĐÃ LÀM ĐƯỢC, CÓ SỐ ĐO", 0.55, 1.3, 7.6, K.indigo);
  [["O1", "3,51×", "nhanh hơn với 8 lõi; 1,65× với 2 node EMR"],
   ["O2", "+0,0079", "PR-AUC XGBoost hơn LightGBM ở P1, CI không chứa 0"],
   ["O3", "0,856", "ROC-AUC P1 trên test; O/E 1,00–1,02"],
   ["O4", "0,94–0,98", "độ ổn định SHAP giữa các fold"],
   ["O5", "1,26 → 1,16", "O/E P1 lô 2020–22 sau hiệu chỉnh"],
   ["O6", "42 → 6", "chênh lệch giữa nhóm sau Holm"],
   ["O7", "54,9%", "ca tử vong P1 trong 10% ca duyệt"],
   ["Thêm", "99,4%", "sự cố dữ liệu mô phỏng được phát hiện"]].forEach(([k, b, t], i) => {
    const y = 1.62 + i * 0.57;
    rect(s, 0.55, y, 0.7, 0.5, K.indigo);
    T(s, k, { x: 0.55, y, w: 0.7, h: 0.5, bold: true, color: K.white, align: "center", valign: "middle", margin: 0 });
    rect(s, 1.25, y, 6.9, 0.5, K.greyTint);
    T(s, b, { x: 1.3, y, w: 1.65, h: 0.5, fontSize: F.stat, bold: true, color: K.indigo, align: "center", valign: "middle", margin: 0 });
    T(s, t, { x: 3.0, y, w: 5.1, h: 0.5, valign: "middle", margin: 0 });
  });
  block(s, 8.45, 1.3, 4.3, 1.45, "Hạn chế", "Dữ liệu một bệnh viện; EMR mới đo hai điểm; P2 chỉ đạt ROC-AUC 0,681.", K.red, K.redTint);
  block(s, 8.45, 2.9, 4.3, 1.45, "Hướng phát triển", "Kiểm định trên eICU và dữ liệu Việt Nam; thử với bác sĩ duyệt ca thật.", K.teal, K.tealTint);
  block(s, 8.45, 4.5, 4.3, 1.1, "Sản phẩm", "Mã nguồn, báo cáo, ứng dụng web đã triển khai trên AWS.", K.indigo, K.tint);
  takeaway(s, "Em xin cảm ơn thầy cô đã lắng nghe  ·  github.com/chuongdinh277/BigData", 6.2);
  T(s, "Nguyên mẫu nghiên cứu, không dùng cho mục đích lâm sàng.", { x: 0.55, y: 6.7, w: 12.2, h: 0.35, fontSize: F.cap, italic: true, color: K.muted });
  s.addNotes("Em tổng kết. Mỗi dòng bên trái là một mục tiêu của đề kèm số đo nhóm em đạt được trên dữ liệu thật: Spark nhanh hơn 3,51 lần với 8 lõi, ROC-AUC của P1 trên tập test là 0,856, O/E từ 1,00 đến 1,02, và hàng đợi 10% gặp 54,9% ca tử vong. Ngoài đề, nhóm em làm thêm giám sát sự cố dữ liệu, phát hiện 99,4% sự cố mô phỏng. Hạn chế là dữ liệu chỉ từ một bệnh viện, cụm EMR mới đo hai điểm, và P2 còn khó. Hướng tiếp theo là kiểm định trên dữ liệu khác và thử với bác sĩ thật. Nhóm em xin cảm ơn thầy cô và xin nhận câu hỏi.");
};

const PLAN = [
  ["0", "Mở đầu", [1, N.agenda]],
  ["1", "Bài toán", [N.problem, N.related, N.formulation]],
  ["2", "Kiến trúc", [N.idea, N.arch, N.runs]],
  ["3", "Dữ liệu lớn", [N.lake, N.features, N.spark]],
  ["4", "Mô hình", [N.algo, 20]],
  ["5", "Độ tin cậy", [N.shap, N.drift]],
  ["6", "Ứng dụng", [N.oneCase, N.reviewOps, N.observ]],
  ["7", "Đánh giá", [N.expDesign, 28, N.conclusion]],
];

const HELP = String.raw`
const ASSET = (f) => path.join(__dirname, "assets", f);
const pngWH = (p) => { const b = fs.readFileSync(p); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const fx = (s, name, x, y, k = 1.5) => {
  const [w, h] = pngWH(ASSET(name + ".png"));
  const W = w / 600 * k, H = h / 600 * k;
  s.addImage({ path: ASSET(name + ".png"), x, y, w: W, h: H, objectName: id("fx"), altText: "Công thức " + name });
  return [W, H];
};
// thẻ trắng chứa các công thức, mỗi công thức có một dòng chú thích bên dưới
const fcard = (s, x, y, w, rows, k = 1.5, color = K.indigo) => {
  const hs = rows.map(([n]) => pngWH(ASSET(n + ".png"))[1] / 600 * k);
  const h = hs.reduce((a, v) => a + v + 0.42, 0.12);
  rrect(s, x, y, w, h, K.white, color, 1);
  let yy = y + 0.1;
  rows.forEach(([n, cap], i) => {
    fx(s, n, x + 0.18, yy, k);
    T(s, cap, { x: x + 0.18, y: yy + hs[i] + 0.04, w: w - 0.3, h: 0.3, fontSize: F.cap, italic: true, color: K.muted, margin: 0 });
    yy += hs[i] + 0.42;
  });
  return y + h;
};
`;

const file = path.join(__dirname, "build_slides.js");
const parts = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").split(/^\/\/ =+ (?=\d+\. )/m);
const swap = (t, a, b) => { if (!t.includes(a)) throw new Error("không thấy: " + a); return t.replace(a, b); };

let head = parts[0].replace(/^chapter\("0"\);\n/m, "");
head = head.replace(/^const CHAPS = .*$/m, `const CHAPS = ${JSON.stringify(PLAN.slice(1).map(([k, name]) => [k, name]))};`);
head = head.replace(/^const CHC = .*$/m, "const CHC = { 1: K.indigo, 2: K.ink, 3: K.teal, 4: K.orange, 5: K.red, 6: K.green, 7: K.indigo };");
head = head.replace(/^const TOTAL = .*$/m, `const TOTAL = ${PLAN.reduce((a, p) => a + p[2].length, 0)};`);

const body = {};
let tail = "";
parts.slice(1).forEach((p) => {
  const k = parseInt(p, 10);
  let t = "// " + p.replace(/^chapter\("\d"\);\n/gm, "");
  const i = t.indexOf("\nif ((pres._slides");
  if (i >= 0) { tail = t.slice(i); t = t.slice(0, i); }
  body[k] = t;
});
body[1] = swap(body[1], "let s;\n", "");
body[1] = swap(body[1], "Bài trình bày đi theo bảy chương của báo cáo: giới thiệu, cơ sở lý thuyết, mô hình hoá bài toán, giải pháp, thiết kế thực nghiệm, kết quả và kết luận.",
  "Em là Chưởng, trưởng nhóm. Nhóm em có năm thành viên, sẽ lần lượt trình bày phần việc của mình.");
body[20] = swap(body[20], "Mô hình được chọn hơn hồi quy logistic có ý nghĩa thống kê ở cả ba bài; ở P2 hai mô hình boosting tương đương.", "Mô hình được chọn hơn hồi quy logistic ở cả ba bài; ở P2 hai mô hình boosting ngang nhau.");
body[20] = swap(body[20], 's.addNotes("Bảng trên là kết quả', 's.addNotes("Em trình bày kết quả. Bảng trên là kết quả');
body[28] = `
s = S("So sánh với các phương án đối chứng");
who(s, "Đặng Thái Hà");
label(s, "ĐỐI CHỨNG CHO TỪNG PHẦN", 0.55, 1.3, 7.5, K.indigo);
table(s, ["Nội dung", "Đối chứng", "Nhóm em"], [
  [{ text: "Đọc labevents, 158,4 tr dòng", bold: true }, "pandas: hết bộ nhớ", { text: "Spark 8 lõi: 562 s", bold: true, color: K.teal }],
  [{ text: "Tạo đặc trưng P1, EC2", bold: true }, "1 lõi: 678,7 s", { text: "8 lõi: 193,4 s", bold: true, color: K.teal }],
  [{ text: "Tạo đặc trưng P1, EMR", bold: true }, "1 node: 445,2 s", { text: "2 node: 269,3 s", bold: true, color: K.teal }],
  [{ text: "ROC-AUC P1, cùng bệnh nhân", bold: true }, "GWTG-HF: 0,656", { text: "XGBoost: 0,776", bold: true, color: K.teal }],
  [{ text: "ROC-AUC P2, cùng bệnh nhân", bold: true }, "HOSPITAL: 0,643", { text: "LightGBM: 0,680", bold: true, color: K.teal }],
  [{ text: "O/E P1, lô 2020–22", bold: true }, "giữ nguyên: 1,26", { text: "hiệu chỉnh: 1,16", bold: true, color: K.teal }],
  [{ text: "Ca tử vong khi duyệt 10%", bold: true }, "ngẫu nhiên: 10%", { text: "hàng đợi: 54,9%", bold: true, color: K.teal }],
  [{ text: "Phát hiện sự cố dữ liệu", bold: true }, "cổng hiện có: 35,3%", { text: "theo SLO: 99,4%", bold: true, color: K.teal }],
], { x: 0.55, y: 1.62, w: 7.5, colW: [3.1, 2.2, 2.2], rowH: 0.5, leftCols: [1, 2], head: K.indigo });
s.addChart(pres.charts.BAR, [
  { name: "Thang điểm lâm sàng", labels: ["GWTG-HF đủ", "GWTG-HF rút gọn", "HOSPITAL", "LACE"], values: [0.189, 0.071, 0.365, 0.320] },
  { name: "Mô hình của nhóm", labels: ["GWTG-HF đủ", "GWTG-HF rút gọn", "HOSPITAL", "LACE"], values: [0.365, 0.276, 0.431, 0.426] },
], { x: 8.3, y: 1.25, w: 4.45, h: 3.3, barDir: "col", barGrouping: "clustered", chartColors: [K.grey, K.teal], ...chartBase("PR-AUC trên cùng tập bệnh nhân"), showLegend: true, legendPos: "b", legendFontSize: F.cap, legendFontFace: FONT, dataLabelFormatCode: "0.00", valAxisMinVal: 0 });
block(s, 8.3, 4.75, 4.45, 1.3, "Lưu ý", "GWTG-HF đủ chỉ tính được cho 18% số lượt; HOSPITAL dùng 5 trên 7 biến.", K.orange, K.orangeTint);
takeaway(s, "Phần nào của dự án cũng có đối chứng, và đều tốt hơn đối chứng trên cùng dữ liệu.", 6.45);
s.addNotes("Em tổng hợp đối chứng cho từng phần. Về xử lý dữ liệu, pandas hết bộ nhớ, còn Spark đọc xong labevents trong 562 giây; thêm lõi, thêm node đều nhanh hơn. Về mô hình, nhóm em so trên cùng bệnh nhân: P1 đạt ROC-AUC 0,776 so với 0,656 của GWTG-HF, P2 đạt 0,680 so với 0,643 của HOSPITAL. Biểu đồ bên phải cho thấy PR-AUC cũng cao hơn ở cả bốn phép so. Về vận hành, hiệu chỉnh đưa O/E về gần 1, hàng đợi 10% gặp 54,9% ca tử vong, và giám sát theo SLO phát hiện 99,4% sự cố. Lưu ý là GWTG-HF bản đủ chỉ tính được cho 18% số lượt có sinh hiệu, còn HOSPITAL và LACE là bản xấp xỉ.");
`;

const run = (x) => (typeof x === "number" ? `{\n${body[x]}\n}` : `(${x.toString()})();`);
const src = head + HELP + "let s;\n" + PLAN.map(([k, , ids]) => `chapter("${k}");\n` + ids.map(run).join("\n")).join("\n") + tail;
const m = new Module(file, module);
m.filename = file;
m.paths = Module._nodeModulePaths(__dirname);
m._compile(src, file);
