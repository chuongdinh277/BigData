# Báo cáo độ tin cậy và chọn mô hình — P1 — tử vong trong viện (mốc +24h) (dữ liệu _c6_no_null_storetime)

Run `20261203T055151Z` · commit `unknown` · split sha256 `584278c737fc…` · **dữ liệu thật** · mô hình `p1-xgboost-20261203-unknown`

> Chỉ số liệu tổng hợp; ô có số ca < 10 được che. Mọi phân tích trước mục 8 chỉ dùng train+validation (dự đoán out-of-fold), tập test chỉ mở ở mục 8.

Tập phát triển (train+validation): 62,760 lượt nhập viện, 25,743 bệnh nhân, 3,049 ca tử vong; 114 đặc trưng.

## 1. Chọn mô hình bằng CV 5 fold theo bệnh nhân

Ở GĐ4, Optuna chọn tham số và báo điểm trên cùng tập validation nên điểm bị lạc quan. Ở đây mỗi ứng viên giữ nguyên tham số tốt nhất của GĐ4, rồi được đánh giá lại bằng CV theo bệnh nhân.

| Mô hình | PR-AUC | ROC-AUC | Brier | Mô hình chọn hơn (PR-AUC, theo fold) | Giây |
|---|---|---|---|---|---|
| **XGBoost** | 0.309 ± 0.015 | 0.842 ± 0.001 | 0.0393 | – | 18 |
| LightGBM | 0.304 ± 0.013 | 0.841 ± 0.001 | 0.0394 | +0.005 ± 0.004 | 11 |
| LogisticRegression | 0.294 ± 0.011 | 0.830 ± 0.005 | 0.0398 | +0.014 ± 0.009 | 61 |

**Chọn: XGBoost** (PR-AUC trung bình cao nhất). Nếu chênh lệch nhỏ hơn độ lệch chuẩn giữa các fold, thì nói đúng là các mô hình **ngang nhau**.

![CV](figures/cv_pr_auc.png)

**So sánh có ý nghĩa thống kê** (bootstrap ghép cặp theo bệnh nhân trên dự đoán ngoài fold, XGBoost trừ mô hình khác):

| So với | ΔPR-AUC [CI95] | ΔROC-AUC [CI95] | ΔBrier [CI95] | Khác có ý nghĩa? |
|---|---|---|---|---|
| LightGBM | +0.005 [+0.001, +0.009] | +0.002 [+0.001, +0.003] | -0.0002 [-0.0003, -0.0001] | có |
| LogisticRegression | +0.014 [+0.005, +0.022] | +0.013 [+0.009, +0.017] | -0.0005 [-0.0008, -0.0003] | có |

**Khuyến nghị theo luật đặt trước:** XGBoost hơn Logistic Regression có ý nghĩa (ΔPR-AUC +0.014, CI95 [+0.005, +0.022]) → giữ XGBoost.

### 1b. So với mốc sàn và thang điểm lâm sàng

| Mốc | n | Phủ | ROC-AUC | PR-AUC | PR lift | Mô hình trên cùng tập con |
|---|---|---|---|---|---|---|
| Dummy (tỷ lệ nền) | 62,760 | 100.0% | 0.500 | 0.049 | 1.0 |  |
| GWTG-HF (đầy đủ, chỉ ca có sinh hiệu) | 11,579 | 18.4% | 0.656 | 0.189 | 1.6 | XGBoost: ROC 0.777 · PR 0.368 |
| GWTG-HF (rút gọn, không sinh hiệu) | 57,934 | 92.3% | 0.629 | 0.071 | 1.6 | XGBoost: ROC 0.836 · PR 0.277 |

Thang điểm lâm sàng là bản xấp xỉ dựng từ cột có trong Gold (xem `ml/baselines.py`), so sánh trên đúng tập con mà thang điểm tính được.

## 2. Hiệu chỉnh xác suất và ngưỡng

| Phương pháp | Brier | ECE | Slope | O/E | PR-AUC |
|---|---|---|---|---|---|
| none ✅ | 0.03926 | 0.0028 | 1.02 | 1.02 | 0.307 |
| platt | 0.03927 | 0.0023 | 1.00 | 1.00 | 0.307 |
| isotonic | 0.03931 | 0.0014 | 0.98 | 1.00 | 0.298 |

