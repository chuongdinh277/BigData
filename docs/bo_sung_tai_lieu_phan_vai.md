# Bổ sung cho "Tài liệu chi tiết dự án và phân vai Nhóm 11"

Sáu mục dưới đây vá những chỗ tài liệu phân vai còn thiếu so với đề. Mọi con số lấy từ `results/trust/<task>/report.md` (lượt chạy 3/12/2026, Dataset v1.1, **tập test**, trừ khi ghi khác). Mỗi mục ghi rõ nên chèn vào đâu và ai phải thuộc.

| # | Mục bổ sung | Chèn vào | Ai thuộc |
|---|---|---|---|
| B1 | Độ nhạy với dữ liệu thiếu | Mục 4.4, sau bước 3 | Chiến (chính), Hà |
| B2 | F1 và ma trận nhầm lẫn trên test | Mục 6.1 | Khoẻ (chính), Hà |
| B3 | Drift dữ liệu và drift mô hình, tách riêng | Mục 4.4, bước 1 | Chiến |
| B4 | So với các giải pháp hiện có | Mục mới 6.5 | Chiến (slide 24–26), Chưởng |
| B5 | Năm sản phẩm bàn giao | Mục mới 2.x | Chưởng |
| B6 | Ví dụ thẻ tin cậy | Mục 4.4, bước 4 | Chiến, Hà |
| B7 | Số liệu cần nói đúng (dev và test) | Mục 4.3 và 7.1 | Hà, Chiến |
| B8 | Phân bổ phút thuyết trình | Mục 7.2, buổi 3 | Cả nhóm |

---

## B1. Độ nhạy với dữ liệu thiếu (đề ghi rõ "độ nhạy với dữ liệu thiếu")

**Khác với C2–C6.** C2, C3, C5, C6 là phân tích độ nhạy của *thiết kế bài toán* (chọn cohort, bỏ đặc trưng, bỏ phép đo). Còn bài kiểm tra dữ liệu thiếu hỏi: *khi một bệnh nhân mới đến mà thiếu xét nghiệm thì mô hình còn đúng không?*

**Cách làm** (`trustworthy_ai/robustness.py`): trên tập test, che 0%, 25%, 50%, 100% một nhóm thông tin. Khi che một xét nghiệm thì bật luôn cờ `_missing`, giống như bệnh nhân thật sự không được làm xét nghiệm đó. Sau đó đo lại PR-AUC và O/E. Có 5 kịch bản:

| Kịch bản | Ý nghĩa |
|---|---|
| `xet_nghiem_co_ban` | Che xét nghiệm cơ bản (BUN, creatinine, natri…) |
| `xet_nghiem_dac_hieu` | Che xét nghiệm đặc hiệu tim (troponin, NT-proBNP, lactate…) |
| `sinh_hieu_icu` | Che sinh hiệu ICU |
| `omr_ngoai_tru` | Che chỉ số ngoại trú (cân nặng, huyết áp OMR) |
| `tat_ca_ngau_nhien` | Che ngẫu nhiên mọi đặc trưng (kịch bản xấu nhất) |

**Kết quả: PR-AUC giảm bao nhiêu khi che 100%, kèm O/E lúc đó**

| Kịch bản | P1 tử vong trong viện | P2 tái nhập 30 ngày | P3 tử vong 90 ngày |
|---|---|---|---|
| Xét nghiệm cơ bản | 0,344 → 0,304 (−11,5%), O/E 1,20 | 0,415 → 0,400 (−3,5%), O/E 1,22 | 0,353 → 0,268 (**−24,1%**), O/E 1,51 |
| Xét nghiệm đặc hiệu | 0,344 → 0,305 (−11,4%), O/E 1,32 | −0,5%, O/E 1,07 | 0,353 → 0,329 (−6,7%), O/E 1,23 |
| Sinh hiệu ICU | 0,344 → 0,317 (−7,8%), O/E 1,30 | −0,1% | −0,9% |
| OMR ngoại trú | 0,0% | −0,2% | −1,8% |
| Ngẫu nhiên tất cả | 0,344 → 0,180 (**−47,6%**), O/E 1,91 | 0,415 → 0,393 (−5,3%), O/E 1,27 | 0,353 → 0,218 (−38,1%), O/E 1,81 |

