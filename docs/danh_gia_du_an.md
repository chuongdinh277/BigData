# Đánh giá chuyên sâu dự án HeartGuard AI (Nhóm 11, INT3229, Chủ đề 4)

Ngày đánh giá: 13/12/2026. Bản này dựa trên **kết quả thật của lượt V2** (chạy trên EC2 ngày 12/12/2026, commit `f4920db`, log `reports/runs/20261212T154014Z`). Mọi con số dưới đây lấy từ `results/` (số tổng hợp, ô < 10 ca đã che).

Mục đích của bản này là **soi dự án bằng con mắt của giám khảo khó tính**. Với mỗi yêu cầu của đề, tài liệu ghi lại:

- đã làm gì và bằng chứng nằm ở đâu;
- điểm mạnh thật sự, điểm yếu thật sự;
- câu hỏi giám khảo có thể hỏi và cách trả lời.

Phần cuối là bảng chấm điểm tự đánh giá và danh sách việc còn lại.

---

## 0. Tóm tắt điều hành

| Hạng mục | Trạng thái | Một câu |
|---|---|---|
| Lượt chạy V2 | ✅ 10/10 bước OK, 0 Traceback | weak 22 phút, ablation 44 phút, độ tin cậy P1/P2/P3 25/25/29 phút |
| Cổng D (mở test) | ✅ ĐẠT | Lần mở bổ sung tái tạo đúng PR-AUC test của lần đầu (lệch **0,0000** ở cả 3 bài) |
| Benchmark Spark | ✅ Đã sửa hai lỗi đo | Broadcast thật sự giúp **28%**, AQE **không giúp** trên một máy; weak scaling hiệu suất **61%** ở 8 core |
| Hiệu năng test | ✅ | P1 PR-AUC 0,344 (lift 7×) · ROC 0,856; P2 ROC 0,681; P3 ROC 0,802; O/E 1,00–1,02 |
| Phát hiện mới đáng giá nhất | — | Drift dữ liệu cực mạnh (AUC miền 0,99) **không** làm hỏng khả năng phân biệt P1/P3; hai luật review **không có tác dụng**; mô hình **đánh giá thấp nguy cơ** khi thiếu xét nghiệm xấu |
| Điểm yếu lớn nhất còn lại | — | P2 phân biệt kém (ROC 0,68; conformal không quyết được 64% ca); Spark chạy trên một máy (`local[n]`) chứ không phải cụm; người duyệt chưa phải bác sĩ |

**Đánh giá tổng thể: 9,0/10** (8,9 trước khi hoàn thiện web ngày 13/12). Đây là dự án trên mức kỳ vọng của một bài tập lớn, nhất là ở tính nghiêm ngặt của đánh giá. Hai điểm có thể bị trừ là quy mô phân tán (một máy) và giá trị lâm sàng hạn chế của P2. Cả hai đều có thể bảo vệ được nếu trình bày đúng (xem mục 9).

---

## 1. Kết quả lượt V2: kiểm tra tính toàn vẹn trước khi tin số liệu

Trước khi phân tích, phải chắc số liệu đáng tin.

1. **Mọi bước thành công.** `summary.tsv`: weak_inputs 346 s, weak 1.339 s, ablation 2.667 s, trust_p1 1.486 s, trust_p2 1.512 s, trust_p3 1.753 s, check_d OK, report_assets OK.
2. **Tập test không bị "nhìn trộm".**
   - Mỗi bài có đúng 1 lần mở chính và 1 lần mở bổ sung (addendum).
   - Lần bổ sung dùng đúng mô hình đã chốt và tái tạo PR-AUC test với sai lệch 0,0000.
   - Như vậy các phân tích mới (conformal, hàng đợi, Holm…) được thêm vào **mà không chọn lại mô hình hay ngưỡng**.
   - Đây là điểm phải nói rõ khi bảo vệ, vì "mở test hai lần" nghe như vi phạm.
3. **Phép đo benchmark lặp lại được.**
   - Ba lần chạy mỗi cấu hình lệch nhau dưới 3%. Ngoại lệ duy nhất là một lần `full` 212 s; trung vị 198 s đã loại ảnh hưởng của nó.
   - Weak scaling ở cấu hình 8 core, 100% dữ liệu đo được 192 s, trùng strong scaling 8 core (193 s). Đây là phép kiểm tra chéo tự nhiên.
4. **Mẫu weak scaling đúng tỷ lệ.**
   - Bản 25% có 39,3 triệu dòng `labevents`, tức 24,8% của 158,4 triệu.
   - Bản 50% có 78,9 triệu (49,8%).
   - Lượt đầu sai chính ở chỗ này; giờ đã đúng.
5. **Không có rò rỉ dữ liệu thật.** Gói kết quả tải về chỉ gồm `results/`, `report/generated/` và log. Không có dữ liệu mức bệnh nhân.

---

## 2. Mục tiêu 1 — Pipeline dữ liệu lớn phân tán

### Đã làm

- Kiến trúc Bronze → Silver → Gold bằng PySpark trên S3.
- Cohort, nhãn, đặc trưng cho 3 bài; khoá sha256 bản chia tập.
- Cổng chất lượng trước khi ghi Gold.
- **Kiểm tra lineage từng giá trị đặc trưng**: mỗi giá trị phải truy được về phép đo nguồn nằm trong cửa sổ thời gian hợp lệ.
- Phễu dữ liệu: 158.374.764 dòng `labevents` thu về 2.588.878 phép đo trong cửa sổ P1.

### Kết quả benchmark thật (lượt V2)

