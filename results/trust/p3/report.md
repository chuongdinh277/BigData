# Báo cáo độ tin cậy và chọn mô hình — P3 — tử vong 90 ngày 90 ngày sau xuất viện (mốc xuất viện) (dữ liệu v1_1)

Run `20261212T174249Z` · commit `f4920db` · split sha256 `4acc53d11e41…` · **dữ liệu thật** · mô hình `p3-xgboost-20261212-f4920db`

> Chỉ số liệu tổng hợp; ô có số ca < 10 được che. Mọi phân tích trước mục 8 chỉ dùng train+validation (dự đoán out-of-fold), tập test chỉ mở ở mục 8.

Tập phát triển (train+validation): 63,883 lượt nhập viện, 24,526 bệnh nhân, 6,419 ca tử vong 90 ngày; 146 đặc trưng.

## 1. Chọn mô hình bằng CV 5 fold theo bệnh nhân

Ở GĐ4, Optuna chọn tham số và báo điểm trên cùng tập validation nên điểm bị lạc quan. Ở đây mỗi ứng viên giữ nguyên tham số tốt nhất của GĐ4, rồi được đánh giá lại bằng CV theo bệnh nhân.

| Mô hình | PR-AUC | ROC-AUC | Brier | Mô hình chọn hơn (PR-AUC, theo fold) | Giây |
|---|---|---|---|---|---|
| **XGBoost** | 0.344 ± 0.009 | 0.803 ± 0.004 | 0.0775 | – | 26 |
| LightGBM | 0.337 ± 0.010 | 0.800 ± 0.005 | 0.0779 | +0.007 ± 0.006 | 14 |
| LogisticRegression | 0.325 ± 0.005 | 0.793 ± 0.004 | 0.0788 | +0.019 ± 0.011 | 80 |

**Chọn: XGBoost** (nhóm chỉ định bằng `--model`; mô hình có PR-AUC CV cao nhất là XGBoost). Nếu chênh lệch nhỏ hơn độ lệch chuẩn giữa các fold, thì nói đúng là các mô hình **ngang nhau**.

![CV](figures/cv_pr_auc.png)

**So sánh có ý nghĩa thống kê** (bootstrap ghép cặp theo bệnh nhân trên dự đoán ngoài fold, XGBoost trừ mô hình khác):

| So với | ΔPR-AUC [CI95] | ΔROC-AUC [CI95] | ΔBrier [CI95] | Khác có ý nghĩa? |
|---|---|---|---|---|
| LightGBM | +0.007 [+0.004, +0.010] | +0.004 [+0.002, +0.005] | -0.0005 [-0.0006, -0.0003] | có |
| LogisticRegression | +0.020 [+0.011, +0.028] | +0.011 [+0.008, +0.014] | -0.0013 [-0.0017, -0.0008] | có |

**Khuyến nghị theo luật đặt trước:** XGBoost hơn Logistic Regression có ý nghĩa (ΔPR-AUC +0.020, CI95 [+0.011, +0.028]) → giữ XGBoost.

### 1b. So với mốc sàn và thang điểm lâm sàng

| Mốc | n | Phủ | ROC-AUC | PR-AUC | PR lift | Mô hình trên cùng tập con |
|---|---|---|---|---|---|---|
| Dummy (tỷ lệ nền) | 63,883 | 100.0% | 0.500 | 0.100 | 1.0 |  |

Thang điểm lâm sàng là bản xấp xỉ dựng từ cột có trong Gold (xem `ml/baselines.py`), so sánh trên đúng tập con mà thang điểm tính được.

### 1c. Learning curve

| % bệnh nhân train | Số dòng train TB | PR-AUC | ROC-AUC |
|---|---|---|---|
| 5% | 2,510 | 0.274 | 0.766 |
| 10% | 5,163 | 0.301 | 0.777 |
| 25% | 12,706 | 0.321 | 0.792 |
| 50% | 25,760 | 0.338 | 0.800 |
| 100% | 51,106 | 0.343 | 0.803 |

![Learning curve](figures/learning_curve.png)

## 2. Hiệu chỉnh xác suất và ngưỡng

| Phương pháp | Brier | ECE | Slope | O/E | PR-AUC |
|---|---|---|---|---|---|
| none | 0.07749 | 0.0034 | 1.04 | 1.01 | 0.343 |
| platt ✅ | 0.07749 | 0.0032 | 1.00 | 1.00 | 0.343 |
| isotonic | 0.07759 | 0.0009 | 0.98 | 1.00 | 0.337 |

Các phương pháp được so sánh bằng CV trên dự đoán out-of-fold, rồi chọn theo Brier. Slope gần 1 và O/E gần 1 nghĩa là xác suất sát thực tế.

| Mức | Ngưỡng xác suất (đã hiệu chỉnh) | Độ nhạy | PPV | % ca bị xếp ≥ mức |
|---|---|---|---|---|
| MEDIUM | 0.078 | 80.0% | 20.1% | 40.0% |
| HIGH (tối đa F1) | 0.192 | 49.7% | 32.5% | 15.4% |

Tỷ lệ tử vong 90 ngày thực tế theo mức nguy cơ (out-of-fold): LOW 3.3%, MEDIUM 12.4%, HIGH 32.5%

![Reliability](figures/reliability.png)

### 2b. Lợi ích lâm sàng (Decision Curve Analysis) và bảng điểm cắt

Mô hình có lợi ích ròng cao hơn cả "theo dõi tất cả" và "không theo dõi ai" trong khoảng ngưỡng **0.02–0.50** (100.0% khoảng khảo sát).