Ở mức che 50% (thực tế hơn mức 100%), xét nghiệm cơ bản của P1 chỉ giảm từ 0,344 xuống 0,318, tức khoảng 8%.

**Cách đọc khi bảo vệ:**
- **Thiếu một nhóm xét nghiệm thì mô hình giảm từ từ, không sụp.** P1 mất khoảng 11% PR-AUC khi mất hẳn một nhóm xét nghiệm. Chỉ khi thiếu tràn lan mọi thứ, PR-AUC mới giảm gần một nửa.
- **Thứ hỏng trước là hiệu chuẩn, không phải xếp hạng.** O/E lên 1,2–1,9 nghĩa là tỷ lệ thật cao hơn dự đoán: thiếu xét nghiệm thì mô hình *đánh giá thấp* nguy cơ. Đây là lý do L8 có hai cờ `MISSING_KEY_LAB` và `HIGH_MISSINGNESS`. Ca thiếu dữ liệu không được tin con số mà phải chuyển cho người xem.
- **P3 nhạy với xét nghiệm cơ bản nhất (−24%)**, vì tiên lượng 90 ngày dựa nhiều vào chức năng thận và điện giải lúc ra viện.
- **P2 gần như không đổi**, vì P2 dựa chủ yếu vào tiền sử nhập viện chứ không vào xét nghiệm. Điều này khớp với kết quả C3: bỏ tiền sử thì P2 giảm mạnh.

**Câu hỏi hay gặp:** *"Thiếu 30% xét nghiệm thì sao?"* Ở mức che 25–50%, P1 giảm khoảng 3–8% PR-AUC. Thứ cần lo là xác suất bị kéo thấp, nên hệ thống gắn cờ review thay vì im lặng trả số.

---

## B2. F1 và ma trận nhầm lẫn trên test (chỉ số đề bắt buộc)

Ngưỡng HIGH là ngưỡng tối đa F1, chọn trên dữ liệu phát triển (không chọn trên test).

| Bài | Mô hình | F1 [CI 95%] | Ngưỡng | Độ nhạy | PPV | TP / FP / FN / TN |
|---|---|---|---|---|---|---|
| P1 | XGBoost | **0,380** [0,348; 0,414] | 0,163 | 46,0% | 32,4% | 248 / 518 / 291 / 9.951 |
| P2 | LightGBM | **0,457** [0,438; 0,476] | 0,225 | 64,3% | 35,5% | 1.733 / 3.152 / 964 / 5.105 |
| P3 | XGBoost | **0,385** [0,359; 0,411] | 0,192 | 48,7% | 31,8% | 561 / 1.205 / 591 / 9.045 |

So sánh với các mô hình khác trên test: F1 của LightGBM và LR ở P1 là 0,369 và 0,349; ở P3 là 0,379 và 0,355; ở P2 là 0,455 (XGBoost) và 0,453 (LR).

**Tỷ lệ kết cục thật theo mức nguy cơ (test):**

| Bài | LOW | MEDIUM | HIGH |
|---|---|---|---|
| P1 | 1,3% | 7,6% | 32,4% |
| P2 | 13,6% | 20,2% | 35,5% |
| P3 | 3,3% | 12,6% | 31,8% |

**Cách đọc khi bảo vệ:**
- F1 khoảng 0,38 nghe thấp, nhưng tỷ lệ dương của P1 chỉ 4,9%. Ở ngưỡng HIGH, cứ 3 ca bị báo động thì 1 ca tử vong thật (PPV 32%), trong khi ở nhóm LOW chỉ 1,3%.
- **F1 phụ thuộc ngưỡng, nên nhóm không chọn mô hình theo F1** mà theo PR-AUC (không phụ thuộc ngưỡng) và Brier. F1 dùng để đặt ngưỡng HIGH.
- P2 có F1 cao nhất nhưng là bài khó nhất (ROC-AUC 0,68). F1 cao vì tỷ lệ nền cao (24,5%), và ngưỡng 0,225 làm cảnh báo 45% lượt. Xem B7.