| Thí nghiệm | Kết quả | Diễn giải |
|---|---|---|
| Strong scaling 1→8 core | 678,7 s → 193,4 s, speedup **3,51×**, hiệu suất 44% | Amdahl: phần tuần tự ≈ 18%; dự báo 4 core 2,6×, đo 2,7× (mô hình khớp) |
| Weak scaling 2/4/8 core với 25/50/100% dữ liệu | 116 → 138 → 192 s; hiệu suất **84% → 61%** | Tải mỗi core không đổi nhưng thời gian tăng: 8 core trên một máy tranh nhau băng thông S3, RAM, đĩa shuffle |
| Tắt broadcast (cả gợi ý trong code) | 198 → 253 s (**+28%**) | Join cửa sổ chuyển sang SortMergeJoin + shuffle hai phía |
| Tắt AQE | 194 s (−2%, trong nhiễu) | Một máy, partition đặt tay = 3× core, dữ liệu không lệch → AQE không có gì để tối ưu |
| Tắt cả hai | 242 s (+22%) | Nhanh hơn "chỉ tắt broadcast" 5% — giả thuyết: AQE tốn chi phí thống kê mà không có quyết định để đổi (chưa kiểm chứng) |
| pandas nạp toàn bộ labevents | Bị hệ điều hành dừng vì hết bộ nhớ sau 245 s | Lý do định lượng cho việc dùng Spark |

### Điểm mạnh

- **Trung thực về lỗi đo.**
  - Lượt đầu có hai lỗi đo: weak scaling vẫn quét toàn bảng, và ablation không thật sự tắt broadcast.
  - Nhóm tự phát hiện, giải thích nguyên nhân kỹ thuật (gợi ý `F.broadcast` tường minh thắng cấu hình `autoBroadcastJoinThreshold`), sửa code bằng `maybe_broadcast()` và đo lại.
  - Đây là bằng chứng hiểu sâu Spark, có giá trị hơn một bảng số đẹp.
- **Kết luận có số.** Nhóm nói được "broadcast tiết kiệm 28%, AQE không giúp ở quy mô này" thay vì liệt kê kỹ thuật tối ưu chung chung.
- **Kiểm tra lineage từng giá trị.** Ít nhóm làm đến mức này. Kiểm tra đã bắt một lỗi thật (eGFR ">60" lần chạy 29/11).

### Điểm yếu và rủi ro bị hỏi

- **"Phân tán" nhưng chạy `local[n]` trên một EC2.** Đây là điểm dễ bị bắt nhất. Cách trả lời:
  - Mã Spark không đổi khi chuyển sang cụm. Chỉ cần đổi `master` sang YARN hoặc EMR.
  - Dữ liệu nằm trên S3 nên không phụ thuộc đĩa máy.
  - Kết quả weak scaling 61% **chính là bằng chứng định lượng** cho thấy giới hạn một máy (chung băng thông I/O). Nó cũng là lý do kỹ thuật để lên cụm khi dữ liệu lớn hơn.
  - Lý do chọn một máy là chi phí và DUA (dữ liệu chỉ ở bucket riêng).
  - **Nên nói chủ động trước khi bị hỏi.**
- Strong scaling hiệu suất 44% ở 8 core là trung bình. Nó được giải thích bằng Amdahl và tranh chấp I/O, không phải lỗi.
- Đã đo trên cụm Amazon EMR (YARN, 2 node core m4.large): 1 → 2 node nhanh 1,65 lần, hiệu suất 83%, tốt hơn bước 2 → 4 core trên một máy (78%). Mới có hai điểm đo vì hạn mức 16 vCPU của tài khoản.

---

## 3. Mục tiêu 2 — Mô hình nền phù hợp

### Đã làm

- Ba họ mô hình (hồi quy logistic, XGBoost, LightGBM), dò tham số bằng Optuna.
- Chọn lại bằng **CV 5 fold theo bệnh nhân** và **bootstrap ghép cặp** với luật chọn đặt trước.
- So với mốc sàn (dummy) và thang điểm lâm sàng: GWTG-HF, HOSPITAL, LACE.
- Learning curve.

### Kết quả

| Bài | Mô hình chọn | PR-AUC CV | So với LR (ΔPR-AUC, CI95) | So với thang điểm |
|---|---|---|---|---|
| P1 | XGBoost | 0,309 ± 0,016 | +0,014 [+0,005; +0,022] | GWTG-HF đầy đủ: ROC 0,656 vs mô hình 0,776; PR 0,189 vs 0,365 |
| P2 | LightGBM | 0,426 ± 0,008 | +0,007 [+0,003; +0,011]; **ngang XGBoost** (CI chứa 0) | HOSPITAL ROC 0,643, LACE 0,607 vs mô hình 0,680 |
| P3 | XGBoost | 0,344 ± 0,009 | +0,020 [+0,011; +0,028] | (không có thang điểm chuẩn) |

Learning curve P1 vẫn đang lên: 0,221 với 5% dữ liệu, 0,292 với 50%, 0,307 với 100%. Thêm dữ liệu (ví dụ đa trung tâm) vẫn có thể giúp.

### Điểm mạnh

- Mô hình phức tạp **phải chứng minh** hơn LR có ý nghĩa thống kê. Chênh lệch tuy nhỏ nhưng có CI tách 0.
- Với P2, nhóm **nói thẳng** XGBoost và LightGBM ngang nhau.
- So với công cụ bác sĩ đang dùng **trên đúng tập con thang điểm tính được**. Đây là so sánh công bằng mà nhiều bài bỏ qua.

### Điểm yếu

- Chênh lệch cây so với LR chỉ 0,007–0,020 PR-AUC. Giám khảo có thể hỏi: "vậy sao không dùng LR cho dễ giải thích?" Trả lời:
  - Luật đặt trước chọn cây vì CI tách 0.
  - LR vẫn là mốc trong mọi bảng.
  - SHAP cho cây được kiểm chứng tính cộng, ổn định và trung thực.
  - Nếu bệnh viện ưu tiên tính minh bạch, LR là lựa chọn hợp lệ vì mất rất ít hiệu năng. **Nên nói câu này** — nó cho thấy nhóm hiểu trade-off.
- Thang điểm lâm sàng là bản xấp xỉ: HOSPITAL chỉ có 5/7 biến, và GWTG-HF đầy đủ chỉ tính được ở 18% ca. Phải nói rõ là bản xấp xỉ.

---

## 4. Mục tiêu 3 — Chỉ số ROC-AUC, PR-AUC, F1, hiệu chuẩn

### Kết quả test (mở một lần, CI 95% bootstrap theo bệnh nhân)