| Ngưỡng | % cảnh báo | Độ nhạy | PPV | Số ca cần xem / 1 ca đúng |
|---|---|---|---|---|
| 0.05 | 55.3% | 90.5% | 16.5% | 6.0 |
| 0.10 | 33.2% | 73.3% | 22.3% | 4.5 |
| 0.15 | 21.3% | 59.0% | 28.0% | 3.6 |
| 0.20 | 14.4% | 46.2% | 32.4% | 3.1 |
| 0.30 | 7.0% | 28.9% | 41.8% | 2.4 |
| 0.40 | 3.4% | 17.2% | 51.7% | 1.9 |
| 0.50 | 1.5% | 8.9% | 59.5% | 1.7 |

![DCA](figures/decision_curve.png)

## 3. Giải thích mô hình (SHAP)

Phương pháp: **TreeSHAP** (TreeSHAP chính xác do XGBoost/LightGBM tính), tính trên mẫu 5,000 ca. Kiểm tra cộng tính: sai số lớn nhất |base + ΣSHAP − logit(p)| = 7.40e-06.

Độ ổn định giữa mô hình cuối và 5 mô hình fold: Spearman thứ hạng trung bình 0.976 (thấp nhất 0.969), Jaccard top-20 0.820.

| # | Đặc trưng | mean |SHAP| | Hướng |
|---|---|---|---|
| 1 | age | 0.3754 | giá trị cao → nguy cơ cao |
| 2 | discharge_location_group | 0.3158 |  |
| 3 | rdw_max | 0.1585 | giá trị cao → nguy cơ cao |
| 4 | n_diagnoses | 0.1292 | giá trị cao → nguy cơ cao |
| 5 | albumin_min | 0.0956 | giá trị cao → nguy cơ thấp |
| 6 | days_since_last_discharge | 0.0933 | giá trị cao → nguy cơ thấp |
| 7 | omr_bmi_last | 0.0842 | giá trị cao → nguy cơ thấp |
| 8 | wbc_last | 0.0758 | giá trị cao → nguy cơ cao |
| 9 | albumin_first | 0.0724 | giá trị cao → nguy cơ thấp |
| 10 | platelet_last | 0.0692 | giá trị cao → nguy cơ thấp |
| 11 | chloride_max | 0.0688 | giá trị cao → nguy cơ thấp |
| 12 | rdw_min | 0.0636 | giá trị cao → nguy cơ cao |
| 13 | omr_sbp_last | 0.0544 | giá trị cao → nguy cơ thấp |
| 14 | gender_male | 0.0527 | giá trị cao → nguy cơ cao |
| 15 | troponin_t_missing | 0.0474 | giá trị cao → nguy cơ thấp |

![SHAP](figures/shap_top20.png) ![Nhóm](figures/shap_families.png)

**Hợp lý lâm sàng:** 43/53 đặc trưng có chiều tác động đúng y văn; ngược chiều: creatinine_first, creatinine_max, bicarbonate_first, wbc_first, lactate_last (cần giải thích).

| Đặc trưng | Kỳ vọng | Spearman giá trị~SHAP | Kết luận | Lý do lâm sàng |
|---|---|---|---|---|
| wbc_first | ↑ nguy cơ | -0.53 | NGƯỢC CHIỀU | Viêm, nhiễm trùng |
| bicarbonate_first | ↓ nguy cơ | 0.77 | NGƯỢC CHIỀU | Toan chuyển hóa |
| lactate_last | ↑ nguy cơ | -0.78 | NGƯỢC CHIỀU | Giảm tưới máu mô |
| creatinine_first | ↑ nguy cơ | -0.45 | NGƯỢC CHIỀU | Suy giảm chức năng thận |
| creatinine_max | ↑ nguy cơ | -0.44 | NGƯỢC CHIỀU | Suy giảm chức năng thận |
| wbc_max | ↑ nguy cơ | -0.10 | không đơn điệu | Viêm, nhiễm trùng |
| lactate_max | ↑ nguy cơ | -0.03 | không đơn điệu | Giảm tưới máu mô |
| creatinine_last | ↑ nguy cơ | -0.07 | không đơn điệu | Suy giảm chức năng thận |
| hemoglobin_min | ↓ nguy cơ | -0.01 | không đơn điệu | Thiếu máu |
| creatinine_min | ↑ nguy cơ | 0.00 | không đơn điệu | Suy giảm chức năng thận |
| albumin_min | ↓ nguy cơ | -0.94 | đúng chiều | Suy dinh dưỡng, viêm |
| hr_max | ↑ nguy cơ | 0.45 | đúng chiều | Nhịp nhanh |
| wbc_last | ↑ nguy cơ | 0.93 | đúng chiều | Viêm, nhiễm trùng |
| rdw_first | ↑ nguy cơ | 0.96 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| rdw_min | ↑ nguy cơ | 0.88 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| rdw_max | ↑ nguy cơ | 0.91 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| rdw_last | ↑ nguy cơ | 0.91 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| troponin_t_first | ↑ nguy cơ | 0.81 | đúng chiều | Tổn thương cơ tim |
| troponin_t_min | ↑ nguy cơ | 0.85 | đúng chiều | Tổn thương cơ tim |
| troponin_t_max | ↑ nguy cơ | 0.68 | đúng chiều | Tổn thương cơ tim |

**Độ trung thực (deletion curve):** che 5 đặc trưng SHAP lớn nhất làm logit đổi 7.1 lần so với che 5 đặc trưng ngẫu nhiên.

![Deletion](figures/deletion_curve.png)

**Vì sao các đặc trưng trên ngược chiều?** Kiểm định 3 giả thuyết (H1 chia điểm giữa các cột cùng họ; H2 tín hiệu xu hướng trong cửa sổ; H3 chưa giải thích được):

