# Báo cáo độ tin cậy và chọn mô hình — P1 — tử vong trong viện (mốc +24h) (dữ liệu _c4_hospice_as_death)

Run `20261203T122923Z` · commit `e0853ac` · split sha256 `584278c737fc…` · **dữ liệu thật** · mô hình `p1-xgboost-20261203-e0853ac`

> Chỉ số liệu tổng hợp; ô có số ca < 10 được che. Mọi phân tích trước mục 8 chỉ dùng train+validation (dự đoán out-of-fold), tập test chỉ mở ở mục 8.

Tập phát triển (train+validation): 62,760 lượt nhập viện, 25,743 bệnh nhân, 4,284 ca tử vong; 114 đặc trưng.

## 1. Chọn mô hình bằng CV 5 fold theo bệnh nhân

Ở GĐ4, Optuna chọn tham số và báo điểm trên cùng tập validation nên điểm bị lạc quan. Ở đây mỗi ứng viên giữ nguyên tham số tốt nhất của GĐ4, rồi được đánh giá lại bằng CV theo bệnh nhân.

| Mô hình | PR-AUC | ROC-AUC | Brier | Mô hình chọn hơn (PR-AUC, theo fold) | Giây |
|---|---|---|---|---|---|
| **XGBoost** | 0.346 ± 0.015 | 0.836 ± 0.011 | 0.0532 | – | 27 |
| LightGBM | 0.342 ± 0.014 | 0.834 ± 0.010 | 0.0534 | +0.003 ± 0.002 | 11 |
| LogisticRegression | 0.333 ± 0.014 | 0.826 ± 0.009 | 0.0540 | +0.013 ± 0.003 | 73 |

**Chọn: XGBoost** (nhóm chỉ định bằng `--model`; mô hình có PR-AUC CV cao nhất là XGBoost). Nếu chênh lệch nhỏ hơn độ lệch chuẩn giữa các fold, thì nói đúng là các mô hình **ngang nhau**.

![CV](figures/cv_pr_auc.png)

**So sánh có ý nghĩa thống kê** (bootstrap ghép cặp theo bệnh nhân trên dự đoán ngoài fold, XGBoost trừ mô hình khác):

| So với | ΔPR-AUC [CI95] | ΔROC-AUC [CI95] | ΔBrier [CI95] | Khác có ý nghĩa? |
|---|---|---|---|---|
| LightGBM | +0.004 [+0.000, +0.007] | +0.002 [+0.001, +0.003] | -0.0002 [-0.0003, -0.0000] | có |
| LogisticRegression | +0.013 [+0.005, +0.021] | +0.010 [+0.007, +0.014] | -0.0007 [-0.0011, -0.0004] | có |

**Khuyến nghị theo luật đặt trước:** XGBoost hơn Logistic Regression có ý nghĩa (ΔPR-AUC +0.013, CI95 [+0.005, +0.021]) → giữ XGBoost.

### 1b. So với mốc sàn và thang điểm lâm sàng

| Mốc | n | Phủ | ROC-AUC | PR-AUC | PR lift | Mô hình trên cùng tập con |
|---|---|---|---|---|---|---|
| Dummy (tỷ lệ nền) | 62,760 | 100.0% | 0.500 | 0.068 | 1.0 |  |
| GWTG-HF (đầy đủ, chỉ ca có sinh hiệu) | 11,579 | 18.4% | 0.663 | 0.250 | 1.6 | XGBoost: ROC 0.774 · PR 0.419 |
| GWTG-HF (rút gọn, không sinh hiệu) | 57,934 | 92.3% | 0.643 | 0.107 | 1.7 | XGBoost: ROC 0.830 · PR 0.316 |

Thang điểm lâm sàng là bản xấp xỉ dựng từ cột có trong Gold (xem `ml/baselines.py`), so sánh trên đúng tập con mà thang điểm tính được.

## 2. Hiệu chỉnh xác suất và ngưỡng