| Bài | PR-AUC [CI] | ROC-AUC [CI] | F1 | Brier | O/E |
|---|---|---|---|---|---|
| P1 XGBoost | 0,344 [0,304; 0,388] | 0,856 [0,840; 0,871] | 0,380 | 0,0382 | 1,01 |
| P2 LightGBM | 0,415 [0,385; 0,444] | 0,681 [0,667; 0,695] | 0,457 | 0,1709 | 1,02 |
| P3 XGBoost | 0,353 [0,320; 0,387] | 0,802 [0,783; 0,817] | 0,385 | 0,0777 | 1,00 |

- **Test cao hơn CV không phải dấu hiệu gian lận**: PR-AUC test P1 là 0,344 so với CV 0,309. Mô hình và ngưỡng đã chốt trước khi mở test. CI test [0,304; 0,388] chứa giá trị CV, nên chênh lệch nằm trong biến động của một tập test cỡ 539 ca dương.
- **Hiệu chuẩn**:
  - P1 và P2 đã hiệu chuẩn tốt ngay, nên cross-fit chọn "không hiệu chỉnh".
  - P3 chọn Platt (slope 1,04 → 1,00).
  - O/E trên test 1,00–1,02.
- **Bài học L4**: trọng số lớp làm Brier tăng 2–4 lần và PR-AUC giảm. Đây là một trong các "lỗi đã xảy ra thật".

### Đánh giá

Đây là phần rất mạnh: có CI, DCA, bảng điểm cắt kèm NNE, và hiệu chuẩn chọn bằng cross-fit.

Điểm cần chuẩn bị là **giải thích vì sao PR-AUC 0,34 là tốt**:

- Tỷ lệ nền P1 là 4,9%, nên mô hình ngẫu nhiên chỉ có PR-AUC 0,049. Lift là 7×.
- Ở ngưỡng 0,20, cứ 2,7 ca cảnh báo có 1 ca tử vong thật.

---

## 5. Mục tiêu 4 — Giải thích từng bệnh nhân

### Đã làm

TreeSHAP, kiểm chứng 4 tính chất:

| Tính chất | P1 | P2 | P3 |
|---|---|---|---|
| Đúng về toán (sai số tính cộng) | 8×10⁻⁶ | < 10⁻⁵ | < 10⁻⁵ |
| Ổn định (Spearman giữa 5 fold) | 0,97 | 0,94 | 0,98 |
| Trung thực (che top-5 / che ngẫu nhiên) | 6,1× | 11,6× | 7,1× |
| Hợp lý lâm sàng (đúng chiều y văn) | 35/41 | 40/53 | 43/53 |

### Lượt V2: giải thích các cột "ngược chiều" (12 cột)

| Kết luận | Số cột | Ví dụ |
|---|---|---|
| H1 — chia điểm trong họ (tổng cả họ vẫn đúng chiều) | 7 | `wbc_first` ngược chiều vì tương quan 0,94 với `wbc_max`; tổng họ WBC ρ = +0,83 |
| H2 — tín hiệu xu hướng | 3 (`bicarbonate_first` cả 3 bài) | Cố định giá trị xấu nhất: bicarbonate đầu càng "tốt" thì mức tụt càng lớn, SHAP tăng theo mức tụt (ρ 0,26–0,32) |
| H3 — chưa giải thích được | 3 | `creatinine_first` (P1, P3), `creatinine_max` (P3) |

**Thí nghiệm ràng buộc đơn điệu** (ép mọi xét nghiệm theo chiều y văn, CV cùng fold):

| Bài | ΔPR-AUC | CI95 | Kết luận |
|---|---|---|---|
| P1 | −0,005 | [−0,009; −0,001] | Giảm có ý nghĩa → chiều "ngược" mang thông tin thật |
| P2 | −0,001 | [−0,002; +0,001] | Không mất → **có thể triển khai bản ràng buộc** |
| P3 | −0,008 | [−0,011; −0,004] | Giảm có ý nghĩa |

### Điểm mạnh

Phần này **vượt xa** "vẽ biểu đồ SHAP". Nhóm kiểm định giả thuyết về chính lời giải thích, và có thí nghiệm định lượng cái giá của việc ép giải thích hợp y văn. Câu chốt nên nói: *"giải thích luôn đúng chiều" và "hiệu năng tối đa" là hai mục tiêu xung đột thật, và nhóm đo được giá của xung đột đó.*

### Điểm yếu

- **`creatinine_first` vẫn là H3.** Giám khảo có nền y khoa có thể hỏi. Trả lời:
  - Giả thuyết là bệnh thận mạn ổn định (creatinine cao nền, được theo dõi sát) khác với tổn thương thận cấp. Tiêu chí KDIGO định nghĩa AKI bằng mức **tăng**, không bằng mức tuyệt đối.
  - Cần bác sĩ xác nhận; có thể tách cờ "có bệnh thận mạn" làm đặc trưng.
  - **Không được nói là đã giải thích xong.**
- SHAP mô tả mô hình, không phải nhân quả. Báo cáo đã ghi, và khi trình bày cũng phải nói.

---

## 6. Mục tiêu 5 — Drift dữ liệu và drift mô hình

### Kết quả chính

- **Drift dữ liệu rất mạnh.**
  - AUC bộ phân loại miền giữa 2008–2010 và 2020–2022 là 0,99 ở cả 3 bài.
  - Khoảng 80% đặc trưng vượt ngưỡng PSI null bootstrap (ngưỡng theo cỡ lô ≈ 0,009–0,010).
- **Phân rã nguyên nhân drift** (mới trong V2):
  - *Cửa sổ nhìn lại* — **bị bác bỏ**. Đặc trưng tiền sử không giới hạn (−87%) và có cửa sổ 365 ngày (−70%) giảm như nhau, và đều **giảm**. Tỷ lệ lượt là lần nhập viện đầu tăng 343%.
  - Diễn giải của nhóm: `anchor_year_group` gắn theo bệnh nhân, nên bệnh nhân ở lô muộn là "bệnh nhân mới với hệ thống".
  - *Đổi danh mục* — **xác nhận**. `EMERGENCY_ROOM` biến mất khỏi `admission_location`, cho PSI 5,96.
  - **Nhưng hai nguyên nhân này chỉ giải thích phần nhỏ.** Bỏ cả tiền sử lẫn mã hành chính và ICD, AUC miền chỉ giảm 0,99 → 0,96. Phần còn lại là drift thật của xét nghiệm, sinh hiệu và mẫu thiếu.