Các phương pháp được so sánh bằng CV trên dự đoán out-of-fold, rồi chọn theo Brier. Slope gần 1 và O/E gần 1 nghĩa là xác suất sát thực tế.

| Mức | Ngưỡng xác suất (đã hiệu chỉnh) | Độ nhạy | PPV | % ca bị xếp ≥ mức |
|---|---|---|---|---|
| MEDIUM | 0.036 | 80.0% | 12.6% | 30.8% |
| HIGH (tối đa F1) | 0.163 | 40.5% | 31.3% | 6.3% |

Tỷ lệ tử vong thực tế theo mức nguy cơ (out-of-fold): LOW 1.4%, MEDIUM 7.8%, HIGH 31.3%

![Reliability](figures/reliability.png)

### 2b. Lợi ích lâm sàng (Decision Curve Analysis) và bảng điểm cắt

Mô hình có lợi ích ròng cao hơn cả "theo dõi tất cả" và "không theo dõi ai" trong khoảng ngưỡng **0.01–0.40** (100.0% khoảng khảo sát).

| Ngưỡng | % cảnh báo | Độ nhạy | PPV | Số ca cần xem / 1 ca đúng |
|---|---|---|---|---|
| 0.05 | 23.0% | 72.3% | 15.3% | 6.5 |
| 0.10 | 11.6% | 54.8% | 23.0% | 4.3 |
| 0.15 | 7.1% | 42.8% | 29.3% | 3.4 |
| 0.20 | 4.8% | 33.7% | 34.0% | 2.9 |
| 0.30 | 2.4% | 22.0% | 44.5% | 2.2 |
| 0.40 | 1.3% | 14.8% | 54.0% | 1.9 |
| 0.50 | 0.7% | 9.9% | 66.3% | 1.5 |

![DCA](figures/decision_curve.png)

## 3. Giải thích mô hình (SHAP)

Phương pháp: **TreeSHAP** (TreeSHAP chính xác do XGBoost/LightGBM tính), tính trên mẫu 5,000 ca. Kiểm tra cộng tính: sai số lớn nhất |base + ΣSHAP − logit(p)| = 1.02e-05.

Độ ổn định giữa mô hình cuối và 5 mô hình fold: Spearman thứ hạng trung bình 0.974 (thấp nhất 0.967), Jaccard top-20 0.759.

| # | Đặc trưng | mean |SHAP| | Hướng |
|---|---|---|---|
| 1 | age | 0.2927 | giá trị cao → nguy cơ cao |
| 2 | n_lab_tests_24h | 0.2732 | giá trị cao → nguy cơ cao |
| 3 | vitals_missing | 0.1699 | giá trị cao → nguy cơ thấp |
| 4 | in_icu_24h | 0.1391 | giá trị cao → nguy cơ cao |
| 5 | wbc_min | 0.1328 | giá trị cao → nguy cơ cao |
| 6 | rdw_min | 0.1053 | giá trị cao → nguy cơ cao |
| 7 | albumin_first | 0.0920 | giá trị cao → nguy cơ thấp |
| 8 | omr_weight_last | 0.0778 | giá trị cao → nguy cơ thấp |
| 9 | admission_location_group | 0.0761 |  |
| 10 | bun_min | 0.0677 | giá trị cao → nguy cơ cao |
| 11 | omr_sbp_last | 0.0654 | giá trị cao → nguy cơ thấp |
| 12 | admission_type_group | 0.0635 |  |
| 13 | wbc_max | 0.0633 | giá trị cao → nguy cơ cao |
| 14 | rdw_max | 0.0610 | giá trị cao → nguy cơ cao |
| 15 | glucose_min | 0.0545 | giá trị cao → nguy cơ cao |

![SHAP](figures/shap_top20.png) ![Nhóm](figures/shap_families.png)

**Hợp lý lâm sàng:** 35/41 đặc trưng có chiều tác động đúng y văn; ngược chiều: creatinine_first, bun_first, bicarbonate_first, anion_gap_first (cần giải thích).