| Đặc trưng | ρ biên | ρ tổng cả họ ~ giá trị xấu nhất | ρ khi cố định giá trị xấu nhất | ρ SHAP ~ mức xấu đi | Kết luận | Giải thích |
|---|---|---|---|---|---|---|
| creatinine_first | -0.45 | -0.22 | -0.37 | 0.03 | H3 | Chưa giải thích được bằng dữ liệu; cần bác sĩ xem và thử ràng buộc đơn điệu. |
| creatinine_max | -0.44 | -0.25 | -0.35 | 0.12 | H3 | Chưa giải thích được bằng dữ liệu; cần bác sĩ xem và thử ràng buộc đơn điệu. |
| bicarbonate_first | 0.77 | 0.04 | 0.60 | 0.27 | H2 | Tổng cả họ chưa rõ chiều, nhưng SHAP của bicarbonate_first tăng theo mức xấu đi trong cửa sổ (ρ=+0.27): cột này mã hóa xu hướng thay vì mức tuyệt đối. |
| wbc_first | -0.53 | 0.56 | -0.41 | 0.13 | H1 | Tổng tác động cả họ wbc đúng chiều (ρ=+0.56); chiều ngược của wbc_first là do mô hình chia điểm giữa các cột tương quan (ρ với wbc_max = +0.81), không phải tác động lâm sàng ngược. |
| lactate_last | -0.78 | 0.54 | -0.46 | -0.04 | H1 | Tổng tác động cả họ lactate đúng chiều (ρ=+0.54); chiều ngược của lactate_last là do mô hình chia điểm giữa các cột tương quan (ρ với lactate_max = +0.72), không phải tác động lâm sàng ngược. |

**Thí nghiệm ràng buộc đơn điệu theo y văn** (53 cột bị ép chiều): PR-AUC 0.343 → 0.336 (Δ -0.008, CI95 [-0.011, -0.004], giảm có ý nghĩa: chiều ngược mang thông tin thật).

Giải thích từng ca: hàm `HeartGuardModel.predict()` trả về `explanation.top_features` (đặc trưng, giá trị, SHAP, hướng). Màn hình SHAP ở GĐ6 dùng trực tiếp kết quả này.

## 4. Độ bền khi thiếu dữ liệu

| Thông tin bị che | PR-AUC 0% | 25% | 50% | 100% | Giảm tối đa | O/E khi che 100% |
|---|---|---|---|---|---|---|
| mnar_xet_nghiem_xau | 0.353 | 0.333 | 0.309 | 0.273 | 22.5% | 1.56 |
| omr_ngoai_tru | 0.353 | 0.352 | 0.351 | 0.347 | 1.8% | 0.98 |
| sinh_hieu_icu | 0.353 | 0.352 | 0.351 | 0.350 | 0.9% | 1.02 |
| tat_ca_ngau_nhien | 0.353 | 0.322 | 0.278 | 0.218 | 38.1% | 1.81 |
| top5_shap | 0.353 | 0.327 | 0.312 | 0.278 | 21.2% | 1.41 |
| xet_nghiem_co_ban | 0.353 | 0.325 | 0.312 | 0.268 | 24.1% | 1.51 |
| xet_nghiem_dac_hieu | 0.353 | 0.343 | 0.339 | 0.329 | 6.7% | 1.23 |

Khi che một xét nghiệm, cờ `_missing` cũng được bật, giống như bệnh nhân thật sự không được làm xét nghiệm đó. Hiệu năng được đánh giá trên tập test.

![Robustness](figures/robustness.png)

`mnar_xet_nghiem_xau`: chỉ che giá trị ở phần tư XẤU theo chiều y văn (thiếu phụ thuộc chính giá trị — MNAR). `top5_shap`: che 5 nhóm thông tin quan trọng nhất (lab:rdw, lab:albumin, lab:chloride, lab:wbc, lab:platelet).

**So sánh cách xử lý dữ liệu thiếu** (CV cùng fold, xác suất chưa hiệu chỉnh; cột 'khi che 50%' che ngẫu nhiên mọi nhóm thông tin ở fold đánh giá):

| Cách xử lý | Số đặc trưng | PR-AUC | ROC-AUC | Brier | PR-AUC khi che 50% | O/E khi che 50% |
|---|---|---|---|---|---|---|
| median_co | 146 | 0.343 | 0.803 | 0.0775 | 0.288 | 1.34 |
| median_khong_co | 125 | 0.343 | 0.803 | 0.0775 | 0.290 | 1.33 |
| nan_goc | 146 | 0.348 | 0.804 | 0.0772 | 0.291 | 1.11 |
| mice | 146 | 0.341 | 0.802 | 0.0776 | 0.298 | 1.26 |

## 5. Nhất quán giữa các nhóm bệnh nhân