- **Drift mô hình** (huấn luyện 2008–2013, đánh giá lô sau):

| Bài | ROC-AUC lô 2020–2022 | O/E lô 2020–2022 | Kết luận |
|---|---|---|---|
| P1 | 0,833 (gần như không đổi) | 1,26 → hiệu chỉnh intercept 1,16 | Phân biệt bền, hiệu chuẩn lệch |
| P2 | 0,628 (giảm từ 0,673) | 0,76 → 0,88 | **Suy giảm thật** — tỷ lệ tái nhập giảm 28% → 17%, mô hình dựa vào tiền sử (nhóm trôi mạnh nhất) |
| P3 | 0,801 (không đổi) | 1,07 | Bền |

- **Ba chiến lược bảo trì**:
  - P1 lô cuối: huấn luyện lại tăng PR-AUC 0,348 → 0,374; hiệu chỉnh intercept sửa O/E tốt nhất.
  - P2: hiệu chỉnh lại đưa O/E 2017–2019 từ 0,88 về 1,02.

### Phát hiện đáng giá nhất của cả dự án

**Drift dữ liệu cực mạnh không đồng nghĩa với mô hình hỏng.** Một hệ thống chỉ báo động bằng PSI hay AUC miền sẽ báo động liên tục mà không phân biệt được drift vô hại với drift có hại. Quyết định bảo trì phải dựa trên O/E và PR-AUC khi nhãn về, kèm thời gian trễ nhãn (P1 khi ra viện, P2 +30 ngày, P3 +90 ngày). **Đây là thông điệp nên đặt ở slide drift.**

### Điểm yếu và câu hỏi có thể gặp

- *"Lô thời gian là `anchor_year_group` 3 năm gắn theo bệnh nhân, sao gọi là drift theo thời gian?"* Đã ghi trong giới hạn. Trả lời: đây là độ phân giải thời gian tốt nhất MIMIC-IV cho phép sau khử định danh. Kết luận về drift là gần đúng.
- Giải thích "bệnh nhân mới với hệ thống" là **giả thuyết**, chưa kiểm chứng trực tiếp. Có thể kiểm bằng cách so phân bố `anchor_year` với năm nhập viện đầu tiên, nhưng chưa làm.
- Giám sát theo lô, chưa theo luồng. Đề cho phép theo lô, nên đây không phải lỗi.

---

## 7. Mục tiêu 6 — Nhất quán giữa các nhóm bệnh nhân

### Đã làm

- 13 trục, có lý do chọn từng trục, gồm cả nhóm giao nhau giới × tuổi và bảo hiểm × ICU.
- CI bootstrap cho mỗi nhóm; nhóm < 10 ca được che.
- Hiệu chuẩn lại theo nhóm kém nhất.
- **Lượt V2: hiệu chỉnh đa so sánh** Holm/BH. Mỗi nhóm có hai kiểm định: ROC-AUC theo Hanley–McNeil, và O−E theo Poisson-nhị thức.

### Kết quả hiệu chỉnh đa so sánh (test)

| Bài | Cờ thô | Sau Holm | Còn lại |
|---|---|---|---|
| P1 | 4 | 1 | Chủng tộc UNKNOWN lệch hiệu chuẩn (O/E 1,48) |
| P2 | 23 | 5 | 4 nhóm ROC-AUC, trong đó có tuổi 18–64, tuổi 80+, nơi xuất viện OTHER; chủng tộc UNKNOWN (O/E 0,43) |
| P3 | 15 | 0 | — |

**42 cờ thô chỉ còn 6.** Nếu không hiệu chỉnh, báo cáo sẽ "phát hiện" nhiều chênh lệch giả. Ví dụ lô 2020–2022 của P1 (ROC 0,789) không còn ý nghĩa sau Holm vì chỉ có 63 ca tử vong.

### Phân tích chênh lệch còn lại (đây là chỗ thể hiện tư duy)

- **Chủng tộc "UNKNOWN" lệch theo hai chiều ngược nhau.**
  - P1: mô hình đánh giá thấp nguy cơ. P2: mô hình đánh giá cao nguy cơ.
  - Tỷ lệ tử vong trong viện của nhóm này là 16,9%, gấp 3,4 lần chung. "UNKNOWN" là **dấu vết của mức độ nặng và quy trình ghi chép** (bệnh nhân tử vong sớm chưa kịp ghi chủng tộc), không phải một nhóm dân số.
  - Ở P2, người đã tử vong không thể tái nhập (**rủi ro cạnh tranh**), nên mô hình đánh giá cao nguy cơ tái nhập.
- **P2 kém dần theo tuổi**: ROC 0,717 ở 18–64 xuống 0,649 ở ≥ 80. Đây cũng là nhóm có rủi ro cạnh tranh tử vong cao nhất.
- **Nơi xuất viện OTHER** (P2) chỉ có 60 lượt, ROC 0,37: cảnh báo cỡ mẫu, không phải kết luận.

### Điểm mạnh

Nhóm làm đúng thống kê (đa so sánh) và giải thích nguyên nhân thay vì chỉ liệt kê cờ. Phát hiện rủi ro cạnh tranh trong thiết kế nhãn P2 là một nhận xét ở mức nghiên cứu.

### Điểm yếu

- Đề viết "tính nhất quán về hiệu quả điều trị". Báo cáo đã giải thích nhóm hiểu là nhất quán **hiệu năng mô hình**, vì dữ liệu quan sát không cho kết luận nhân quả. Nên nói chủ động khi trình bày.
- Chưa sửa rủi ro cạnh tranh của P2 (nhãn kết hợp "tái nhập hoặc tử vong", hoặc mô hình Fine–Gray). Ghi là hướng phát triển.

---

## 8. Mục tiêu 7 — Xem xét thủ công (human-in-the-loop)

### Đã làm