---

## B3. Drift dữ liệu và drift mô hình: hai thứ khác nhau

Đề yêu cầu "phát hiện sự thay đổi dữ liệu **và** sự thay đổi mô hình". Cần nói rõ hai khái niệm này khác nhau:

| | Drift dữ liệu | Drift mô hình |
|---|---|---|
| Câu hỏi | Bệnh nhân mới có **khác** bệnh nhân cũ không? | Mô hình cũ còn **đúng** trên bệnh nhân mới không? |
| Cần nhãn? | Không, phát hiện được ngay khi ca đến | Có, phải chờ biết kết cục |
| Công cụ | PSI từng đặc trưng (ngưỡng từ bootstrap null), bộ phân loại miền, drift mã ICD | PR-AUC, ROC-AUC, O/E, ECE theo giai đoạn; drift giải thích (SHAP) |
| Trong API | `POST /drift/{task}`: gửi một lô ca mới, không cần nhãn | Báo cáo offline `/reports/{task}/drift` |

**Thí nghiệm:** huấn luyện trên 2008–2013 rồi đánh giá trên từng giai đoạn sau.

**Drift dữ liệu (P1):**

| Giai đoạn | Đặc trưng vượt ngưỡng null | AUC bộ phân loại miền | Trạng thái |
|---|---|---|---|
| 2011–2013 | 47,4% | 0,732 | Ổn định |
| 2014–2016 | 73,7% | 0,863 | Ổn định |
| 2017–2019 | 78,9% | 0,956 | Theo dõi |
| 2020–2022 | 79,8% | **0,989** | **Cảnh báo** |

Đặc trưng trôi mạnh nhất là `admission_location_group` (PSI 5,96 ở 2020–2022), `n_prior_hf_adm` và `days_since_last_discharge`. Nguyên nhân là cách bệnh viện tiếp nhận bệnh nhân thay đổi, cộng thêm COVID-19. Mã ICD-9 → ICD-10 (2015) làm tỷ lệ cờ bệnh nền nhảy tới +0,43 (đột quỵ), +0,38 (rung nhĩ).

**Drift mô hình:**

| Giai đoạn | P1 PR-AUC / O/E | P2 PR-AUC / O/E | P3 PR-AUC / O/E |
|---|---|---|---|
| 2014–2016 | 0,280 / 1,04 | 0,373 / 0,87 | 0,318 / 0,95 |
| 2017–2019 | 0,361 / 1,15 | 0,358 / 0,88 | 0,313 / 0,92 |
| 2020–2022 | 0,348 / **1,26** | 0,265 / **0,76** | 0,387 / 1,07 |

**Drift giải thích:** thứ hạng SHAP so với 2008–2010 giảm dần, P1 từ ρ = 0,81 xuống 0,61. Mô hình dựa vào các yếu tố khác dần theo thời gian.

**Thông điệp:** dữ liệu trôi rất mạnh (AUC miền 0,99), nhưng **khả năng xếp hạng của P1 vẫn giữ** (ROC-AUC 0,83 ở mọi giai đoạn). Thứ hỏng là **mức xác suất**: P1 đánh giá thấp (O/E 1,26), P2 đánh giá cao (O/E 0,76). Vì vậy chỉ nhìn AUC thì không thấy drift mô hình.

**Ba chiến lược bảo trì (P1, 2020–2022, chỉ dùng nhãn của các giai đoạn trước):** giữ nguyên thì O/E 1,26; hiệu chỉnh lại intercept thì O/E 1,16 (rẻ, không cần huấn luyện lại); huấn luyện lại thì PR-AUC 0,374, O/E 1,20. Nếu cập nhật intercept bằng nhãn của chính giai đoạn mới (một nửa bệnh nhân) thì O/E về 1,00. Nghĩa là chỉ cần một ít nhãn mới là sửa được mức nguy cơ.

---

## B4. So với các giải pháp hiện có

Thầy rất hay hỏi câu *"làm vậy thì khác gì người khác?"*. Nội dung này lấy từ slide 7, 8, 25, 26.

**Ba hướng hiện có và điểm yếu của từng hướng:**