| Phương pháp | Brier | ECE | Slope | O/E | PR-AUC |
|---|---|---|---|---|---|
| none ✅ | 0.05324 | 0.0039 | 1.03 | 1.02 | 0.344 |
| platt | 0.05327 | 0.0040 | 1.00 | 1.00 | 0.343 |
| isotonic | 0.05326 | 0.0015 | 0.98 | 1.00 | 0.337 |

Các phương pháp được so sánh bằng CV trên dự đoán out-of-fold, rồi chọn theo Brier. Slope gần 1 và O/E gần 1 nghĩa là xác suất sát thực tế.

| Mức | Ngưỡng xác suất (đã hiệu chỉnh) | Độ nhạy | PPV | % ca bị xếp ≥ mức |
|---|---|---|---|---|
| MEDIUM | 0.053 | 80.0% | 16.7% | 32.7% |
| HIGH (tối đa F1) | 0.185 | 43.0% | 33.6% | 8.7% |

Tỷ lệ tử vong thực tế theo mức nguy cơ (out-of-fold): LOW 2.0%, MEDIUM 10.5%, HIGH 33.6%

![Reliability](figures/reliability.png)

### 2b. Lợi ích lâm sàng (Decision Curve Analysis) và bảng điểm cắt

Mô hình có lợi ích ròng cao hơn cả "theo dõi tất cả" và "không theo dõi ai" trong khoảng ngưỡng **0.01–0.40** (100.0% khoảng khảo sát).

| Ngưỡng | % cảnh báo | Độ nhạy | PPV | Số ca cần xem / 1 ca đúng |
|---|---|---|---|---|
| 0.05 | 34.3% | 81.6% | 16.2% | 6.2 |
| 0.10 | 18.2% | 63.7% | 23.8% | 4.2 |
| 0.15 | 11.5% | 50.5% | 29.8% | 3.4 |
| 0.20 | 7.8% | 39.8% | 34.8% | 2.9 |
| 0.30 | 4.0% | 26.4% | 45.0% | 2.2 |
| 0.40 | 2.2% | 17.2% | 54.5% | 1.8 |
| 0.50 | 1.2% | 11.1% | 62.1% | 1.6 |

![DCA](figures/decision_curve.png)

## 3. Giải thích mô hình (SHAP)

Phương pháp: **TreeSHAP** (TreeSHAP chính xác do XGBoost/LightGBM tính), tính trên mẫu 5,000 ca. Kiểm tra cộng tính: sai số lớn nhất |base + ΣSHAP − logit(p)| = 7.27e-06.

Độ ổn định giữa mô hình cuối và 5 mô hình fold: Spearman thứ hạng trung bình 0.979 (thấp nhất 0.973), Jaccard top-20 0.856.

| # | Đặc trưng | mean |SHAP| | Hướng |
|---|---|---|---|
| 1 | age | 0.3844 | giá trị cao → nguy cơ cao |
| 2 | n_lab_tests_24h | 0.2467 | giá trị cao → nguy cơ cao |
| 3 | vitals_missing | 0.2140 | giá trị cao → nguy cơ thấp |
| 4 | wbc_min | 0.1245 | giá trị cao → nguy cơ cao |
| 5 | admission_location_group | 0.1090 |  |
| 6 | rdw_min | 0.0881 | giá trị cao → nguy cơ cao |
| 7 | omr_weight_last | 0.0860 | giá trị cao → nguy cơ thấp |
| 8 | albumin_min | 0.0793 | giá trị cao → nguy cơ thấp |
| 9 | albumin_first | 0.0769 | giá trị cao → nguy cơ thấp |
| 10 | omr_sbp_last | 0.0764 | giá trị cao → nguy cơ thấp |
| 11 | rdw_max | 0.0748 | giá trị cao → nguy cơ cao |
| 12 | bun_min | 0.0704 | giá trị cao → nguy cơ cao |
| 13 | chloride_max | 0.0681 | giá trị cao → nguy cơ thấp |
| 14 | admission_type_group | 0.0680 |  |
| 15 | bicarbonate_max | 0.0616 | giá trị cao → nguy cơ thấp |

