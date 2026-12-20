// HeartGuard AI — bản slide rút gọn 15 slide (~30 phút, khoảng 2 phút mỗi slide): chỉ giữ phần việc chính của nhóm.
// Lấy lại đúng nội dung từng slide trong build_slides.js (một nguồn duy nhất), chỉ chọn, sắp thứ tự và đổi thanh mục lục.
//   node report/slides/build_slides_short.js report/HeartGuard_AI_Nhom11.pptx
const fs = require("fs");
const path = require("path");
const Module = require("module");

// phần → [tên, số thứ tự slide trong build_slides.js]
const PLAN = [
  ["0", "Mở đầu", [1]],
  ["1", "Bài toán", [4, 8]],
  ["2", "Dữ liệu lớn", [9, 10, 11, 12, 19]],
  ["3", "Mô hình", [13, 20]],
  ["4", "Độ tin cậy", [21, 22, 23]],
  ["5", "Hệ thống", [14]],
  ["6", "Kết luận", [26]],
];

const file = path.join(__dirname, "build_slides.js");
const parts = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n").split(/^\/\/ =+ (?=\d+\. )/m);
const swap = (t, a, b) => { if (!t.includes(a)) throw new Error("không thấy: " + a); return t.replace(a, b); };

let head = parts[0].replace(/^chapter\("0"\);\n/m, "");
head = head.replace(/^const CHAPS = .*$/m, `const CHAPS = ${JSON.stringify(PLAN.slice(1).map(([k, name]) => [k, name]))};`);
head = head.replace(/^const CHC = .*$/m, "const CHC = { 1: K.indigo, 2: K.teal, 3: K.orange, 4: K.red, 5: K.green, 6: K.indigo };");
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
  "Bài trình bày tập trung vào phần việc chính của nhóm: bài toán, xử lý dữ liệu lớn bằng Spark, mô hình, kiểm chứng độ tin cậy và hệ thống. Cơ sở lý thuyết, nghiên cứu liên quan và thiết kế thực nghiệm chi tiết có trong báo cáo.");
body[8] = swap(body[8], "Kết quả của từng lớp được trình bày ở chương 6.", "Kết quả của từng lớp được trình bày ở các phần sau.");

const src = head + "let s;\n" + PLAN.map(([k, , ids]) => `chapter("${k}");\n` + ids.map((i) => `{\n${body[i]}\n}`).join("\n")).join("\n") + tail;
const m = new Module(file, module);
m.filename = file;
m.paths = Module._nodeModulePaths(__dirname);
m._compile(src, file);