| Hướng | Ví dụ | Điểm yếu |
|---|---|---|
| Thang điểm lâm sàng | GWTG-HF (c ≈ 0,75), HOSPITAL (c ≈ 0,71), LACE (c ≈ 0,68) | Ít biến, phân biệt kém; không giải thích từng ca; không cập nhật theo thời gian |
| Học máy trên EHR | Cây tăng cường, mạng sâu trên MIMIC/eICU | Chủ yếu báo AUC, ít báo hiệu chuẩn, nhóm con, drift; hay chia tập theo lượt (rò rỉ bệnh nhân); pipeline một máy. Tổng quan của Christodoulou (2019): thường không hơn LR khi đánh giá chặt |
| Sản phẩm thương mại | Epic Deterioration Index, Epic Sepsis Model | Mã đóng, không công bố cách kiểm chứng; kiểm định ngoài của Sepsis Model chỉ đạt AUC 0,63 (Wong 2021) |

Hướng dẫn TRIPOD+AI (2024) yêu cầu báo cáo hiệu chuẩn, nhóm con và giới hạn. Nhiều công trình vẫn chưa làm.

**Hai khoảng trống HeartGuard lấp:**
1. **Phương pháp:** chưa ai cho thấy từng lỗi ẩn xảy ra thật tới mức nào và lớp kiểm tra nào bắt được. HeartGuard có 8 lớp, 5 lỗi thật, mỗi lỗi có bằng chứng.
2. **Triển khai:** thường kiểm chứng một lần trong bài báo rồi thôi. HeartGuard chạy kiểm chứng tự động mỗi lượt (cổng A–D), có pipeline phân tán, và giám sát drift qua API.

**Bảng so sánh theo tiêu chí:**

| Tiêu chí | Thang điểm | ML trên EHR | Thương mại | HeartGuard |
|---|---|---|---|---|
| Xác suất hiệu chuẩn, có báo cáo | Khi xây dựng | Ít báo | Không công bố | **Có** (O/E 1,00–1,02) |
| Giải thích từng ca có kiểm chứng | Bảng điểm | SHAP, ít kiểm chứng | Một phần | **Có** (ổn định 0,97, deletion 6,1×) |
| Nhóm con kèm CI | Hiếm | Hiếm | Không công bố | **Có** (13 trục) |
| Drift và chiến lược bảo trì | Không | Hiếm | Có, đóng | **Có** (3 chiến lược) |
| Chuyển ca không chắc cho người | Không | Hiếm | Cảnh báo | **Có** (7 lý do, nhật ký) |
| Pipeline phân tán, cổng chất lượng | Không cần | Thường một máy | Có, đóng | **Có** |
| Mã mở, tái lập | Có | Tuỳ | Không | **Có** (seed, sha256) |
| Kiểm định ngoài, cấp phép | Có | Tuỳ | Có | **Chưa** |

**Câu chốt:** HeartGuard không thắng bằng một con số AUC, mà ở chỗ tiêu chí tin cậy nào cũng có bằng chứng đo được. Điểm kém duy nhất là chưa có kiểm định ngoài, và nhóm nói thẳng điều đó.

---

## B5. Năm sản phẩm bàn giao

| Sản phẩm (theo đề) | File | Quy mô | Ai trả lời khi bị hỏi |
|---|---|---|---|
| Đặc tả giải pháp | `docs/solution_specification.md` (+ `docs/model_selection_decision.md`) | 8 mục: vấn đề, yêu cầu, kiến trúc, luồng dữ liệu, thuật toán, giao diện, triển khai, kế hoạch đánh giá | Chưởng |
| Nguyên mẫu | Kho mã: `data_spark/`, `ml/`, `trustworthy_ai/`, `backend/`, `frontend/`, `deploy/` | Pipeline Spark, 3 mô hình, lớp tin cậy, API, web hai cổng, Docker | Chiến (hệ thống), Khoẻ (mô hình) |
| `README.md` | Gốc kho mã | Mục 4–8: build, deployment, configuration, operation, usage | Chiến, Chưởng |
| Báo cáo LaTeX | `report/main.tex` + `sections/` | **IEEE hai cột** (`IEEEtran`), tiếng Việt, XeLaTeX, 23 trang; bảng và hình sinh tự động từ `results/` | Chưởng |
| Slide PPTX | `report/HeartGuard_AI_Nhom11.pptx` | 28 slide, khoảng 30 phút | Cả nhóm theo B8 |