![SHAP](figures/shap_top20.png) ![Nhóm](figures/shap_families.png)

**Hợp lý lâm sàng:** 32/41 đặc trưng có chiều tác động đúng y văn; ngược chiều: creatinine_first, creatinine_max, bun_first, sodium_first, bicarbonate_first, anion_gap_first (cần giải thích).

| Đặc trưng | Kỳ vọng | Spearman giá trị~SHAP | Kết luận | Lý do lâm sàng |
|---|---|---|---|---|
| creatinine_first | ↑ nguy cơ | -0.89 | NGƯỢC CHIỀU | Suy giảm chức năng thận |
| creatinine_max | ↑ nguy cơ | -0.72 | NGƯỢC CHIỀU | Suy giảm chức năng thận |
| bun_first | ↑ nguy cơ | -0.35 | NGƯỢC CHIỀU | Hội chứng tim–thận |
| sodium_first | ↓ nguy cơ | 0.36 | NGƯỢC CHIỀU | Hạ natri máu là yếu tố tiên lượng xấu |
| anion_gap_first | ↑ nguy cơ | -0.46 | NGƯỢC CHIỀU | Toan chuyển hóa |
| bicarbonate_first | ↓ nguy cơ | 0.89 | NGƯỢC CHIỀU | Toan chuyển hóa |
| sodium_min | ↓ nguy cơ | 0.13 | không đơn điệu | Hạ natri máu là yếu tố tiên lượng xấu |
| creatinine_min | ↑ nguy cơ | 0.14 | không đơn điệu | Suy giảm chức năng thận |
| wbc_first | ↑ nguy cơ | -0.11 | không đơn điệu | Viêm, nhiễm trùng |
| rdw_min | ↑ nguy cơ | 0.97 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| rdw_max | ↑ nguy cơ | 0.97 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| troponin_t_first | ↑ nguy cơ | 0.77 | đúng chiều | Tổn thương cơ tim |
| troponin_t_min | ↑ nguy cơ | 0.82 | đúng chiều | Tổn thương cơ tim |
| troponin_t_max | ↑ nguy cơ | 0.82 | đúng chiều | Tổn thương cơ tim |
| lactate_first | ↑ nguy cơ | 0.90 | đúng chiều | Giảm tưới máu mô |
| age | ↑ nguy cơ | 0.99 | đúng chiều | Tuổi cao |
| lactate_max | ↑ nguy cơ | 0.85 | đúng chiều | Giảm tưới máu mô |
| albumin_first | ↓ nguy cơ | -0.96 | đúng chiều | Suy dinh dưỡng, viêm |
| albumin_min | ↓ nguy cơ | -0.87 | đúng chiều | Suy dinh dưỡng, viêm |
| albumin_max | ↓ nguy cơ | -0.97 | đúng chiều | Suy dinh dưỡng, viêm |

**Độ trung thực (deletion curve):** che 5 đặc trưng SHAP lớn nhất làm logit đổi 6.6 lần so với che 5 đặc trưng ngẫu nhiên.

![Deletion](figures/deletion_curve.png)

Giải thích từng ca: hàm `HeartGuardModel.predict()` trả về `explanation.top_features` (đặc trưng, giá trị, SHAP, hướng). Màn hình SHAP ở GĐ6 dùng trực tiếp kết quả này.

## 4. Độ bền khi thiếu dữ liệu

| Thông tin bị che | PR-AUC 0% | 25% | 50% | 100% | Giảm tối đa | O/E khi che 100% |
|---|---|---|---|---|---|---|
| omr_ngoai_tru | 0.344 | 0.343 | 0.343 | 0.341 | 0.6% | 1.01 |
| sinh_hieu_icu | 0.344 | 0.335 | 0.324 | 0.314 | 8.5% | 1.29 |
| tat_ca_ngau_nhien | 0.344 | 0.310 | 0.277 | 0.188 | 45.4% | 1.95 |
| xet_nghiem_co_ban | 0.344 | 0.334 | 0.326 | 0.308 | 10.3% | 1.24 |
| xet_nghiem_dac_hieu | 0.344 | 0.332 | 0.320 | 0.297 | 13.5% | 1.32 |