- 7 lý do gắn cờ cộng cờ conformal, 3 mức ưu tiên.
- Vòng đời PENDING → IN_REVIEW → REVIEWED/ESCALATED; chuyển sai bị từ chối HTTP 409.
- **Nhật ký kiểm toán chỉ được thêm**: trigger trong CSDL chặn UPDATE/DELETE. Người duyệt có khoá riêng (`REVIEWER_TOKENS`).
- Lượt V2 bổ sung:
  - conformal Mondrian;
  - đánh giá từng lý do riêng lẻ;
  - hàng đợi theo năng lực;
  - ngưỡng HIGH_RISK của hàng đợi tự nâng khi vượt năng lực 15%.

### Kết quả (test)

**Conformal α = 0,10**:

| Bài | Phủ lớp 0 | Phủ lớp 1 | Tập {0,1} (không quyết được) |
|---|---|---|---|
| P1 | 90,0% | 89,8% | 33% |
| P2 | 90,1% | 90,5% | **64%** |
| P3 | 89,7% | 91,1% | 43% |

Cam kết độ phủ đạt đúng, kể cả lớp dương hiếm. Không có tập rỗng.

**Từng lý do có thật sự bắt ca mô hình kém không** (Brier chuẩn hoá theo tỷ lệ nền, > 1 = có tác dụng):

| Lý do | P1 | P2 | P3 |
|---|---|---|---|
| NEAR_THRESHOLD | ✅ 1,23 | ✅ 1,10 | ✅ 1,19 |
| CONFORMAL_AMBIGUOUS | ✅ 1,33 | ✅ 1,19 | ✅ 1,30 |
| LOW_CONFIDENCE | ❌ 0,95 | ✅ 1,00 | ✅ 1,01 |
| OUT_OF_DISTRIBUTION | ❌ 0,95 | ❌ 0,97 | ❌ 0,88 |
| MISSING_KEY_LAB / HIGH_MISSINGNESS | ❌ | ❌ | ✅ |

**Hàng đợi theo năng lực**: chỉ xem 10% số ca thì bắt được **55%** ca tử vong P1 (tỷ lệ dương trong phần xem 27%, gấp 5,5 lần nền), 36% ở P3 và 20% ở P2.

### Đánh giá thẳng

- **Điểm rất mạnh**: nhóm **tự kiểm định luật review của chính mình** và báo cáo hai luật không có tác dụng.
  - Số đo gộp ("Brier nhóm cờ gấp 7 lần") che mất điều này, vì nhóm cờ có tỷ lệ nền cao hơn.
  - Chỉ chuẩn hoá theo tỷ lệ nền và xét từng lý do mới thấy.
  - Đây là kiểu phát hiện giám khảo đánh giá cao.
- **Điểm yếu thật**:
  - Hàng đợi tổng còn quá rộng: 50% ca P1, 81% ca P2. Cờ conformal chiếm phần lớn.
  - Trong thực tế phải dùng **hàng đợi theo năng lực** (xếp theo ưu tiên rồi xác suất). Hệ thống đã có, nhưng phải nói rõ hàng đợi "tất cả ca có cờ" chỉ là danh sách ứng viên.
- **Nên làm (tuỳ thời gian)**:
  - Bỏ OUT_OF_DISTRIBUTION khỏi tiêu chí tin cậy, hoặc chuyển nó thành cờ chất lượng dữ liệu ưu tiên 3.
  - Với MISSING_KEY_LAB, giữ vì lý do an toàn (xem mục dưới), dù Brier không ủng hộ.

### Độ bền khi thiếu dữ liệu (thuộc độ tin cậy, gắn với review)

- **P2 gần như miễn nhiễm.** Che 100% ngẫu nhiên chỉ làm PR-AUC giảm 0,415 → 0,393, vì P2 dựa vào tiền sử nhập viện.
- **P1/P3 nhạy.** Che 100% ngẫu nhiên làm PR-AUC P1 giảm 48%.
- **MNAR nguy hiểm về hiệu chuẩn.**
  - Che phần tư xét nghiệm xấu nhất làm O/E P1 = 1,78: mô hình đánh giá thấp gần một nửa nguy cơ ở bệnh nhân nặng nhất.
  - Nguyên nhân: trên dữ liệu thật, thiếu xét nghiệm đi kèm bệnh nhân nhẹ (tử vong 2,5% so với 4,9% chung), nên mô hình học "thiếu = ổn".
  - **Đây là lý do an toàn để luôn đưa ca thiếu xét nghiệm chính vào hàng đợi.**
- **Cách xử lý thiếu không quan trọng trên dữ liệu đủ.**
  - Bốn cách (median kèm cờ, median không cờ, NaN gốc, MICE) cách nhau ≤ 0,005 PR-AUC.
  - MICE không hơn median dù chậm hơn nhiều.
  - Khi thiếu nặng, NaN gốc cho O/E gần 1 nhất (P3: 1,11 so với 1,34).

---

## 8b. Ứng dụng web (API + giao diện hai cổng)

Kiểm tra ngày 13/12/2026: đọc toàn bộ code backend (≈ 1.300 dòng Python) và frontend (≈ 1.900 dòng TypeScript), chạy test, build, rồi chạy web trên máy với gói mô hình DEMO và bấm thử từng màn hình.

### Đã làm