| Thuộc tính | Nhóm | n | Tử vong 90 ngày | Tỷ lệ | ROC-AUC (CI95) | PR lift | O/E | Độ nhạy | Cảnh báo |
|---|---|---|---|---|---|---|---|---|---|
| TỔNG THỂ | Tất cả | 11,402 | 1,152 | 10.1% | 0.802 | 3.5 | 1.00 | 48.7% |  |
| gioi_tinh | Nam | 5,969 | 621 | 10.4% | 0.809 (0.791–0.830) | 3.6 | 1.01 | 51.0% |  |
| gioi_tinh | Nữ | 5,433 | 531 | 9.8% | 0.792 (0.766–0.817) | 3.4 | 0.99 | 46.0% |  |
| nhom_tuoi | 18-64 | 2,916 | 168 | 5.8% | 0.799 (0.764–0.840) | 4.4 | 1.09 | 25.6% |  |
| nhom_tuoi | 65-79 | 4,396 | 397 | 9.0% | 0.800 (0.774–0.824) | 3.6 | 1.00 | 42.1% |  |
| nhom_tuoi | 80+ | 4,090 | 587 | 14.4% | 0.776 (0.753–0.796) | 2.8 | 0.98 | 59.8% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| giai_doan | 2008 - 2010 | 5,544 | 577 | 10.4% | 0.798 (0.776–0.822) | 3.5 | 1.02 | 48.4% |  |
| giai_doan | 2011 - 2013 | 2,139 | 215 | 10.1% | 0.793 (0.750–0.823) | 3.2 | 1.00 | 47.4% |  |
| giai_doan | 2014 - 2016 | 1,668 | 157 | 9.4% | 0.827 (0.787–0.865) | 3.7 | 0.93 | 51.6% |  |
| giai_doan | 2017 - 2019 | 1,272 | 117 | 9.2% | 0.809 (0.772–0.854) | 3.3 | 0.96 | 52.1% |  |
| giai_doan | 2020 - 2022 | 779 | 86 | 11.0% | 0.789 (0.739–0.846) | 4.1 | 1.06 | 44.2% |  |
| chung_toc | ASIAN | 201 | 24 | 11.9% | 0.813 (0.675–0.928) | 5.1 | 0.97 | 66.7% |  |
| chung_toc | BLACK | 2,064 | 160 | 7.8% | 0.836 (0.795–0.874) | 4.2 | 0.90 | 50.6% |  |
| chung_toc | HISPANIC | 574 | 28 | 4.9% | 0.777 (0.639–0.872) | 5.3 | 0.73 | 32.1% |  |
| chung_toc | OTHER | 465 | 44 | 9.5% | 0.830 (0.767–0.898) | 5.6 | 0.91 | 59.1% |  |
| chung_toc | UNKNOWN | 366 | 28 | 7.7% | 0.783 (0.668–0.868) | 4.0 | 0.71 | 57.1% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| chung_toc | WHITE | 7,732 | 868 | 11.2% | 0.790 (0.770–0.808) | 3.1 | 1.06 | 47.6% |  |
| bao_hiem | Medicaid | 1,364 | 115 | 8.4% | 0.757 (0.711–0.804) | 2.9 | 1.20 | 30.4% |  |
| bao_hiem | Medicare | 8,324 | 926 | 11.1% | 0.802 (0.787–0.820) | 3.3 | 0.97 | 52.6% |  |
| bao_hiem | None | 32 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem | Other | 121 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem | Private | 1,561 | 101 | 6.5% | 0.816 (0.758–0.862) | 5.0 | 1.12 | 33.7% |  |
| phien_ban_icd | ICD10 | 6,028 | 562 | 9.3% | 0.795 (0.774–0.813) | 3.5 | 0.93 | 48.2% |  |
| phien_ban_icd | ICD9 | 5,374 | 590 | 11.0% | 0.808 (0.780–0.832) | 3.5 | 1.07 | 49.2% |  |
| loai_nhap_vien | ELECTIVE | 639 | 26 | 4.1% | 0.895 (0.840–0.936) | 8.6 | 0.97 | 26.9% |  |
| loai_nhap_vien | EMERGENCY | 5,415 | 658 | 12.2% | 0.795 (0.774–0.816) | 3.2 | 1.07 | 51.8% |  |
| loai_nhap_vien | OBSERVATION | 4,221 | 345 | 8.2% | 0.790 (0.762–0.817) | 3.6 | 0.94 | 43.8% |  |
| loai_nhap_vien | URGENT | 1,127 | 123 | 10.9% | 0.784 (0.739–0.819) | 3.0 | 0.86 | 50.4% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| icu_trong_dot | Có ICU | 2,843 | 371 | 13.0% | 0.771 (0.742–0.800) | 2.8 | 0.97 | 56.9% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| icu_trong_dot | Không ICU | 8,559 | 781 | 9.1% | 0.810 (0.792–0.830) | 3.8 | 1.01 | 44.8% |  |
| noi_xuat_vien | FACILITY | 3,330 | 608 | 18.3% | 0.739 (0.716–0.763) | 2.3 | 1.01 | 63.8% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| noi_xuat_vien | HOME | 2,692 | 108 | 4.0% | 0.767 (0.719–0.812) | 4.4 | 1.07 | 14.8% |  |
| noi_xuat_vien | HOME_HEALTH | 3,671 | 341 | 9.3% | 0.762 (0.732–0.793) | 3.1 | 0.98 | 37.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| noi_xuat_vien | OTHER | 162 | 25 | 15.4% | 0.865 (0.785–0.930) | 3.1 | 1.29 | 64.0% |  |
| noi_xuat_vien | UNKNOWN | 1,547 | 70 | 4.5% | 0.813 (0.768–0.859) | 3.9 | 0.86 | 21.4% |  |
| suy_tim_chinh | Chẩn đoán chính | 2,116 | 205 | 9.7% | 0.809 (0.781–0.835) | 3.8 | 0.92 | 54.6% |  |
| suy_tim_chinh | Chẩn đoán phụ | 9,286 | 947 | 10.2% | 0.800 (0.782–0.818) | 3.4 | 1.02 | 47.4% |  |
| co_ntprobnp | Có NT-proBNP | 3,946 | 428 | 10.8% | 0.803 (0.782–0.826) | 3.4 | 0.97 | 54.7% |  |
| co_ntprobnp | Không có | 7,456 | 724 | 9.7% | 0.800 (0.782–0.820) | 3.5 | 1.02 | 45.2% |  |
| gioi_x_tuoi | Nam × 18-64 | 1,816 | 93 | 5.1% | 0.796 (0.740–0.847) | 4.8 | 0.98 | 23.7% |  |
| gioi_x_tuoi | Nam × 65-79 | 2,369 | 238 | 10.0% | 0.793 (0.754–0.829) | 3.3 | 1.01 | 45.8% |  |
| gioi_x_tuoi | Nam × 80+ | 1,784 | 290 | 16.3% | 0.784 (0.749–0.816) | 2.7 | 1.02 | 64.1% |  |
| gioi_x_tuoi | Nữ × 18-64 | 1,100 | 75 | 6.8% | 0.803 (0.750–0.852) | 4.1 | 1.28 | 28.0% |  |
| gioi_x_tuoi | Nữ × 65-79 | 2,027 | 159 | 7.8% | 0.805 (0.769–0.839) | 3.9 | 0.98 | 36.5% |  |
| gioi_x_tuoi | Nữ × 80+ | 2,306 | 297 | 12.9% | 0.765 (0.742–0.795) | 2.8 | 0.94 | 55.6% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | Medicaid × Có ICU | 365 | 46 | 12.6% | 0.685 (0.576–0.776) | 2.0 | 1.37 | 34.8% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể); mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| bao_hiem_x_icu | Medicaid × Không ICU | 999 | 69 | 6.9% | 0.783 (0.725–0.841) | 3.7 | 1.12 | 27.5% |  |
| bao_hiem_x_icu | Medicare × Có ICU | 1,997 | 290 | 14.5% | 0.766 (0.734–0.794) | 2.7 | 0.94 | 61.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | Medicare × Không ICU | 6,327 | 636 | 10.1% | 0.812 (0.792–0.831) | 3.6 | 0.98 | 48.7% |  |
| bao_hiem_x_icu | None × Có ICU | 15 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | None × Không ICU | 17 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | Other × Có ICU | 36 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | Other × Không ICU | 85 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | Private × Có ICU | 430 | 31 | 7.2% | 0.843 (0.759–0.926) | 5.5 | 0.90 | 48.4% |  |
| bao_hiem_x_icu | Private × Không ICU | 1,131 | 70 | 6.2% | 0.809 (0.751–0.863) | 4.9 | 1.26 | 27.1% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| muc_thieu_du_lieu | Thiếu nhiều | 3,801 | 263 | 6.9% | 0.813 (0.788–0.841) | 3.9 | 0.99 | 31.9% |  |
| muc_thieu_du_lieu | Thiếu vừa | 3,800 | 359 | 9.4% | 0.780 (0.754–0.805) | 3.5 | 0.97 | 46.5% |  |
| muc_thieu_du_lieu | Thiếu ít | 3,801 | 530 | 13.9% | 0.790 (0.765–0.813) | 2.9 | 1.03 | 58.5% |  |