Khi che một xét nghiệm, cờ `_missing` cũng được bật, giống như bệnh nhân thật sự không được làm xét nghiệm đó. Hiệu năng được đánh giá trên dự đoán out-of-fold.

![Robustness](figures/robustness.png)

## 5. Nhất quán giữa các nhóm bệnh nhân

| Thuộc tính | Nhóm | n | Tử vong | Tỷ lệ | ROC-AUC (CI95) | PR lift | O/E | Độ nhạy | Cảnh báo |
|---|---|---|---|---|---|---|---|---|---|
| TỔNG THỂ | Tất cả | 62,760 | 4,284 | 6.8% | 0.836 | 5.0 | 1.02 | 43.0% |  |
| gioi_tinh | Nam | 33,032 | 2,269 | 6.9% | 0.842 (0.833–0.851) | 5.1 | 1.02 | 44.7% |  |
| gioi_tinh | Nữ | 29,728 | 2,015 | 6.8% | 0.830 (0.818–0.838) | 4.9 | 1.01 | 41.0% |  |
| nhom_tuoi | 18-64 | 15,309 | 581 | 3.8% | 0.872 (0.860–0.887) | 8.0 | 0.96 | 38.9% |  |
| nhom_tuoi | 65-79 | 23,880 | 1,557 | 6.5% | 0.839 (0.830–0.848) | 5.3 | 1.02 | 43.2% |  |
| nhom_tuoi | 80+ | 23,571 | 2,146 | 9.1% | 0.799 (0.790–0.808) | 3.9 | 1.03 | 43.9% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| giai_doan | 2008 - 2010 | 29,434 | 1,528 | 5.2% | 0.834 (0.824–0.843) | 5.8 | 0.93 | 36.3% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| giai_doan | 2011 - 2013 | 11,988 | 826 | 6.9% | 0.834 (0.819–0.847) | 5.1 | 1.07 | 42.9% |  |
| giai_doan | 2014 - 2016 | 9,555 | 736 | 7.7% | 0.821 (0.806–0.837) | 4.1 | 1.02 | 44.8% |  |
| giai_doan | 2017 - 2019 | 7,389 | 689 | 9.3% | 0.831 (0.815–0.847) | 4.2 | 1.07 | 49.3% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| giai_doan | 2020 - 2022 | 4,394 | 505 | 11.5% | 0.830 (0.815–0.845) | 3.9 | 1.19 | 51.9% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| chung_toc | ASIAN | 1,304 | 110 | 8.4% | 0.791 (0.737–0.839) | 3.8 | 0.98 | 43.6% |  |
| chung_toc | BLACK | 10,718 | 507 | 4.7% | 0.850 (0.831–0.866) | 6.7 | 0.95 | 38.5% |  |
| chung_toc | HISPANIC | 2,881 | 127 | 4.4% | 0.847 (0.809–0.881) | 6.9 | 0.97 | 38.6% |  |
| chung_toc | OTHER | 2,272 | 139 | 6.1% | 0.817 (0.787–0.849) | 4.6 | 0.97 | 38.8% |  |
| chung_toc | UNKNOWN | 2,434 | 437 | 18.0% | 0.828 (0.805–0.845) | 3.0 | 1.36 | 62.2% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| chung_toc | WHITE | 43,151 | 2,964 | 6.9% | 0.827 (0.819–0.833) | 4.8 | 1.00 | 41.3% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem | Medicaid | 7,322 | 310 | 4.2% | 0.858 (0.838–0.876) | 6.6 | 0.90 | 37.1% |  |
| bao_hiem | Medicare | 46,453 | 3,453 | 7.4% | 0.822 (0.815–0.830) | 4.6 | 1.02 | 43.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem | No charge | <10 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem | None | 176 | 18 | 10.2% | 0.922 (0.819–0.976) | 5.9 | 1.23 | 83.3% |  |
| bao_hiem | Other | 715 | 91 | 12.7% | 0.936 (0.909–0.957) | 5.5 | 1.41 | 68.1% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| bao_hiem | Private | 8,090 | 412 | 5.1% | 0.866 (0.851–0.884) | 6.6 | 1.03 | 39.8% |  |
| phien_ban_icd | ICD10 | 33,683 | 2,681 | 8.0% | 0.837 (0.829–0.845) | 4.6 | 1.07 | 45.6% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| phien_ban_icd | ICD9 | 29,075 | 1,603 | 5.5% | 0.830 (0.821–0.841) | 5.5 | 0.94 | 38.6% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| phien_ban_icd | MIXED | <10 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| loai_nhap_vien | ELECTIVE | 3,798 | 79 | 2.1% | 0.784 (0.731–0.834) | 8.9 | 0.85 | 11.4% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| loai_nhap_vien | EMERGENCY | 31,442 | 2,401 | 7.6% | 0.826 (0.818–0.835) | 4.6 | 1.04 | 44.1% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể); mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| loai_nhap_vien | OBSERVATION | 20,424 | 965 | 4.7% | 0.834 (0.821–0.846) | 5.2 | 0.97 | 29.8% |  |
| loai_nhap_vien | URGENT | 7,096 | 839 | 11.8% | 0.816 (0.801–0.830) | 3.7 | 1.03 | 57.7% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| icu_24h | Có ICU | 14,422 | 2,284 | 15.8% | 0.789 (0.780–0.798) | 2.8 | 1.02 | 64.3% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| icu_24h | Không ICU | 48,338 | 2,000 | 4.1% | 0.806 (0.796–0.816) | 4.9 | 1.02 | 18.6% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| suy_tim_chinh | Chẩn đoán chính | 12,179 | 621 | 5.1% | 0.844 (0.829–0.856) | 5.4 | 0.89 | 35.9% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| suy_tim_chinh | Chẩn đoán phụ | 50,581 | 3,663 | 7.2% | 0.834 (0.828–0.841) | 4.9 | 1.04 | 44.2% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| co_ntprobnp | Có NT-proBNP | 19,468 | 1,450 | 7.4% | 0.846 (0.838–0.857) | 4.9 | 0.99 | 48.5% |  |
| co_ntprobnp | Không có | 43,292 | 2,834 | 6.5% | 0.831 (0.824–0.838) | 5.1 | 1.03 | 40.2% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| gioi_x_tuoi | Nam × 18-64 | 9,383 | 350 | 3.7% | 0.880 (0.864–0.895) | 8.8 | 0.94 | 42.0% |  |
| gioi_x_tuoi | Nam × 65-79 | 13,006 | 858 | 6.6% | 0.839 (0.825–0.854) | 5.3 | 1.01 | 45.2% |  |
| gioi_x_tuoi | Nam × 80+ | 10,643 | 1,061 | 10.0% | 0.797 (0.784–0.810) | 3.6 | 1.07 | 45.2% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể); mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| gioi_x_tuoi | Nữ × 18-64 | 5,926 | 231 | 3.9% | 0.860 (0.833–0.883) | 6.8 | 0.99 | 34.2% |  |
| gioi_x_tuoi | Nữ × 65-79 | 10,874 | 699 | 6.4% | 0.839 (0.825–0.854) | 5.3 | 1.02 | 40.6% |  |
| gioi_x_tuoi | Nữ × 80+ | 12,928 | 1,085 | 8.4% | 0.800 (0.787–0.813) | 4.1 | 1.01 | 42.7% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | Medicaid × Có ICU | 1,597 | 176 | 11.0% | 0.791 (0.759–0.826) | 3.4 | 0.93 | 54.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | Medicaid × Không ICU | 5,725 | 134 | 2.3% | 0.836 (0.806–0.867) | 6.3 | 0.86 | 14.9% |  |
| bao_hiem_x_icu | Medicare × Có ICU | 10,527 | 1,834 | 17.4% | 0.774 (0.763–0.785) | 2.6 | 1.02 | 65.7% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | Medicare × Không ICU | 35,926 | 1,619 | 4.5% | 0.785 (0.773–0.794) | 3.9 | 1.01 | 17.3% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | No charge × Có ICU | <10 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | No charge × Không ICU | <10 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | None × Có ICU | 79 | 14 | 17.7% | 0.911 (0.836–0.966) | 3.6 | 1.19 | 92.9% |  |
| bao_hiem_x_icu | None × Không ICU | 97 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | Other × Có ICU | 186 | 26 | 14.0% | 0.811 (0.706–0.890) | 3.1 | 1.06 | 61.5% |  |
| bao_hiem_x_icu | Other × Không ICU | 529 | 65 | 12.3% | 0.969 (0.951–0.985) | 6.6 | 1.62 | 70.8% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| bao_hiem_x_icu | Private × Có ICU | 2,032 | 234 | 11.5% | 0.836 (0.809–0.863) | 3.8 | 1.01 | 59.8% |  |
| bao_hiem_x_icu | Private × Không ICU | 6,058 | 178 | 2.9% | 0.841 (0.811–0.866) | 6.2 | 1.05 | 13.5% |  |
| muc_thieu_du_lieu | Thiếu nhiều | 20,920 | 775 | 3.7% | 0.802 (0.787–0.815) | 5.7 | 1.01 | 17.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| muc_thieu_du_lieu | Thiếu vừa | 20,920 | 1,254 | 6.0% | 0.832 (0.820–0.844) | 4.8 | 1.03 | 35.2% |  |
| muc_thieu_du_lieu | Thiếu ít | 20,920 | 2,255 | 10.8% | 0.824 (0.815–0.834) | 3.8 | 1.01 | 56.2% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |

**Chênh lệch lớn nhất trong từng thuộc tính** (recall gap là equal opportunity, FPR gap là một phần của equalized odds):

| Thuộc tính | ROC gap | Recall gap | FPR gap | O/E min–max | Nhóm ROC thấp nhất |
|---|---|---|---|---|---|
| bao_hiem | 0.114 | 0.462 | 0.031 | 0.90–1.41 | Medicare |
| bao_hiem_x_icu | 0.195 | 0.794 | 0.246 | 0.86–1.62 | Medicare × Có ICU |
| chung_toc | 0.059 | 0.238 | 0.121 | 0.95–1.36 | ASIAN |
| co_ntprobnp | 0.015 | 0.083 | 0.019 | 0.99–1.03 | Không có |
| giai_doan | 0.014 | 0.156 | 0.060 | 0.93–1.19 | 2014 - 2016 |
| gioi_tinh | 0.013 | 0.037 | 0.000 | 1.01–1.02 | Nữ |
| gioi_x_tuoi | 0.083 | 0.110 | 0.070 | 0.94–1.07 | Nam × 80+ |
| icu_24h | 0.017 | 0.457 | 0.204 | 1.02–1.02 | Có ICU |
| loai_nhap_vien | 0.050 | 0.463 | 0.138 | 0.85–1.04 | ELECTIVE |
| muc_thieu_du_lieu | 0.030 | 0.392 | 0.114 | 1.01–1.03 | Thiếu nhiều |
| nhom_tuoi | 0.073 | 0.050 | 0.059 | 0.96–1.03 | 80+ |
| phien_ban_icd | 0.006 | 0.071 | 0.022 | 0.94–1.07 | ICD9 |
| suy_tim_chinh | 0.010 | 0.083 | 0.019 | 0.89–1.04 | Chẩn đoán phụ |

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
| 2008 - 2010 | 29,434 | 5.2% | 5.6% | 0.93 | 0.0% | 0.000 | ỔN ĐỊNH | age (0.00), gender_male (0.00), admission_type_group (0.00) |
| 2011 - 2013 | 11,988 | 6.9% | 6.4% | 1.07 | 0.0% | 0.014 | ỔN ĐỊNH | n_prior_hf_adm (0.14), n_prior_adm_365d (0.12), admission_location_group (0.08) |
| 2014 - 2016 | 9,555 | 7.7% | 7.6% | 1.02 | 2.6% | 0.052 | ỔN ĐỊNH | admission_location_group (0.30), n_prior_hf_adm (0.29), admission_type_group (0.29) |
| 2017 - 2019 | 7,389 | 9.3% | 8.7% | 1.07 | 7.0% | 0.111 | THEO DÕI | admission_location_group (1.65), n_prior_hf_adm (0.61), admission_type_group (0.45) |
| 2020 - 2022 | 4,394 | 11.5% | 9.7% | 1.19 | 20.2% | 0.186 | CẢNH BÁO | admission_location_group (5.96), n_prior_hf_adm (1.49), days_since_last_discharge (1.41) |