| Thành phần | Nội dung |
|---|---|
| Backend FastAPI | 5 router: dự đoán / giải thích / kiểm tra đầu vào; hàng đợi review; quản trị; giám sát drift + ghi kết cục thật; hệ thống và báo cáo |
| Nạp mô hình | Nạp gói **một lần** khi khởi động, từ thư mục hoặc S3 (IAM Role), **kiểm SHA256**. Một bài lỗi không làm sập các bài khác |
| CSDL | PostgreSQL, 4 bảng. Nhật ký `review_audit` **chỉ thêm**: chặn ở cả ORM lẫn trigger CSDL |
| Phân quyền | Cổng người dùng mở; cổng quản trị cần `X-Admin-Token`. Có khoá riêng từng người duyệt; so khoá bằng `hmac.compare_digest` |
| Vòng đời review | PENDING → IN_REVIEW → REVIEWED / ESCALATED, kiểm tra chuyển trạng thái hợp lệ (409), bắt buộc ghi quyết định khi đóng ca |
| Giám sát | Drift dữ liệu (PSI có ngưỡng null theo cỡ mẫu) và drift mô hình (O/E, Brier, ECE, AUC) trên chính các dự đoán đã phục vụ, so với mức nền dev OOF |
| Frontend | React + TypeScript, 9 trang ở 2 cổng; nhãn DEMO khi chạy gói dữ liệu giả; banner "not for clinical use" |
| Triển khai | Docker Compose: API chỉ mở trong mạng nội bộ (nginx proxy `/api`), **bắt buộc đặt ADMIN_TOKEN** mới khởi động được |
| Danh sách ưu tiên hằng ngày *(thêm 13/12)* | Tải CSV nhiều bệnh nhân (≤ 5.000) → chấm cả lô, xếp theo đúng thứ tự hàng đợi đã kiểm chứng trên test (ca có cờ trước, theo ưu tiên rồi xác suất), chỉ đưa **K ca trong năng lực** vào hàng đợi review; hiện tỷ lệ bắt ca kiểm chứng trên test (vd xem 20% bắt 69,6% ca tử vong P1) |
| Đọc phiếu xét nghiệm PDF *(thêm 13/12)* | Trích 20 xét nghiệm, sinh hiệu, tuổi, giới, tiền sử từ PDF có lớp chữ (tiếng Việt/Anh), quy đổi đơn vị SI, có bằng chứng từng dòng; chỉ điền form, người dùng kiểm tra rồi mới dự đoán; không lưu file |
| Vòng giám sát khép kín *(thêm 13/12)* | Nhập kết cục thật từ CSV (ghép theo `case_id`/`prediction_id`); hệ thống đưa ra **việc cần làm** (ghi thêm kết cục / hiệu chỉnh lại / huấn luyện lại) theo luật rút từ thí nghiệm 3 chiến lược bảo trì của V2; hiện ở trang Drift và Tổng quan |
| Kết quả V2 trên web *(thêm 13/12)* | Tab "Kiểm định V2": conformal, hiệu quả từng luật review, hàng đợi theo năng lực, Holm/BH, so sánh cách xử lý thiếu, cột SHAP ngược chiều + thí nghiệm đơn điệu, drift danh mục |
| Giới hạn tần suất *(thêm 13/12)* | 120 lệnh ghi/phút/IP (cấu hình `RATE_LIMIT_PER_MIN`), trả 429 + `Retry-After`; IP lấy từ phần tử cuối `X-Forwarded-For` do nginx thêm |

### Kết quả kiểm tra

| Kiểm tra | Kết quả |
|---|---|
| `pytest tests/test_api.py` | 8/8 pass |
| `npm run build` (typecheck + build) | Pass, bundle JS 235 kB (75 kB gzip) |
| 12 ca demo (4 ca × 3 bài) qua `/predict` | 12/12 trả 200, mức nguy cơ tăng đúng thứ tự thấp → cao |
| 9 trang giao diện | Đều hiển thị, không lỗi console, không "NaN/undefined" |
| Trang Đánh giá mô hình (5 tab × 3 bài) | Hiển thị đúng số **thật** của V2 (ví dụ P1 test ROC 0,856, PR 0,344) |
| Trang Dữ liệu & pipeline | Hiển thị đúng benchmark V2 (strong, weak, ablation) |
| **Triển khai thật trên EC2** *(13/12)* | 3 gói V2 nạp từ S3; `tools/verify_deploy.py` **17/17 PASS** (đúng gói của lần mở test, ngưỡng HIGH khớp báo cáo); bằng chứng `results/deploy_check/20261213T093612Z/` |
| Test sau khi bổ sung *(13/12)* | `test_api.py` + `test_pdf_extract.py`: 21/21 pass (thêm test PDF, danh sách ưu tiên, nhập kết cục, luật khuyến nghị, giới hạn tần suất); 9 file test ML/độ tin cậy không cần Spark: 56/56 pass |
| Toàn bộ test kể cả Spark *(14/12)* | Trên Linux (container `python:3.12-slim-bookworm` + OpenJDK 17, cấu hình giống CI, chạy trên EC2, chỉ dữ liệu giả): **187/187 pass** trong 7 phút 20 giây. Trên máy Windows của nhóm, Spark trước đây treo vì hai lỗi môi trường: script `.cmd` của Spark làm hỏng đường dẫn có dấu (`Dự Án`), và worker Python 3.12 thoát mà không flush socket. Đã sửa cả hai trong `tests/conftest.py` + `tests/spark_win/` (chỉ bật trên Windows). Phần còn lại trên Windows (ghi Parquet/CSV cần `winutils.exe` của Hadoop) là giới hạn môi trường; không tải bản dựng không chính thức |
| Lỗi tìm thấy khi triển khai lại *(13/12)* | Hai worker API cùng tạo trigger CSDL lúc khởi động → `tuple concurrently updated`, container tự khởi động lại một lần. Đã sửa bằng khoá advisory PostgreSQL; sau sửa: 0 lần khởi động lại, 0 Traceback, kiểm chứng PASSED |

### Điểm mạnh

- **Kiến trúc đúng chuẩn phục vụ mô hình:** không huấn luyện trong API, gói có phiên bản và checksum, một bài lỗi không kéo sập cả hệ thống.
- **Nhật ký kiểm toán thật sự không sửa được** (trigger CSDL), và ghi đúng danh tính người duyệt khi dùng khoá riêng. Đây là điểm ít nhóm làm.
- **Giám sát sau triển khai trên dữ liệu phục vụ thật**, có xử lý nhãn đến muộn (P1 khi ra viện, P2 sau 30 ngày, P3 sau 90 ngày) và ngưỡng PSI theo cỡ mẫu.
- Trung thực với người xem: nhãn DEMO, banner nguyên mẫu, trang quản trị chỉ có số tổng hợp.

### Điểm yếu (tìm được khi kiểm tra)