**Chênh lệch lớn nhất trong từng thuộc tính** (recall gap là equal opportunity, FPR gap là một phần của equalized odds):

| Thuộc tính | ROC gap | Recall gap | FPR gap | O/E min–max | Nhóm ROC thấp nhất |
|---|---|---|---|---|---|
| bao_hiem | 0.059 | 0.222 | 0.101 | 0.97–1.20 | Medicaid |
| bao_hiem_x_icu | 0.158 | 0.339 | 0.206 | 0.90–1.37 | Medicaid × Có ICU |
| chung_toc | 0.060 | 0.345 | 0.115 | 0.71–1.06 | HISPANIC |
| co_ntprobnp | 0.003 | 0.095 | 0.038 | 0.97–1.02 | Không có |
| giai_doan | 0.039 | 0.080 | 0.017 | 0.93–1.06 | 2020 - 2022 |
| gioi_tinh | 0.017 | 0.051 | 0.007 | 0.99–1.01 | Nữ |
| gioi_x_tuoi | 0.039 | 0.405 | 0.209 | 0.94–1.28 | Nữ × 80+ |
| icu_trong_dot | 0.039 | 0.121 | 0.098 | 0.97–1.01 | Có ICU |
| loai_nhap_vien | 0.111 | 0.249 | 0.172 | 0.86–1.07 | URGENT |
| muc_thieu_du_lieu | 0.033 | 0.266 | 0.120 | 0.97–1.03 | Thiếu vừa |
| nhom_tuoi | 0.024 | 0.342 | 0.182 | 0.98–1.09 | 80+ |
| noi_xuat_vien | 0.126 | 0.492 | 0.289 | 0.86–1.29 | FACILITY |
| phien_ban_icd | 0.013 | 0.009 | 0.006 | 0.93–1.07 | ICD10 |
| suy_tim_chinh | 0.009 | 0.072 | 0.012 | 0.92–1.02 | Chẩn đoán phụ |

`chung_toc` và `bao_hiem` chỉ dùng để đánh giá công bằng, không phải đầu vào của mô hình.


**Hiệu chỉnh đa so sánh** (51 nhóm đủ ca, mỗi nhóm 2 kiểm định: ROC-AUC so với phần còn lại theo Hanley–McNeil; O − E theo Poisson-nhị thức):

| Kiểm định | p < 0.05 (thô) | Sau Holm (FWER) | Sau BH (FDR) | Còn ý nghĩa sau Holm |
|---|---|---|---|---|
| ROC-AUC khác phần còn lại | 8 | 0 | 0 | không có |
| lệch hiệu chuẩn (O ≠ E) | 7 | 0 | 0 | không có |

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
| icu_trong_dot | Dữ liệu: như trên cho bài toán lúc xuất viện |
| noi_xuat_vien | Lâm sàng: ra viện về cơ sở chăm sóc khác có nguy cơ tái nhập/tử vong 90 ngày cao hơn |
| suy_tim_chinh | Cohort: suy tim là lý do nhập viện chính hay chỉ là bệnh kèm |
| co_ntprobnp | Dữ liệu: dấu ấn sinh học quan trọng nhất của suy tim nhưng thiếu 68.9% |
| muc_thieu_du_lieu | Độ tin cậy: hiệu năng ở ca thiếu nhiều dữ liệu |
| gioi_x_tuoi | Giao nhau: chênh lệch ẩn ở giao điểm giới × tuổi |
| bao_hiem_x_icu | Giao nhau: kinh tế – xã hội × mức độ nặng |