| Đặc trưng | Kỳ vọng | Spearman giá trị~SHAP | Kết luận | Lý do lâm sàng |
|---|---|---|---|---|
| creatinine_first | ↑ nguy cơ | -0.91 | NGƯỢC CHIỀU | Suy giảm chức năng thận |
| anion_gap_first | ↑ nguy cơ | -0.41 | NGƯỢC CHIỀU | Toan chuyển hóa |
| bun_first | ↑ nguy cơ | -0.69 | NGƯỢC CHIỀU | Hội chứng tim–thận |
| bicarbonate_first | ↓ nguy cơ | 0.91 | NGƯỢC CHIỀU | Toan chuyển hóa |
| wbc_first | ↑ nguy cơ | -0.06 | không đơn điệu | Viêm, nhiễm trùng |
| sodium_max | ↓ nguy cơ | -0.17 | không đơn điệu | Hạ natri máu là yếu tố tiên lượng xấu |
| wbc_max | ↑ nguy cơ | 0.83 | đúng chiều | Viêm, nhiễm trùng |
| rdw_first | ↑ nguy cơ | 0.95 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| rdw_min | ↑ nguy cơ | 0.96 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| rdw_max | ↑ nguy cơ | 0.97 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| troponin_t_first | ↑ nguy cơ | 0.68 | đúng chiều | Tổn thương cơ tim |
| troponin_t_min | ↑ nguy cơ | 0.77 | đúng chiều | Tổn thương cơ tim |
| age | ↑ nguy cơ | 0.98 | đúng chiều | Tuổi cao |
| lactate_first | ↑ nguy cơ | 0.66 | đúng chiều | Giảm tưới máu mô |
| lactate_min | ↑ nguy cơ | 0.88 | đúng chiều | Giảm tưới máu mô |
| lactate_max | ↑ nguy cơ | 0.84 | đúng chiều | Giảm tưới máu mô |
| albumin_first | ↓ nguy cơ | -0.96 | đúng chiều | Suy dinh dưỡng, viêm |
| albumin_min | ↓ nguy cơ | -0.87 | đúng chiều | Suy dinh dưỡng, viêm |
| albumin_max | ↓ nguy cơ | -0.97 | đúng chiều | Suy dinh dưỡng, viêm |
| hr_mean | ↑ nguy cơ | 0.53 | đúng chiều | Nhịp nhanh |

**Độ trung thực (deletion curve):** che 5 đặc trưng SHAP lớn nhất làm logit đổi 6.1 lần so với che 5 đặc trưng ngẫu nhiên.

![Deletion](figures/deletion_curve.png)

Giải thích từng ca: hàm `HeartGuardModel.predict()` trả về `explanation.top_features` (đặc trưng, giá trị, SHAP, hướng). Màn hình SHAP ở GĐ6 dùng trực tiếp kết quả này.

## 4. Độ bền khi thiếu dữ liệu

| Thông tin bị che | PR-AUC 0% | 25% | 50% | 100% | Giảm tối đa | O/E khi che 100% |
|---|---|---|---|---|---|---|
| omr_ngoai_tru | 0.307 | 0.307 | 0.307 | 0.306 | 0.4% | 0.99 |
| sinh_hieu_icu | 0.307 | 0.299 | 0.289 | 0.283 | 8.1% | 1.32 |
| tat_ca_ngau_nhien | 0.307 | 0.281 | 0.238 | 0.155 | 49.5% | 1.93 |
| xet_nghiem_co_ban | 0.307 | 0.300 | 0.292 | 0.279 | 9.4% | 1.22 |
| xet_nghiem_dac_hieu | 0.307 | 0.296 | 0.290 | 0.263 | 14.6% | 1.34 |

Khi che một xét nghiệm, cờ `_missing` cũng được bật, giống như bệnh nhân thật sự không được làm xét nghiệm đó. Hiệu năng được đánh giá trên dự đoán out-of-fold.

![Robustness](figures/robustness.png)

## 5. Nhất quán giữa các nhóm bệnh nhân