| # | Vấn đề | Mức độ | Bằng chứng |
|---|---|---|---|
| W1 | **[Đã sửa 13/12]** **Chưa có bằng chứng web chạy với gói mô hình thật.** Script `tools/verify_deploy.py` có sẵn nhưng chưa từng chạy (không có `results/deploy_check/`). Trên máy chỉ có gói `synthetic-*` | **Cao** — giám khảo hỏi "web này dùng mô hình thật không?" là chưa có câu trả lời có bằng chứng | Đã triển khai trên EC2 với 3 gói V2 từ S3; `tools/verify_deploy.py` 17/17 PASS, bằng chứng ở `results/deploy_check/20261213T093612Z/` |
| W2 | **[Đã sửa 13/12]** **Web chậm một phiên bản so với báo cáo.** API `/reports` không đưa ra các kết quả V2: conformal, kiểm định từng luật review, hàng đợi theo năng lực trên test, Holm/BH, imputation, category shift, kiểm tra lookback | Cao — phần mạnh nhất của V2 không thấy trên web | Nay có `GET /reports/{task}/v2` và tab "Kiểm định V2" ở trang Đánh giá |
| W3 | **[Đã sửa 13/12]** **Lộ đầu vào ca bệnh qua cổng người dùng.** `/reviews` khoá vì "chứa đầu vào ca bệnh", nhưng `/predictions/{id}` (không khoá) trả nguyên `features` của mọi ca, kể cả ca đang chờ duyệt | Trung bình — không nhất quán về phân quyền | Nay chỉ trả `features` khi có khoá quản trị; có test `test_admin_portal_requires_token_when_set` |
| W4 | **[Đã sửa 13/12]** Lý do `CONFORMAL_AMBIGUOUS` hiện **mã thô** trên giao diện (thiếu trong bảng dịch); tập conformal của từng ca không hiển thị | Thấp nhưng dễ thấy khi demo | Nay hiện lý do tiếng Việt và dòng "Tập conformal (phủ 90%)" trên thẻ dự đoán |
| W5 | **[Đã sửa 13/12]** Hàng đợi review chỉ tải **100 ca đầu, không phân trang**. Khi chạy thử, có 738 ca chờ, giao diện chỉ thấy 100 | Trung bình | Nay phân trang 50 ca/trang, hiện "1–50 / 739 ca" và nút Trước/Sau |
| W6 | **[Đã sửa 13/12]** Trang Dữ liệu ghi cứng tên bucket cũ `heartguard-mimic-group11` (bucket thật hiện là bucket khác); benchmark in 36 dòng thô, không có bảng speedup tổng hợp | Thấp | Nay lấy bucket từ `MODEL_S3_PREFIX`; bảng tổng hợp trung vị, speedup (×3,51 ở 8 core), hiệu suất, ablation; số đo thô thu gọn |
| W7 | **[Đã sửa 13/12]** Ca demo hiển thị số lẻ dấu phẩy động (`1008.0000000000001`) | Thấp, thẩm mỹ | Nay làm tròn 3 chữ số; có test `test_demo_cases_are_rounded` |
| W8 | **[Sửa một phần 13/12]** Không có giới hạn tần suất gọi `/predict` (mỗi lần ghi một dòng CSDL) và không có test giao diện tự động | Thấp với nguyên mẫu | Đã có giới hạn tần suất + test; **còn thiếu** test giao diện tự động (hiện kiểm bằng tay trên trình duyệt) |

### Câu hỏi giám khảo có thể hỏi

- "Mở web lên cho xem dự đoán với **mô hình thật**." → Có: triển khai EC2 với 3 gói V2, kiểm chứng 17/17 (W1 đã sửa).
- "Kết quả conformal / hàng đợi theo năng lực trong báo cáo có trên web không?" → Có, tab "Kiểm định V2" (W2 đã sửa).
- "Web này dùng vào việc gì trong vận hành?" → Đầu ca tải danh sách bệnh nhân → danh sách K ca cần xem trước; người duyệt xử lý hàng đợi; khi có kết cục, nhập file → hệ thống báo có cần hiệu chỉnh lại / huấn luyện lại không.
- "Web có test giao diện tự động không?" → Chưa; giao diện được kiểm bằng tay, logic nằm ở API đã có test (W8 còn lại).

### Nên sửa trước khi bảo vệ (theo thứ tự)

Đã sửa ngày 13/12: W1, W2, W3, W4, W5, W6, W7 và một phần W8. Còn lại duy nhất: test giao diện tự động (vd Playwright cho 3 luồng chính: danh sách ưu tiên, dự đoán một ca, xử lý review). Khoảng 2–3 giờ, giá trị thấp với nguyên mẫu.

**Điểm web: 9,0/10** (8,0 lúc kiểm tra đầu; 8,3 sau khi sửa W3–W7). Web nay có vai trò vận hành rõ ràng: danh sách ưu tiên theo năng lực đã kiểm chứng, hàng đợi review có kiểm toán, vòng giám sát khép kín từ kết cục thật đến khuyến nghị bảo trì, và đã chứng minh chạy với mô hình thật. Chưa lên 10 vì chưa có test giao diện tự động và chưa thử với người dùng lâm sàng thật.

---

## 9. Câu hỏi khó giám khảo có thể hỏi — và câu trả lời