![Subgroup](figures/subgroup_roc.png)

## 6. Drift dữ liệu và drift mô hình (theo lô)

Giai đoạn tham chiếu: `2008 - 2010`. Ngưỡng PSI: < 0.10 ổn định, 0.10–0.25 vừa, > 0.25 lớn.

| Giai đoạn | n | Tỷ lệ tử vong 90 ngày | Dự đoán TB | O/E | % đặc trưng PSI>0.25 | PSI điểm | Trạng thái | Đặc trưng drift nhất |
|---|---|---|---|---|---|---|---|---|
| 2008 - 2010 | 30,817 | 10.0% | 9.9% | 1.00 | 0.0% | 0.000 | ỔN ĐỊNH | age (0.00), gender_male (0.00), admission_type_group (0.00) |
| 2011 - 2013 | 12,143 | 10.1% | 9.8% | 1.03 | 0.0% | 0.002 | ỔN ĐỊNH | n_prior_hf_adm (0.14), n_prior_adm_365d (0.13), admission_location_group (0.09) |
| 2014 - 2016 | 9,673 | 9.9% | 10.3% | 0.97 | 2.1% | 0.003 | ỔN ĐỊNH | admission_location_group (0.30), admission_type_group (0.28), n_prior_hf_adm (0.25) |
| 2017 - 2019 | 7,268 | 9.6% | 10.3% | 0.93 | 4.8% | 0.004 | THEO DÕI | admission_location_group (1.66), n_prior_hf_adm (0.56), admission_type_group (0.42) |
| 2020 - 2022 | 3,982 | 11.5% | 10.4% | 1.10 | 16.4% | 0.008 | CẢNH BÁO | admission_location_group (5.92), n_prior_hf_adm (1.56), days_since_last_discharge (1.35) |

**Ngưỡng có căn cứ:** bootstrap 50 lần hai mẫu cỡ 3,982 ngay trong lô tham chiếu (không có drift) → ngưỡng PSI phân vị 99% trung vị 0.009.

| Giai đoạn | Số đặc trưng vượt ngưỡng null | AUC bộ phân loại miền | Khác nhiều nhất |
|---|---|---|---|
| 2008 - 2010 | 0 (0.0%) | tham chiếu |  |
| 2011 - 2013 | 70 (47.9%) | 0.741 | n_prior_hf_adm, admission_location_group, days_since_last_discharge |
| 2014 - 2016 | 104 (71.2%) | 0.876 | admission_location_group, n_prior_hf_adm, admission_type_group |
| 2017 - 2019 | 109 (74.7%) | 0.959 | admission_location_group, n_prior_hf_adm, days_since_last_discharge |
| 2020 - 2022 | 116 (79.5%) | 0.990 | admission_location_group, first_admission, omr_weight_last |

Bộ phân loại miền: AUC ≈ 0.5 nghĩa là không phân biệt được lô mới với lô tham chiếu (không drift); AUC càng cao, dữ liệu càng khác.

**Drift mã hóa ICD-9 → ICD-10:** chênh lệch tỷ lệ cờ bệnh nền lớn nhất giữa các nhóm phiên bản ICD: hx_stroke (+0.435), hx_afib (+0.382), hx_hypertension (+0.348), hx_prior_mi (+0.276), hx_copd (+0.224).

**Drift thật hay do cách ghi dữ liệu?** Đặc trưng tiền sử đếm trên toàn bộ quá khứ có trong cơ sở dữ liệu, nên lô sau có cửa sổ nhìn lại dài hơn. Thay đổi trung bình từ lô đầu đến lô cuối: n_prior_hf_adm -87%, days_since_last_discharge -65%, first_admission +336%, n_prior_adm_365d -71% → **không ủng hộ giả thuyết cửa sổ nhìn lại (hai nhóm thay đổi tương đương): drift tiền sử là thật**.

| Giai đoạn | AUC miền (đủ đặc trưng) | Bỏ tiền sử không giới hạn | Bỏ thêm mã hành chính + ICD |
|---|---|---|---|
| 2011 - 2013 | 0.741 | 0.727 | 0.707 |
| 2014 - 2016 | 0.876 | 0.851 | 0.813 |
| 2017 - 2019 | 0.959 | 0.943 | 0.910 |
| 2020 - 2022 | 0.990 | 0.983 | 0.959 |

AUC còn lại ở cột cuối là drift của chính bệnh nhân, xét nghiệm, sinh hiệu — phần đáng lo cho mô hình.

**Đổi cách mã hóa `admission_location_group`:** giá trị mới xuất hiện —, biến mất ['EMERGENCY_ROOM'] → PSI rất lớn của biến này là do đổi danh mục, không phải bệnh nhân.


**Drift mô hình:** huấn luyện trên 2008 - 2010, 2011 - 2013 (PR-AUC CV nội bộ 0.349), rồi đánh giá trên các giai đoạn sau:

| Giai đoạn | n | Tỷ lệ | ROC-AUC | PR-AUC | PR lift | ECE | O/E | O/E sau hiệu chỉnh lại |
|---|---|---|---|---|---|---|---|---|
| 2014 - 2016 | 9,673 | 9.9% | 0.800 | 0.318 | 3.2 | 0.0102 | 0.95 | 0.94 |
| 2017 - 2019 | 7,268 | 9.6% | 0.794 | 0.313 | 3.2 | 0.0103 | 0.92 | 1.00 |
| 2020 - 2022 | 3,982 | 11.5% | 0.801 | 0.387 | 3.4 | 0.0094 | 1.07 | 0.86 |

Biện pháp xử lý khi phát hiện drift: cập nhật lại intercept trên một nửa số bệnh nhân của giai đoạn mới, rồi đánh giá trên nửa còn lại. Cách này không cần huấn luyện lại mô hình.

**Drift giải thích:** so thứ hạng SHAP của mô hình huấn luyện riêng từng giai đoạn với giai đoạn `2008 - 2010`: 2011 - 2013 ρ=0.77; 2014 - 2016 ρ=0.80; 2017 - 2019 ρ=0.69; 2020 - 2022 ρ=0.68.

![Drift](figures/drift.png) ![PSI](figures/drift_psi.png)

### 6b. Phát hiện drift rồi làm gì: so 3 chiến lược bảo trì

Huấn luyện ban đầu trên 2008 - 2010, 2011 - 2013. Khi đánh giá mỗi lô chỉ dùng nhãn của các lô trước đó.

| Giai đoạn | Chiến lược | PR-AUC | ROC-AUC | O/E | ECE |
|---|---|---|---|---|---|
| 2014 - 2016 | static | 0.318 | 0.800 | 0.94 | 0.0415 |
| 2014 - 2016 | recalibrate | 0.318 | 0.800 | 0.94 | 0.0415 |
| 2014 - 2016 | retrain | 0.318 | 0.800 | 0.94 | 0.0415 |
| 2017 - 2019 | static | 0.313 | 0.794 | 0.92 | 0.0462 |
| 2017 - 2019 | recalibrate | 0.313 | 0.794 | 0.97 | 0.0446 |
| 2017 - 2019 | retrain | 0.319 | 0.795 | 0.93 | 0.0430 |
| 2020 - 2022 | static | 0.387 | 0.801 | 1.06 | 0.0401 |
| 2020 - 2022 | recalibrate | 0.387 | 0.801 | 1.13 | 0.0405 |
| 2020 - 2022 | retrain | 0.394 | 0.804 | 1.12 | 0.0367 |

![Bảo trì](figures/maintenance.png)

## 7. Quy trình xem xét thủ công

Đánh giá trên tập test: **62.0%** số ca vào hàng đợi; hàng đợi bắt được **91.9%** số ca tử vong 90 ngày. Tỷ lệ tử vong 90 ngày trong hàng đợi là 15.0%, ngoài hàng đợi là 2.1%.

| Lý do | % ca | Tỷ lệ tử vong 90 ngày trong nhóm |
|---|---|---|
| HIGH_RISK | 15.1% | 32.0% |
| NEAR_THRESHOLD | 6.9% | 18.4% |
| LOW_CONFIDENCE | 7.4% | 35.1% |
| CONFORMAL_AMBIGUOUS | 43.1% | 10.9% |
| MISSING_KEY_LAB | 3.1% | 3.4% |
| HIGH_MISSINGNESS | 3.4% | 2.9% |
| OUT_OF_RANGE | 0.0% | – |
| OUT_OF_DISTRIBUTION | 8.4% | 18.5% |

Ưu tiên: 1 = HIGH_RISK, 2 = NEAR_THRESHOLD/LOW_CONFIDENCE, 3 = chỉ do chất lượng dữ liệu. Trạng thái review là PENDING → IN_REVIEW → REVIEWED | ESCALATED (`contracts/api_contract.md`). LOW_CONFIDENCE dùng độ lệch chuẩn giữa 5 mô hình fold. Ngưỡng này lấy theo phân vị trên dữ liệu phát triển, mà mỗi dòng ở đó đã được 4/5 mô hình nhìn thấy, nên tỷ lệ cờ thực tế trên dữ liệu mới cao hơn dự kiến; số đo trên test phản ánh đúng hơn.

**Luật "độ tin cậy thấp" có bắt đúng ca khó không?**

| Nhóm | n | % ca | Tỷ lệ dương | Brier | ROC-AUC | ECE |
|---|---|---|---|---|---|---|
| Bị gắn cờ tin cậy thấp | 6,332 | 55.5% | 13.5% | 0.1036 | 0.734 | 0.0091 |
| Còn lại | 5,070 | 44.5% | 5.8% | 0.0455 | 0.839 | 0.0098 |

Brier chuẩn hóa nhóm bị gắn cờ / nhóm còn lại = 1.07 (> 1 nghĩa là mô hình thật sự kém hơn ở nhóm bị gắn cờ, luật có tác dụng).

**Ngưỡng HIGH_RISK của hàng đợi:** 0.195 theo phân vị 85% (giới hạn năng lực review 15% số ca).

**Từng lý do độ tin cậy thấp, xét riêng** (Brier chuẩn hóa nhóm cờ / phần còn lại; > 1 = lý do có tác dụng):

| Lý do | % ca | Tỷ lệ dương | ROC-AUC nhóm cờ | ROC-AUC còn lại | Brier chuẩn hóa | Có tác dụng? |
|---|---|---|---|---|---|---|
| LOW_CONFIDENCE | 7.4% | 35.1% | 0.666 | 0.778 | 1.01 | có |
| NEAR_THRESHOLD | 6.9% | 18.4% | 0.481 | 0.811 | 1.19 | có |
| MISSING_KEY_LAB | 3.1% | 3.4% | 0.782 | 0.800 | 1.15 | có |
| HIGH_MISSINGNESS | 3.4% | 2.9% | 0.773 | 0.800 | 1.16 | có |
| OUT_OF_RANGE | 0.0% | – | – | – | – | không đủ dữ liệu |
| OUT_OF_DISTRIBUTION | 8.4% | 18.5% | 0.834 | 0.791 | 0.88 | KHÔNG |
| CONFORMAL_AMBIGUOUS | 43.1% | 10.9% | 0.630 | 0.872 | 1.30 | có |