| Thuộc tính | Nhóm | n | Tử vong | Tỷ lệ | ROC-AUC (CI95) | PR lift | O/E | Độ nhạy | Cảnh báo |
|---|---|---|---|---|---|---|---|---|---|
| TỔNG THỂ | Tất cả | 62,760 | 3,049 | 4.9% | 0.842 | 6.3 | 1.02 | 40.5% |  |
| gioi_tinh | Nam | 33,032 | 1,636 | 5.0% | 0.841 (0.830–0.850) | 6.2 | 1.02 | 41.4% |  |
| gioi_tinh | Nữ | 29,728 | 1,413 | 4.8% | 0.844 (0.832–0.853) | 6.5 | 1.02 | 39.6% |  |
| nhom_tuoi | 18-64 | 15,309 | 458 | 3.0% | 0.878 (0.863–0.895) | 9.5 | 0.97 | 36.5% |  |
| nhom_tuoi | 65-79 | 23,880 | 1,159 | 4.9% | 0.845 (0.834–0.856) | 6.5 | 1.02 | 41.5% |  |
| nhom_tuoi | 80+ | 23,571 | 1,432 | 6.1% | 0.811 (0.802–0.823) | 5.2 | 1.04 | 41.1% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| giai_doan | 2008 - 2010 | 29,434 | 1,098 | 3.7% | 0.837 (0.824–0.849) | 7.1 | 0.96 | 34.2% |  |
| giai_doan | 2011 - 2013 | 11,988 | 589 | 4.9% | 0.845 (0.827–0.863) | 6.4 | 1.07 | 39.0% |  |
| giai_doan | 2014 - 2016 | 9,555 | 524 | 5.5% | 0.837 (0.820–0.854) | 5.2 | 1.00 | 41.8% |  |
| giai_doan | 2017 - 2019 | 7,389 | 491 | 6.6% | 0.837 (0.820–0.854) | 5.7 | 1.06 | 48.9% |  |
| giai_doan | 2020 - 2022 | 4,394 | 347 | 7.9% | 0.832 (0.815–0.849) | 4.7 | 1.14 | 49.3% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| chung_toc | ASIAN | 1,304 | 82 | 6.3% | 0.806 (0.751–0.858) | 5.0 | 1.05 | 40.2% |  |
| chung_toc | BLACK | 10,718 | 341 | 3.2% | 0.853 (0.835–0.874) | 8.8 | 0.93 | 35.2% |  |
| chung_toc | HISPANIC | 2,881 | 90 | 3.1% | 0.853 (0.810–0.889) | 8.2 | 0.97 | 35.6% |  |
| chung_toc | OTHER | 2,272 | 102 | 4.5% | 0.831 (0.788–0.872) | 5.7 | 1.01 | 41.2% |  |
| chung_toc | UNKNOWN | 2,434 | 379 | 15.6% | 0.821 (0.798–0.841) | 3.2 | 1.42 | 60.4% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể); mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| chung_toc | WHITE | 43,151 | 2,055 | 4.8% | 0.831 (0.821–0.839) | 6.0 | 0.99 | 38.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem | Medicaid | 7,322 | 215 | 2.9% | 0.862 (0.839–0.882) | 8.9 | 0.86 | 37.7% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| bao_hiem | Medicare | 46,453 | 2,434 | 5.2% | 0.829 (0.821–0.837) | 5.8 | 1.03 | 39.9% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem | No charge | <10 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem | None | 176 | 16 | 9.1% | 0.929 (0.805–0.987) | 7.9 | 1.31 | 87.5% |  |
| bao_hiem | Other | 715 | 65 | 9.1% | 0.941 (0.919–0.960) | 6.3 | 1.28 | 78.5% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| bao_hiem | Private | 8,090 | 319 | 3.9% | 0.871 (0.848–0.889) | 7.6 | 1.04 | 37.3% |  |
| phien_ban_icd | ICD10 | 33,683 | 1,790 | 5.3% | 0.843 (0.834–0.852) | 6.2 | 1.04 | 43.4% |  |
| phien_ban_icd | ICD9 | 29,075 | 1,259 | 4.3% | 0.840 (0.830–0.851) | 6.4 | 0.99 | 36.5% |  |
| phien_ban_icd | MIXED | <10 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| loai_nhap_vien | ELECTIVE | 3,798 | 71 | 1.9% | 0.767 (0.713–0.817) | 8.0 | 0.86 | 11.3% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| loai_nhap_vien | EMERGENCY | 31,442 | 1,704 | 5.4% | 0.833 (0.822–0.843) | 5.7 | 1.04 | 40.6% |  |
| loai_nhap_vien | OBSERVATION | 20,424 | 590 | 2.9% | 0.834 (0.818–0.850) | 6.6 | 0.96 | 24.1% |  |
| loai_nhap_vien | URGENT | 7,096 | 684 | 9.6% | 0.824 (0.807–0.840) | 4.3 | 1.05 | 57.7% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| icu_24h | Có ICU | 14,422 | 1,797 | 12.5% | 0.790 (0.779–0.801) | 3.2 | 1.01 | 60.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| icu_24h | Không ICU | 48,338 | 1,252 | 2.6% | 0.797 (0.784–0.810) | 5.6 | 1.03 | 12.5% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| suy_tim_chinh | Chẩn đoán chính | 12,179 | 354 | 2.9% | 0.833 (0.813–0.854) | 6.7 | 0.80 | 27.7% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| suy_tim_chinh | Chẩn đoán phụ | 50,581 | 2,695 | 5.3% | 0.842 (0.834–0.849) | 6.1 | 1.06 | 42.2% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| co_ntprobnp | Có NT-proBNP | 19,468 | 977 | 5.0% | 0.850 (0.839–0.862) | 6.3 | 0.99 | 41.4% |  |
| co_ntprobnp | Không có | 43,292 | 2,072 | 4.8% | 0.839 (0.830–0.849) | 6.4 | 1.04 | 40.2% |  |
| gioi_x_tuoi | Nam × 18-64 | 9,383 | 287 | 3.1% | 0.882 (0.863–0.896) | 9.8 | 0.97 | 39.4% |  |
| gioi_x_tuoi | Nam × 65-79 | 13,006 | 640 | 4.9% | 0.838 (0.821–0.854) | 6.3 | 1.01 | 42.5% |  |
| gioi_x_tuoi | Nam × 80+ | 10,643 | 709 | 6.7% | 0.802 (0.787–0.817) | 4.6 | 1.05 | 41.2% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| gioi_x_tuoi | Nữ × 18-64 | 5,926 | 171 | 2.9% | 0.872 (0.845–0.896) | 8.9 | 0.95 | 31.6% |  |
| gioi_x_tuoi | Nữ × 65-79 | 10,874 | 519 | 4.8% | 0.853 (0.839–0.870) | 6.7 | 1.03 | 40.3% |  |
| gioi_x_tuoi | Nữ × 80+ | 12,928 | 723 | 5.6% | 0.819 (0.805–0.834) | 5.7 | 1.03 | 40.9% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | Medicaid × Có ICU | 1,597 | 132 | 8.3% | 0.793 (0.751–0.837) | 4.2 | 0.87 | 54.5% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | Medicaid × Không ICU | 5,725 | 83 | 1.4% | 0.824 (0.791–0.868) | 9.0 | 0.85 | 10.8% |  |
| bao_hiem_x_icu | Medicare × Có ICU | 10,527 | 1,443 | 13.7% | 0.776 (0.762–0.786) | 3.0 | 1.03 | 61.1% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | Medicare × Không ICU | 35,926 | 991 | 2.8% | 0.771 (0.757–0.784) | 4.0 | 1.02 | 9.1% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | No charge × Có ICU | <10 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | No charge × Không ICU | <10 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | None × Có ICU | 79 | 13 | 16.5% | 0.944 (0.890–0.987) | 4.7 | 1.28 | 92.3% |  |
| bao_hiem_x_icu | None × Không ICU | 97 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | Other × Có ICU | 186 | 19 | 10.2% | 0.826 (0.732–0.899) | 3.2 | 0.97 | 57.9% |  |
| bao_hiem_x_icu | Other × Không ICU | 529 | 46 | 8.7% | 0.969 (0.951–0.984) | 8.3 | 1.48 | 87.0% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| bao_hiem_x_icu | Private × Có ICU | 2,032 | 190 | 9.4% | 0.828 (0.794–0.860) | 4.2 | 0.99 | 54.2% |  |
| bao_hiem_x_icu | Private × Không ICU | 6,058 | 129 | 2.1% | 0.849 (0.816–0.880) | 6.7 | 1.12 | 12.4% |  |
| muc_thieu_du_lieu | Thiếu nhiều | 20,920 | 540 | 2.6% | 0.796 (0.780–0.817) | 6.0 | 1.02 | 14.4% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| muc_thieu_du_lieu | Thiếu vừa | 20,920 | 888 | 4.2% | 0.844 (0.830–0.857) | 6.2 | 1.04 | 35.1% |  |
| muc_thieu_du_lieu | Thiếu ít | 20,920 | 1,621 | 7.7% | 0.833 (0.824–0.842) | 4.8 | 1.01 | 52.2% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |

**Chênh lệch lớn nhất trong từng thuộc tính** (recall gap là equal opportunity, FPR gap là một phần của equalized odds):

| Thuộc tính | ROC gap | Recall gap | FPR gap | O/E min–max | Nhóm ROC thấp nhất |
|---|---|---|---|---|---|
| bao_hiem | 0.112 | 0.502 | 0.031 | 0.86–1.31 | Medicare |
| bao_hiem_x_icu | 0.198 | 0.832 | 0.204 | 0.85–1.48 | Medicare × Không ICU |
| chung_toc | 0.047 | 0.252 | 0.115 | 0.93–1.42 | ASIAN |
| co_ntprobnp | 0.011 | 0.012 | 0.011 | 0.99–1.04 | Không có |
| giai_doan | 0.013 | 0.150 | 0.048 | 0.96–1.14 | 2020 - 2022 |
| gioi_tinh | 0.002 | 0.018 | 0.005 | 1.02–1.02 | Nam |
| gioi_x_tuoi | 0.080 | 0.109 | 0.048 | 0.95–1.05 | Nam × 80+ |
| icu_24h | 0.007 | 0.475 | 0.176 | 1.01–1.03 | Có ICU |
| loai_nhap_vien | 0.067 | 0.465 | 0.112 | 0.86–1.05 | ELECTIVE |
| muc_thieu_du_lieu | 0.048 | 0.377 | 0.086 | 1.01–1.04 | Thiếu nhiều |
| nhom_tuoi | 0.067 | 0.050 | 0.037 | 0.97–1.04 | 80+ |
| phien_ban_icd | 0.003 | 0.070 | 0.011 | 0.99–1.04 | ICD9 |
| suy_tim_chinh | 0.008 | 0.145 | 0.020 | 0.80–1.06 | Chẩn đoán chính |