**Ngưỡng có căn cứ:** bootstrap 50 lần hai mẫu cỡ 4,394 ngay trong lô tham chiếu (không có drift) → ngưỡng PSI phân vị 99% trung vị 0.009.

| Giai đoạn | Số đặc trưng vượt ngưỡng null | AUC bộ phân loại miền | Khác nhiều nhất |
|---|---|---|---|
| 2008 - 2010 | 0 (0.0%) | tham chiếu |  |
| 2011 - 2013 | 53 (46.5%) | tham chiếu |  |
| 2014 - 2016 | 85 (74.6%) | tham chiếu |  |
| 2017 - 2019 | 90 (78.9%) | tham chiếu |  |
| 2020 - 2022 | 91 (79.8%) | tham chiếu |  |

Bộ phân loại miền: AUC ≈ 0.5 nghĩa là không phân biệt được lô mới với lô tham chiếu (không drift); AUC càng cao, dữ liệu càng khác.

**Drift mã hóa ICD-9 → ICD-10:** chênh lệch tỷ lệ cờ bệnh nền lớn nhất giữa các nhóm phiên bản ICD: hx_stroke (+0.431), hx_afib (+0.382), hx_hypertension (+0.355), hx_prior_mi (+0.275), hx_copd (+0.220).


**Drift mô hình:** huấn luyện trên 2008 - 2010, 2011 - 2013 (PR-AUC CV nội bộ 0.315), rồi đánh giá trên các giai đoạn sau:

| Giai đoạn | n | Tỷ lệ | ROC-AUC | PR-AUC | PR lift | ECE | O/E | O/E sau hiệu chỉnh lại |
|---|---|---|---|---|---|---|---|---|
| 2014 - 2016 | 9,555 | 7.7% | 0.820 | 0.307 | 4.0 | 0.0075 | 1.08 | 0.96 |
| 2017 - 2019 | 7,389 | 9.3% | 0.829 | 0.385 | 4.1 | 0.0154 | 1.18 | 1.01 |
| 2020 - 2022 | 4,394 | 11.5% | 0.825 | 0.428 | 3.7 | 0.0320 | 1.36 | 1.06 |

Biện pháp xử lý khi phát hiện drift: cập nhật lại intercept trên một nửa số bệnh nhân của giai đoạn mới, rồi đánh giá trên nửa còn lại. Cách này không cần huấn luyện lại mô hình.

**Drift giải thích:** so thứ hạng SHAP của mô hình huấn luyện riêng từng giai đoạn với giai đoạn `2008 - 2010`: 2011 - 2013 ρ=0.80; 2014 - 2016 ρ=0.77; 2017 - 2019 ρ=0.70; 2020 - 2022 ρ=0.64.

![Drift](figures/drift.png) ![PSI](figures/drift_psi.png)

## 7. Quy trình xem xét thủ công

Đánh giá trên dự đoán out-of-fold: **23.9%** số ca vào hàng đợi; hàng đợi bắt được **75.7%** số ca tử vong. Tỷ lệ tử vong trong hàng đợi là 21.7%, ngoài hàng đợi là 2.2%.