**Conformal Mondrian (α = 0.10):** độ phủ thực tế lớp 0 = 89.7%, lớp 1 = 91.1% (mục tiêu ≥ 90.0%, đo trên test). Tập {0, 1} (mô hình không loại được lớp nào): 43.1% số ca, vùng xác suất [0.047, 0.207]; tập rỗng 0.0%.

**Hàng đợi theo năng lực review** (xếp theo ưu tiên rồi xác suất; chỉ xem được x% số ca):

| Năng lực | Số ca xem | % ca dương bắt được | Tỷ lệ dương trong phần xem | Ngoài phần xem | Ca có cờ nhưng không kịp xem |
|---|---|---|---|---|---|
| 5.0% | 570 | 23.3% | 47.0% | 8.2% | 6,498 |
| 10.0% | 1,140 | 36.4% | 36.8% | 7.1% | 5,928 |
| 15.0% | 1,710 | 47.6% | 32.0% | 6.2% | 5,358 |
| 20.0% | 2,280 | 56.8% | 28.7% | 5.5% | 4,788 |

![Risk–coverage](figures/risk_coverage.png)

## 7b. Phân tích độ nhạy của thiết kế bài toán

| Mã | Câu hỏi | n | Tỷ lệ dương | PR-AUC | PR lift | ROC-AUC | O/E | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| C0 | Toàn bộ tập phát triển (mốc so sánh) | 63,883 | 10.0% | 0.343 | 3.4 | 0.803 | 1.00 |  |
| C2 | Chỉ ca đã có chẩn đoán suy tim từ lần nhập viện trước (suy tim đã biết lúc vào viện) | 39,364 | 10.6% | 0.350 | 3.3 | 0.798 | 1.00 | Cohort chọn bằng ICD lúc xuất viện; tập con này không phụ thuộc thông tin đó |
| C3 | Chỉ lượt nhập viện đầu tiên của mỗi bệnh nhân (các dòng độc lập) | 24,526 | 9.1% | 0.329 | 3.6 | 0.811 | 0.99 |  |
| C5 | Bỏ số lần xét nghiệm và mọi cờ _missing (mô hình có học hành vi bệnh viện không?) | 63,883 | 10.0% | 0.342 | 3.4 | 0.802 | 1.01 | bỏ 22 cột; xác suất chưa hiệu chỉnh nên chỉ so PR/ROC-AUC |
| C4 | Tính xuất viện về hospice là tử vong 90 ngày (P1') | – | – | – | – | – | – | Gold riêng với nhãn data_spark.labels --hospice-as-death (run_batch.sh C4); kết quả ở results/trust/p1_c4/ |
| C6 | Bỏ phép đo có storetime NULL | – | – | – | – | – | – | chạy data_spark.features --drop-null-storetime → Gold riêng, rồi chạy lại ml.trust.run và so PR-AUC |

## 8. Kết quả trên tập test (mở một lần)

> Lần mở BỔ SUNG (chỉ thêm phân tích, cùng mô hình đã chốt): PR-AUC test lần đầu 0.353, lần này 0.353 (lệch 0.0000).

Test: 11,402 lượt nhập viện, 4,329 bệnh nhân, 1,152 ca tử vong 90 ngày. CI 95% bootstrap theo bệnh nhân.

| Mô hình | PR-AUC | ROC-AUC | F1 | Brier | ECE | Slope | O/E | Độ nhạy | PPV |
|---|---|---|---|---|---|---|---|---|---|
| **XGBoost** | 0.353 (0.320–0.387) | 0.802 (0.783–0.817) | 0.385 (0.359–0.411) | 0.0777 (0.0730–0.0830) | 0.0057 | 1.01 | 1.00 | 48.7% | 31.8% |
| LightGBM | 0.332 (0.302–0.365) | 0.798 (0.781–0.814) | 0.379 (0.354–0.403) | 0.0784 (0.0737–0.0836) | 0.0058 | 1.01 | 1.00 | 52.2% | 29.8% |
| LogisticRegression | 0.302 (0.274–0.334) | 0.783 (0.764–0.799) | 0.355 (0.328–0.380) | 0.0802 (0.0753–0.0856) | 0.0047 | 0.96 | 0.99 | 47.1% | 28.4% |

Ma trận nhầm lẫn của XGBoost tại ngưỡng HIGH 0.192: TP 561, FP 1,205, FN 591, TN 9,045. Hiệu chỉnh: Brier chưa hiệu chỉnh 0.0777 → đã hiệu chỉnh 0.0777.

Tỷ lệ tử vong 90 ngày theo mức nguy cơ trên test: LOW 3.3%, MEDIUM 12.6%, HIGH 31.8%

## 9. Gói mô hình

`p3-xgboost-20261212-f4920db`, gồm model + calibrator + 5 mô hình fold + ngưỡng + luật review + tham chiếu drift + SHA256SUMS. Gói nằm cục bộ ở `artifacts/models/p3/p3-xgboost-20261212-f4920db/`, và đã tải lên `s3://hg-mimic-8057/model-artifacts/p3/p3-xgboost-20261212-f4920db/`. GĐ6 nạp gói bằng `trustworthy_ai.bundle.HeartGuardModel`.