`chung_toc` và `bao_hiem` chỉ dùng để đánh giá công bằng, không phải đầu vào của mô hình.

**Vì sao chọn các trục này ("relevant patient subgroups"):**

| Trục | Lý do |
|---|---|
| gioi_tinh | Công bằng: triệu chứng và điều trị suy tim khác nhau giữa nam và nữ |
| nhom_tuoi | Lâm sàng: tuổi là yếu tố tiên lượng mạnh nhất; ≥80 tuổi ít có trong thử nghiệm lâm sàng |
| giai_doan | Drift: phác đồ, hệ mã ICD (2015), COVID-19 (2020–2022) thay đổi theo thời gian |
| chung_toc | Công bằng: chênh lệch tiếp cận y tế; GWTG-HF có biến chủng tộc |
| bao_hiem | Công bằng: proxy kinh tế – xã hội (Medicaid) |
| phien_ban_icd | Dữ liệu: bệnh nền mã hóa ICD-9 và ICD-10 khác nhau |
| loai_nhap_vien | Lâm sàng: nhập cấp cứu và nhập theo kế hoạch có nguy cơ nền khác nhau |
| icu_24h | Dữ liệu: sinh hiệu chỉ có ở ca ICU, mô hình có thể dựa vào việc có/không có sinh hiệu |
| suy_tim_chinh | Cohort: suy tim là lý do nhập viện chính hay chỉ là bệnh kèm |
| co_ntprobnp | Dữ liệu: dấu ấn sinh học quan trọng nhất của suy tim nhưng thiếu 68.9% |
| muc_thieu_du_lieu | Độ tin cậy: hiệu năng ở ca thiếu nhiều dữ liệu |
| gioi_x_tuoi | Giao nhau: chênh lệch ẩn ở giao điểm giới × tuổi |
| bao_hiem_x_icu | Giao nhau: kinh tế – xã hội × mức độ nặng |

![Subgroup](figures/subgroup_roc.png)

## 6. Drift dữ liệu và drift mô hình (theo lô)

Giai đoạn tham chiếu: `2008 - 2010`. Ngưỡng PSI: < 0.10 ổn định, 0.10–0.25 vừa, > 0.25 lớn.