| Lý do | % ca | Tỷ lệ tử vong trong nhóm |
|---|---|---|
| HIGH_RISK | 8.7% | 33.6% |
| NEAR_THRESHOLD | 3.9% | 17.6% |
| LOW_CONFIDENCE | 10.0% | 47.1% |
| MISSING_KEY_LAB | 5.1% | 4.4% |
| HIGH_MISSINGNESS | 4.9% | 4.3% |
| OUT_OF_RANGE | 0.0% | – |
| OUT_OF_DISTRIBUTION | 7.2% | 15.6% |

Ưu tiên: 1 = HIGH_RISK, 2 = NEAR_THRESHOLD/LOW_CONFIDENCE, 3 = chỉ do chất lượng dữ liệu. Trạng thái review là PENDING → IN_REVIEW → REVIEWED | ESCALATED (`contracts/api_contract.md`). LOW_CONFIDENCE dùng độ lệch chuẩn giữa 5 mô hình fold. Ngưỡng này lấy theo phân vị trên dữ liệu phát triển, mà mỗi dòng ở đó đã được 4/5 mô hình nhìn thấy, nên tỷ lệ cờ thực tế trên dữ liệu mới cao hơn dự kiến; số đo trên test phản ánh đúng hơn.

**Luật "độ tin cậy thấp" có bắt đúng ca khó không?**

| Nhóm | n | % ca | Tỷ lệ dương | Brier | ROC-AUC | ECE |
|---|---|---|---|---|---|---|
| Bị gắn cờ tin cậy thấp | 14,013 | 22.3% | 22.6% | 0.1588 | 0.735 | 0.0645 |
| Còn lại | 48,747 | 77.7% | 2.3% | 0.0229 | 0.674 | 0.0166 |

Brier chuẩn hóa nhóm bị gắn cờ / nhóm còn lại = 0.89 (> 1 nghĩa là mô hình thật sự kém hơn ở nhóm bị gắn cờ, luật có tác dụng).

![Risk–coverage](figures/risk_coverage.png)

## 7b. Phân tích độ nhạy của thiết kế bài toán

| Mã | Câu hỏi | n | Tỷ lệ dương | PR-AUC | PR lift | ROC-AUC | O/E | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| C0 | Toàn bộ tập phát triển (mốc so sánh) | 62,760 | 6.8% | 0.344 | 5.0 | 0.836 | 1.02 |  |
| C2 | Chỉ ca đã có chẩn đoán suy tim từ lần nhập viện trước (suy tim đã biết lúc vào viện) | 37,885 | 6.0% | 0.328 | 5.5 | 0.837 | 0.99 | Cohort chọn bằng ICD lúc xuất viện; tập con này không phụ thuộc thông tin đó |
| C3 | Chỉ lượt nhập viện đầu tiên của mỗi bệnh nhân (các dòng độc lập) | 25,743 | 8.0% | 0.360 | 4.5 | 0.833 | 1.04 |  |
| C4 | Tính xuất viện về hospice là tử vong (P1') | – | – | – | – | – | – | Gold riêng với nhãn data_spark.labels --hospice-as-death (run_batch.sh C4); kết quả ở results/trust/p1_c4/ |
| C6 | Bỏ phép đo có storetime NULL | – | – | – | – | – | – | chạy data_spark.features --drop-null-storetime → Gold riêng, rồi chạy lại ml.trust.run và so PR-AUC |

## 8. Kết quả trên tập test (mở một lần)

Tập test **chưa mở**. Khi nhóm đã chốt mô hình, chạy lại với `--open-test`.

## 9. Gói mô hình

`p1-xgboost-20261203-e0853ac`, gồm model + calibrator + 5 mô hình fold + ngưỡng + luật review + tham chiếu drift + SHA256SUMS. Gói nằm cục bộ ở `artifacts/models/p1/p1-xgboost-20261203-e0853ac/`. GĐ6 nạp gói bằng `trustworthy_ai.bundle.HeartGuardModel`.