Đề còn ghi "được đánh giá bằng ROC-AUC, PR-AUC, F1, hiệu chỉnh và sự thay đổi". Năm thứ này tương ứng B2 (F1), mục 6.1 (ROC/PR-AUC, O/E), B3 (drift).

---

## B6. Ví dụ "thẻ tin cậy": thứ bác sĩ thấy trên màn hình

`POST /api/v1/predict/{task}` trả về một **thẻ tin cậy** chứ không chỉ một xác suất. Cấu trúc (minh hoạ theo `contracts/api_contract.md`, số là ví dụ):

```json
{
  "task": "p1",
  "model_version": "p1-xgb-…",
  "calibrated_probability": 0.187,
  "risk_level": "HIGH",
  "uncertainty_std": 0.031,
  "review": {"flag": true, "reasons": ["HIGH_RISK", "MISSING_KEY_LAB:ntprobnp"], "review_id": 42},
  "input_quality": {"missing_fields": ["ntprobnp_first"], "warnings": ["Thiếu NT-proBNP: kết quả kém tin cậy hơn"]},
  "explanation": {"method": "TreeSHAP", "top_features": [
      {"feature": "bun_max", "value": 68, "shap": 0.041},
      {"feature": "age", "value": 78, "shap": 0.022}]},
  "disclaimer": "Research prototype – not for clinical use"
}
```

**Mỗi dòng của thẻ đến từ một lớp kiểm chứng:**

| Trường | Ý nghĩa với bác sĩ | Lớp |
|---|---|---|
| `calibrated_probability` | "18,7%" nghĩa là đúng khoảng 18,7% (O/E ≈ 1) | L4 (Hà) |
| `risk_level` | LOW/MEDIUM/HIGH. Ở P1, nhóm HIGH có 32,4% ca tử vong thật, nhóm LOW chỉ 1,3% | L4 (Hà) |
| `uncertainty_std` | Độ lệch giữa 5 mô hình fold. Cao nghĩa là các mô hình bất đồng, không nên tin | L8 (Khoẻ, Hà) |
| `explanation.top_features` | Vì sao mô hình cho nguy cơ cao (SHAP trên thang log-odds) | L5 (Khoẻ) |
| `input_quality` | Thiếu gì, giá trị nào ngoài khoảng (xem B1: thiếu xét nghiệm thì xác suất bị kéo thấp) | L1, L8 |
| `review` | Có gắn cờ không, vì sao, và mã ca trong hàng đợi | L8 (Hà) |

**Việc cần làm trước buổi bảo vệ (Chiến):** chụp màn hình trang Dự đoán của **một ca HIGH có cờ review** và **một ca LOW không cờ**, dán vào đây và vào slide 24. Đây cũng là phương án dự phòng nếu demo web lỗi (mục 7.2, buổi 5). Lưu ý: Bảng 6.15 của báo cáo chi tiết còn ghi "Ứng dụng web chạy trên EC2 với gói thật: **Chờ chạy**".

---

## B7. Số liệu cần nói đúng: dev hay test

Tài liệu phân vai hiện dùng số **trên dev (dự đoán ngoài fold)** cho hàng đợi review. Nếu thầy hỏi "trên test thì sao?", phải trả lời được bằng số test:

| Bài | % lượt vào hàng đợi (dev → test) | % ca dương bắt được (dev → test) | Tỷ lệ dương trong / ngoài hàng đợi (test) |
|---|---|---|---|
| P1 | 21,7% → **21,9%** | 79,3% → **64,4%** | 14,4% / 2,2% |
| P2 | 72,1% → **71,6%** | 85,1% → **84,9%** | 29,2% / 13,1% |
| P3 | 32,0% → **30,9%** | 75,2% → **64,8%** | 21,2% / 5,2% |