| Giai đoạn | n | Tỷ lệ tử vong | Dự đoán TB | O/E | % đặc trưng PSI>0.25 | PSI điểm | Trạng thái | Đặc trưng drift nhất |
|---|---|---|---|---|---|---|---|---|
| 2008 - 2010 | 29,434 | 3.7% | 3.9% | 0.96 | 0.0% | 0.000 | ỔN ĐỊNH | age (0.00), gender_male (0.00), admission_type_group (0.00) |
| 2011 - 2013 | 11,988 | 4.9% | 4.6% | 1.07 | 0.0% | 0.014 | ỔN ĐỊNH | n_prior_hf_adm (0.14), n_prior_adm_365d (0.12), admission_location_group (0.08) |
| 2014 - 2016 | 9,555 | 5.5% | 5.5% | 1.00 | 2.6% | 0.052 | ỔN ĐỊNH | admission_location_group (0.30), n_prior_hf_adm (0.29), admission_type_group (0.29) |
| 2017 - 2019 | 7,389 | 6.6% | 6.3% | 1.06 | 7.0% | 0.105 | THEO DÕI | admission_location_group (1.65), n_prior_hf_adm (0.61), admission_type_group (0.45) |
| 2020 - 2022 | 4,394 | 7.9% | 6.9% | 1.14 | 20.2% | 0.172 | CẢNH BÁO | admission_location_group (5.96), n_prior_hf_adm (1.49), days_since_last_discharge (1.41) |

**Ngưỡng có căn cứ:** bootstrap 50 lần hai mẫu cỡ 4,394 ngay trong lô tham chiếu (không có drift) → ngưỡng PSI phân vị 99% trung vị 0.009.

| Giai đoạn | Số đặc trưng vượt ngưỡng null | AUC bộ phân loại miền | Khác nhiều nhất |
|---|---|---|---|
| 2008 - 2010 | 0 (0.0%) | tham chiếu |  |
| 2011 - 2013 | 55 (48.2%) | tham chiếu |  |
| 2014 - 2016 | 84 (73.7%) | tham chiếu |  |
| 2017 - 2019 | 91 (79.8%) | tham chiếu |  |
| 2020 - 2022 | 91 (79.8%) | tham chiếu |  |

Bộ phân loại miền: AUC ≈ 0.5 nghĩa là không phân biệt được lô mới với lô tham chiếu (không drift); AUC càng cao, dữ liệu càng khác.

**Drift mã hóa ICD-9 → ICD-10:** chênh lệch tỷ lệ cờ bệnh nền lớn nhất giữa các nhóm phiên bản ICD: hx_stroke (+0.431), hx_afib (+0.382), hx_hypertension (+0.355), hx_prior_mi (+0.275), hx_copd (+0.220).


**Drift mô hình:** huấn luyện trên 2008 - 2010, 2011 - 2013 (PR-AUC CV nội bộ 0.275), rồi đánh giá trên các giai đoạn sau:

| Giai đoạn | n | Tỷ lệ | ROC-AUC | PR-AUC | PR lift | ECE | O/E | O/E sau hiệu chỉnh lại |
|---|---|---|---|---|---|---|---|---|
| 2014 - 2016 | 9,555 | 5.5% | 0.835 | 0.279 | 5.1 | 0.0056 | 1.04 | 0.92 |
| 2017 - 2019 | 7,389 | 6.6% | 0.833 | 0.359 | 5.4 | 0.0098 | 1.15 | 1.02 |
| 2020 - 2022 | 4,394 | 7.9% | 0.831 | 0.344 | 4.4 | 0.0174 | 1.26 | 1.00 |

Biện pháp xử lý khi phát hiện drift: cập nhật lại intercept trên một nửa số bệnh nhân của giai đoạn mới, rồi đánh giá trên nửa còn lại. Cách này không cần huấn luyện lại mô hình.

**Drift giải thích:** so thứ hạng SHAP của mô hình huấn luyện riêng từng giai đoạn với giai đoạn `2008 - 2010`: 2011 - 2013 ρ=0.77; 2014 - 2016 ρ=0.74; 2017 - 2019 ρ=0.71; 2020 - 2022 ρ=0.62.

![Drift](figures/drift.png) ![PSI](figures/drift_psi.png)

