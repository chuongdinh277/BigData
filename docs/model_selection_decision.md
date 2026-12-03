# Quyết định chọn mô hình trước khi mở tập test

Ngày chốt: 2026-12-03 (trước lượt D). Tập test của cả ba bài **chưa mở** tại thời điểm ghi tệp này.

Căn cứ: `results/trust/p{1,2,3}/report.md` của lượt B chạy trên dữ liệu thật MIMIC-IV v3.1, Gold v1_1,
CV 5 fold theo bệnh nhân trên train+validation, dự đoán out-of-fold. Cổng `check_results --stage A` và `--stage B` đều ĐẠT.

| Bài | Split sha256 (đã khoá) |
|---|---|
| P1 | `584278c737fcbc884e88bb57ed1dc6f5f64fd0c211e645af16cd1e4532390ab5` |
| P2 | `77d81c8fb6c20f999cb5fe26154481e642a2f41608094557847ff7fbc383211c` |
| P3 | `4acc53d11e41d25bd7b35ba6b41fac10e70f41d7f3c16b8e42db4da5455f172d` |

## Luật chọn (đặt trước, không đổi sau khi xem số)

1. Chỉ số chính: PR-AUC trung bình CV (dữ liệu mất cân bằng, ca dương 4,9% / 24,5% / 10,0%).
2. Mô hình boosting chỉ được chọn nếu hơn Logistic Regression **có ý nghĩa thống kê**: khoảng tin cậy 95% của
   ΔPR-AUC (bootstrap ghép cặp theo bệnh nhân) không chứa 0. Nếu không, giữ Logistic Regression vì đơn giản hơn.
3. Giữa hai mô hình boosting: lấy PR-AUC CV cao hơn; nếu khoảng tin cậy của chênh lệch chứa 0 (ngang nhau) thì
   ưu tiên Brier thấp hơn, rồi thời gian huấn luyện ngắn hơn.
4. Không dùng tập test cho bất kỳ bước nào ở trên.

## Quyết định

| Bài | Mô hình chốt | So với Logistic Regression (ΔPR-AUC, CI95) | So với boosting còn lại | Hiệu chỉnh |
|---|---|---|---|---|
| P1 tử vong trong viện (+24h) | **XGBoost** | +0,014 [+0,005; +0,022] → có ý nghĩa | hơn LightGBM +0,008 [+0,004; +0,012], Brier tốt hơn | không cần (O/E 1,02, slope 1,02) |
| P2 tái nhập viện 30 ngày | **LightGBM** | +0,007 [+0,003; +0,011] → có ý nghĩa | ngang XGBoost (−0,000 [−0,002; +0,001]); Brier bằng nhau; nhanh hơn (13 s so với 25 s) | không cần (O/E 1,00) |
| P3 tử vong 90 ngày sau xuất viện | **XGBoost** | +0,020 [+0,011; +0,028] → có ý nghĩa | hơn LightGBM +0,007 [+0,004; +0,010], Brier tốt hơn | Platt (slope 1,04 → 1,00) |

Chốt cứng khi chạy lượt D để lần chạy lại CV không đổi lựa chọn do dao động số nhỏ (đặc biệt P2, nơi hai mô hình boosting ngang nhau):

```bash
MODEL_P1=XGBoost MODEL_P2=LightGBM MODEL_P3=XGBoost bash tools/run_batch.sh D
```

## Kiểm tra chéo trước khi chốt

- **Nhất quán giữa hai cách đánh giá:** trên tập validation đơn của GĐ4 (`results/models/comparison.md`), thứ tự P1 cũng là
  XGBoost (PR-AUC 0,322) > LightGBM (0,320) > Logistic Regression (0,302).
- **Tái lập:** kết quả trên trùng với lần chạy trên tài khoản AWS cũ (P1 ROC-AUC 0,842, O/E 1,02), dù chạy lại từ dữ liệu thô
  trên tài khoản và vùng AWS khác.
- **Giải thích được:** cả ba mô hình chốt dùng TreeSHAP chính xác (sai số cộng tính ≤ 8·10⁻⁶); thứ hạng SHAP ổn định giữa
  các fold (Spearman 0,974 / 0,941 / 0,976). Lợi thế dễ giải thích của Logistic Regression vì vậy không đủ để đảo luật 2.
- **Lợi ích lâm sàng:** đường cong quyết định cho thấy mô hình có lợi ích ròng dương trên 100% / 94,6% / 100% khoảng ngưỡng khảo sát.

## Hạn chế ghi nhận trước (không đổi lựa chọn mô hình, nhưng phải nêu khi báo cáo số test)

- **P2:** ưu thế so với Logistic Regression có ý nghĩa thống kê nhưng rất nhỏ về thực hành (ΔPR-AUC 0,007, ΔROC-AUC 0,006).
  Bài toán tái nhập viện vốn khó (ROC-AUC 0,68, tương đương các nghiên cứu cùng chủ đề). Ở ngưỡng HIGH, 45% ca bị gắn
  nhãn nguy cơ cao, nên ngưỡng vận hành cần chọn theo năng lực theo dõi thực tế của khoa.
- **Drift theo thời gian (P1):** giai đoạn 2020–2022 có O/E 1,14 (mô hình đánh giá thấp nguy cơ). Khi triển khai, cập nhật
  lại intercept theo lô mới (đã đánh giá: đưa O/E về 1,00) thay vì huấn luyện lại.
- **Nhóm con (P1):** ROC-AUC thấp hơn ở nhóm ≥80 tuổi (0,810) và nhập viện có kế hoạch (0,763); nhóm chủng tộc UNKNOWN có
  O/E 1,41. Cần báo cáo lại các chỉ số này trên tập test.
- **Thiếu dữ liệu:** che toàn bộ xét nghiệm đặc hiệu làm PR-AUC P1 giảm 14%, O/E tăng lên 1,34; ca thiếu nhiều dữ liệu được
  đưa vào hàng đợi review.
- **Chiều tác động ngược y văn** ở vài đặc trưng giá trị đầu tiên (creatinine_first, bicarbonate_first, wbc_first...), nhiều
  khả năng do tương quan với bản ghi min/max cùng xét nghiệm; cần giải thích trong báo cáo, không dùng SHAP như quan hệ nhân quả.