| # | Câu hỏi | Trả lời ngắn có số |
|---|---|---|
| 1 | "Chạy một máy thì sao gọi là phân tán?" | Spark `local[n]`, code giữ nguyên khi chuyển sang cụm. Weak scaling 61% là bằng chứng định lượng của giới hạn một máy. Broadcast join tiết kiệm 28% — ý nghĩa còn lớn hơn trên cụm vì shuffle qua mạng. pandas hết bộ nhớ sau 245 s. |
| 2 | "Mở test hai lần là vi phạm?" | Lần hai là addendum: cùng mô hình, cùng ngưỡng, chỉ thêm phân tích. Kiểm tra tự động bắt buộc PR-AUC lệch ≤ 0,005; thực tế lệch 0,0000. |
| 3 | "Cây chỉ hơn LR 0,01 PR-AUC, sao không dùng LR?" | CI tách 0, luật đặt trước. Nếu ưu tiên minh bạch thì LR hợp lệ — nhóm báo cáo cả hai. |
| 4 | "P2 ROC 0,68 có dùng được không?" | Ngang y văn về tái nhập viện, và hơn HOSPITAL/LACE. Conformal cho thấy 64% ca không quyết được ở mức phủ 90%, nên P2 chỉ dùng để **xếp ưu tiên trong năng lực**, không để quyết định. |
| 5 | "SHAP có đáng tin không?" | Tính cộng 10⁻⁵, ổn định 0,94–0,98, trung thực 6–12×. Cột ngược chiều được kiểm định H1/H2/H3; chỉ 3/12 chưa giải thích. |
| 6 | "Drift 0,99 mà vẫn dùng mô hình?" | ROC P1/P3 ở lô cuối không đổi; chỉ hiệu chuẩn lệch, và hiệu chỉnh intercept sửa được phần lớn. P2 suy giảm thật nên cần huấn luyện lại định kỳ. |
| 7 | "Kiểm định ~50 nhóm, chắc có nhóm 'có ý nghĩa' do ngẫu nhiên?" | Đúng: 42 cờ thô chỉ còn 6 sau Holm. |
| 8 | "Hàng đợi 50% thì ai xem nổi?" | Hàng đợi theo năng lực: xem 10% bắt 55% ca tử vong P1. Danh sách có cờ chỉ là ứng viên. |
| 9 | "Luật review có thật sự hoạt động?" | Đánh giá từng luật: 2 luật không hoạt động (OOD, LOW_CONFIDENCE ở P1) và nhóm báo cáo thẳng; conformal được thêm và đạt phủ 90%. |
| 10 | "Dữ liệu MIMIC có lên mạng/AI không?" | Không. Dữ liệu chỉ ở bucket riêng; repo và báo cáo chỉ có số tổng hợp, ô < 10 được che. |

---

## 10. Việc còn lại (xếp theo giá trị trên công sức)

| Ưu tiên | Việc | Công sức | Giá trị |
|---|---|---|---|
| 1 | ~~Chạy web với gói mô hình thật trên EC2 và lưu bằng chứng~~ **Đã xong 13/12** (17/17 PASS) | — | — |
| 2 | Tập dượt trả lời 10 câu ở mục 9; đưa câu 1, 2, 6 vào slide chủ động | 1 giờ | Rất cao |
| 3 | Dọn dữ liệu weak scaling tạm trên S3 (`*_weak_*`, `gold/p1/_bench_*`) để giảm phí | 5 phút | Chi phí |
| 4 | Chuyển OUT_OF_DISTRIBUTION sang ưu tiên 3 (cờ chất lượng dữ liệu) vì đã chứng minh không bắt ca khó | 30 phút + chạy lại | Trung bình |
| 5 | Kiểm chứng giả thuyết "bệnh nhân mới với hệ thống" cho drift tiền sử | 1–2 giờ | Trung bình |
| 6 | Một lượt Spark trên EMR 2–3 node để có số phân tán thật | Nửa ngày + chi phí | Đã làm (12/2026): 1 → 2 node, speedup 1,65; có thể mở rộng lên 3–4 node khi xin tăng hạn mức vCPU |
| 7 | Nhãn P2 kết hợp "tái nhập hoặc tử vong 30 ngày" để xử lý rủi ro cạnh tranh | 1 ngày | Nghiên cứu, không bắt buộc |

---

## 11. Bảng tự chấm điểm

| Mục tiêu | Điểm | Lý do chính | Điều sẽ đưa lên 10 |
|---|---|---|---|
| 1. Pipeline phân tán | 8,5 | Medallion + lineage từng giá trị + benchmark sửa lỗi trung thực; nhưng một máy | Lượt trên cụm nhiều node |
| 2. Mô hình nền | 9,0 | CV theo bệnh nhân, ghép cặp, luật đặt trước, so thang điểm lâm sàng | Thang điểm đủ biến |
| 3. Chỉ số | 9,5 | CI, hiệu chuẩn cross-fit, DCA, test một lần có kiểm tra tự động | — |
| 4. Giải thích | 9,5 | 4 kiểm chứng + kiểm định H1/H2/H3 + thí nghiệm đơn điệu | Bác sĩ xác nhận H3 creatinine |
| 5. Drift | 9,0 | PSI ngưỡng null, AUC miền, phân rã nguyên nhân, 3 chiến lược bảo trì; kết luận "drift ≠ hỏng" | Giám sát theo luồng; kiểm chứng giả thuyết anchor |
| 6. Nhóm con | 9,0 | 13 trục, giao nhau, Holm/BH, phân tích nguyên nhân (rủi ro cạnh tranh) | Sửa thiết kế nhãn P2 |
| 7. Review | 8,5 | Conformal đạt phủ, kiểm định từng luật, năng lực, audit không sửa được; hàng đợi tổng còn rộng | Bỏ luật vô tác dụng, thử với bác sĩ |
| Ứng dụng web | 9,0 | Chạy thật với mô hình V2 (17/17), danh sách ưu tiên theo năng lực đã kiểm chứng, đọc PDF, vòng giám sát có khuyến nghị bảo trì, audit chặn ở CSDL | Test giao diện tự động; thử với người dùng lâm sàng |
| Báo cáo và trình bày | 9,0 | 28 trang, 38 slide, bảng sinh tự động, kịch bản demo Big Data chạy trên dữ liệu thật, nói thẳng thất bại | Rút gọn thông điệp mỗi slide |
| **Tổng** | **≈ 9,0** | | |

**Nhận định cuối.** Điểm khác biệt của dự án không nằm ở con số AUC. Nó nằm ở chỗ **mỗi kết luận đều có phép kiểm tra có thể thất bại, và nhóm báo cáo cả những lần thất bại**:

- ablation đo sai;
- hai luật review vô tác dụng;
- ràng buộc đơn điệu có giá;
- drift không làm hỏng mô hình như dự đoán.

Trình bày theo hướng "chúng tôi đã cố gắng chứng minh hệ thống sai, và đây là những gì tìm được" sẽ thuyết phục hơn mọi bảng số đẹp.