## 7. Quy trình xem xét thủ công

Đánh giá trên dự đoán out-of-fold: **21.6%** số ca vào hàng đợi; hàng đợi bắt được **79.0%** số ca tử vong. Tỷ lệ tử vong trong hàng đợi là 17.8%, ngoài hàng đợi là 1.3%.

| Lý do | % ca | Tỷ lệ tử vong trong nhóm |
|---|---|---|
| HIGH_RISK | 6.3% | 31.3% |
| NEAR_THRESHOLD | 2.9% | 14.7% |
| LOW_CONFIDENCE | 10.0% | 36.3% |
| MISSING_KEY_LAB | 5.1% | 3.4% |
| HIGH_MISSINGNESS | 4.9% | 3.3% |
| OUT_OF_RANGE | 0.0% | – |
| OUT_OF_DISTRIBUTION | 7.2% | 12.1% |

Ưu tiên: 1 = HIGH_RISK, 2 = NEAR_THRESHOLD/LOW_CONFIDENCE, 3 = chỉ do chất lượng dữ liệu. Trạng thái review là PENDING → IN_REVIEW → REVIEWED | ESCALATED (`contracts/api_contract.md`). LOW_CONFIDENCE dùng độ lệch chuẩn giữa 5 mô hình fold. Ngưỡng này lấy theo phân vị trên dữ liệu phát triển, mà mỗi dòng ở đó đã được 4/5 mô hình nhìn thấy, nên tỷ lệ cờ thực tế trên dữ liệu mới cao hơn dự kiến; số đo trên test phản ánh đúng hơn.

**Luật "độ tin cậy thấp" có bắt đúng ca khó không?**

| Nhóm | n | % ca | Tỷ lệ dương | Brier | ROC-AUC | ECE |
|---|---|---|---|---|---|---|
| Bị gắn cờ tin cậy thấp | 13,300 | 21.2% | 18.0% | 0.1345 | 0.737 | 0.0538 |
| Còn lại | 49,460 | 78.8% | 1.3% | 0.0136 | 0.627 | 0.0125 |

Brier chuẩn hóa nhóm bị gắn cờ / nhóm còn lại = 0.86 (> 1 nghĩa là mô hình thật sự kém hơn ở nhóm bị gắn cờ, luật có tác dụng).

![Risk–coverage](figures/risk_coverage.png)

## 7b. Phân tích độ nhạy của thiết kế bài toán

| Mã | Câu hỏi | n | Tỷ lệ dương | PR-AUC | PR lift | ROC-AUC | O/E | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| C0 | Toàn bộ tập phát triển (mốc so sánh) | 62,760 | 4.9% | 0.307 | 6.3 | 0.842 | 1.02 |  |
| C2 | Chỉ ca đã có chẩn đoán suy tim từ lần nhập viện trước (suy tim đã biết lúc vào viện) | 37,885 | 3.9% | 0.284 | 7.2 | 0.842 | 0.99 | Cohort chọn bằng ICD lúc xuất viện; tập con này không phụ thuộc thông tin đó |
| C3 | Chỉ lượt nhập viện đầu tiên của mỗi bệnh nhân (các dòng độc lập) | 25,743 | 6.1% | 0.328 | 5.4 | 0.836 | 1.04 |  |
| C4 | Tính xuất viện về hospice là tử vong (P1') | – | – | – | – | – | – | cần nhãn mới ở data_spark.labels (--hospice-as-death), chạy lại Gold; chưa thực hiện trong lần này |
| C6 | Bỏ phép đo có storetime NULL | – | – | – | – | – | – | chạy data_spark.features --drop-null-storetime → Gold riêng, rồi chạy lại ml.trust.run và so PR-AUC |

## 8. Kết quả trên tập test (mở một lần)

Tập test **chưa mở**. Khi nhóm đã chốt mô hình, chạy lại với `--open-test`.

## 9. Gói mô hình

`p1-xgboost-20261203-unknown`, gồm model + calibrator + 5 mô hình fold + ngưỡng + luật review + tham chiếu drift + SHA256SUMS. Gói nằm cục bộ ở `artifacts/models/p1/p1-xgboost-20261203-unknown/`. GĐ6 nạp gói bằng `trustworthy_ai.bundle.HeartGuardModel`.