**Vì sao test thấp hơn dev ở P1 và P3:** ngưỡng "độ tin cậy thấp" lấy theo phân vị trên dữ liệu phát triển. Mỗi dòng ở đó đã được 4/5 mô hình fold nhìn thấy, nên độ bất đồng giữa các fold bị đánh giá thấp. Số trên test phản ánh đúng hơn. Báo cáo P1 có ghi điều này.

**Một điểm phải nói trung thực về cờ LOW_CONFIDENCE.** Nhóm bị gắn cờ có Brier cao hơn hẳn (P1: 0,095 so với 0,023). Nhưng sau khi chuẩn hoá theo tỷ lệ dương, tỷ số Brier chỉ là 0,85 (P2 0,99, P3 0,93), tức nhỏ hơn 1. Nghĩa là cờ này chủ yếu **bắt ca có nguy cơ nền cao** (tỷ lệ dương 13,8% so với 2,5%), chứ chưa chứng minh được mô hình *kém hơn tương đối* ở các ca đó. Cách nói khi bảo vệ: *"Hàng đợi tập trung đúng nơi có nhiều ca tử vong (14,4% so với 2,2%), nên đáng để người xem lại. Còn việc cờ độ tin cậy thấp có bắt đúng ca mô hình yếu hay không thì chưa chứng minh được; đây là hướng cải thiện."*

**Số hàng đợi P1 21,7% / 79,3%** trong mục 1 và mục 4.3 của tài liệu phân vai nên ghi thêm chữ "(dev)" để khỏi bị bắt lỗi.

---

## B8. Phân bổ phút thuyết trình (khớp với báo cáo chi tiết, Bảng 1.5)

| Người | Phút | Nội dung | Slide |
|---|---|---|---|
| Chưởng | 9 | Mở đầu, vấn đề, ba bài toán, pipeline, khoảng trống, tám lớp, L1, L2, tổng hợp lỗi, kết luận | 1–4, 6–12, 22, 27–28 |
| Hùng | 4 | Quy mô dữ liệu, phễu, benchmark scaling, so với pandas | 5, 23 |
| Khoẻ | 6 | Chín cấu hình, kết quả test (**kèm F1, B2**), L3 kiểm định, L5 SHAP | 13, 14, 16, 18 |
| Hà | 5 | So với thang điểm lâm sàng, L4 hiệu chuẩn, L8 review (**dùng số test, B7**) | 15, 17, 21 |
| Chiến | 6 | L6 nhóm con, L7 drift (**tách dữ liệu và mô hình, B3**), ứng dụng hai cổng (**thẻ tin cậy, B6**), so với thế giới (**B4**), hơn và kém | 19, 20, 24–26 |

Chưa có slide riêng cho **dữ liệu thiếu (B1)**. Chiến nên nói kèm ở slide 19 hoặc 21 (khoảng 30 giây), hoặc thêm một slide phụ ở cuối để dùng khi bị hỏi.

---

## Câu hỏi ôn tập bổ sung (thêm vào mục 7.1)

9. **Mô hình chịu được dữ liệu thiếu không?** Thiếu một nhóm xét nghiệm thì P1 mất khoảng 11% PR-AUC. Thứ hỏng trước là hiệu chuẩn (O/E 1,2–1,3, đánh giá thấp nguy cơ), nên hệ thống gắn cờ review cho ca thiếu dữ liệu.
10. **F1 bao nhiêu?** Trên test, P1 0,380, P2 0,457, P3 0,385, tại ngưỡng tối đa F1 chọn trên dev. Nhóm không chọn mô hình theo F1 vì F1 phụ thuộc ngưỡng.
11. **Drift dữ liệu khác drift mô hình thế nào?** Drift dữ liệu là đầu vào khác đi, không cần nhãn (AUC miền 0,99). Drift mô hình là độ đúng thay đổi, cần nhãn (O/E P1 1,26). Dữ liệu trôi mạnh nhưng ROC-AUC vẫn giữ; thứ hỏng là mức xác suất.
12. **Khác gì các hệ thống có sẵn?** Mỗi tiêu chí tin cậy đều có bằng chứng đo được và chạy tự động. Điểm còn thiếu là kiểm định ngoài.
