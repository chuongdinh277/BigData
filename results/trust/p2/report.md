# Báo cáo độ tin cậy và chọn mô hình — P2 — tái nhập viện 30 ngày (mốc xuất viện) (dữ liệu v1_1)

Run `20261212T171737Z` · commit `f4920db` · split sha256 `77d81c8fb6c2…` · **dữ liệu thật** · mô hình `p2-lightgbm-20261212-f4920db`

> Chỉ số liệu tổng hợp; ô có số ca < 10 được che. Mọi phân tích trước mục 8 chỉ dùng train+validation (dự đoán out-of-fold), tập test chỉ mở ở mục 8.

Tập phát triển (train+validation): 61,712 lượt nhập viện, 23,689 bệnh nhân, 15,099 ca tái nhập viện; 146 đặc trưng.

## 1. Chọn mô hình bằng CV 5 fold theo bệnh nhân

Ở GĐ4, Optuna chọn tham số và báo điểm trên cùng tập validation nên điểm bị lạc quan. Ở đây mỗi ứng viên giữ nguyên tham số tốt nhất của GĐ4, rồi được đánh giá lại bằng CV theo bệnh nhân.

| Mô hình | PR-AUC | ROC-AUC | Brier | Mô hình chọn hơn (PR-AUC, theo fold) | Giây |
|---|---|---|---|---|---|
| XGBoost | 0.426 ± 0.008 | 0.680 ± 0.007 | 0.1689 | +0.000 ± 0.001 | 25 |
| **LightGBM** | 0.426 ± 0.008 | 0.680 ± 0.008 | 0.1689 | – | 13 |
| LogisticRegression | 0.419 ± 0.007 | 0.674 ± 0.006 | 0.1700 | +0.007 ± 0.002 | 47 |

**Chọn: LightGBM** (nhóm chỉ định bằng `--model`; mô hình có PR-AUC CV cao nhất là LightGBM). Nếu chênh lệch nhỏ hơn độ lệch chuẩn giữa các fold, thì nói đúng là các mô hình **ngang nhau**.

![CV](figures/cv_pr_auc.png)

**So sánh có ý nghĩa thống kê** (bootstrap ghép cặp theo bệnh nhân trên dự đoán ngoài fold, LightGBM trừ mô hình khác):

| So với | ΔPR-AUC [CI95] | ΔROC-AUC [CI95] | ΔBrier [CI95] | Khác có ý nghĩa? |
|---|---|---|---|---|
| XGBoost | -0.000 [-0.002, +0.001] | -0.000 [-0.001, +0.001] | +0.0000 [-0.0001, +0.0002] | không |
| LogisticRegression | +0.007 [+0.003, +0.011] | +0.006 [+0.004, +0.008] | -0.0011 [-0.0015, -0.0007] | có |

**Khuyến nghị theo luật đặt trước:** LightGBM hơn Logistic Regression có ý nghĩa (ΔPR-AUC +0.007, CI95 [+0.003, +0.011]) → giữ LightGBM.

### 1b. So với mốc sàn và thang điểm lâm sàng

| Mốc | n | Phủ | ROC-AUC | PR-AUC | PR lift | Mô hình trên cùng tập con |
|---|---|---|---|---|---|---|
| Dummy (tỷ lệ nền) | 61,712 | 100.0% | 0.500 | 0.245 | 1.0 |  |
| HOSPITAL (5/7 biến) | 54,622 | 88.5% | 0.643 | 0.365 | 1.5 | LightGBM: ROC 0.680 · PR 0.431 |
| LACE (xấp xỉ) | 61,712 | 100.0% | 0.607 | 0.320 | 1.3 | LightGBM: ROC 0.680 · PR 0.426 |

Thang điểm lâm sàng là bản xấp xỉ dựng từ cột có trong Gold (xem `ml/baselines.py`), so sánh trên đúng tập con mà thang điểm tính được.

### 1c. Learning curve

| % bệnh nhân train | Số dòng train TB | PR-AUC | ROC-AUC |
|---|---|---|---|
| 5% | 2,440 | 0.381 | 0.648 |
| 10% | 4,973 | 0.400 | 0.663 |
| 25% | 12,215 | 0.412 | 0.672 |
| 50% | 24,814 | 0.419 | 0.675 |
| 100% | 49,370 | 0.426 | 0.680 |

![Learning curve](figures/learning_curve.png)

## 2. Hiệu chỉnh xác suất và ngưỡng

| Phương pháp | Brier | ECE | Slope | O/E | PR-AUC |
|---|---|---|---|---|---|
| none ✅ | 0.16891 | 0.0045 | 1.02 | 1.00 | 0.426 |
| platt | 0.16892 | 0.0032 | 1.00 | 1.00 | 0.425 |
| isotonic | 0.16901 | 0.0035 | 0.98 | 1.00 | 0.421 |

Các phương pháp được so sánh bằng CV trên dự đoán out-of-fold, rồi chọn theo Brier. Slope gần 1 và O/E gần 1 nghĩa là xác suất sát thực tế.

| Mức | Ngưỡng xác suất (đã hiệu chỉnh) | Độ nhạy | PPV | % ca bị xếp ≥ mức |
|---|---|---|---|---|
| MEDIUM | 0.178 | 80.0% | 30.6% | 63.9% |
| HIGH (tối đa F1) | 0.225 | 64.5% | 35.1% | 45.0% |

Tỷ lệ tái nhập viện thực tế theo mức nguy cơ (out-of-fold): LOW 13.6%, MEDIUM 20.0%, HIGH 35.1%

![Reliability](figures/reliability.png)

### 2b. Lợi ích lâm sàng (Decision Curve Analysis) và bảng điểm cắt

Mô hình có lợi ích ròng cao hơn cả "theo dõi tất cả" và "không theo dõi ai" trong khoảng ngưỡng **0.07–0.60** (92.9% khoảng khảo sát).

| Ngưỡng | % cảnh báo | Độ nhạy | PPV | Số ca cần xem / 1 ca đúng |
|---|---|---|---|---|
| 0.05 | 100.0% | 100.0% | 24.6% | 4.1 |
| 0.10 | 97.5% | 99.4% | 25.1% | 4.0 |
| 0.15 | 76.0% | 89.5% | 29.0% | 3.4 |
| 0.20 | 54.1% | 72.7% | 33.1% | 3.0 |
| 0.30 | 24.0% | 41.5% | 42.5% | 2.4 |
| 0.40 | 10.4% | 20.5% | 48.6% | 2.1 |
| 0.50 | 4.5% | 10.6% | 57.6% | 1.7 |

![DCA](figures/decision_curve.png)

## 3. Giải thích mô hình (SHAP)

Phương pháp: **TreeSHAP** (TreeSHAP chính xác do XGBoost/LightGBM tính), tính trên mẫu 5,000 ca. Kiểm tra cộng tính: sai số lớn nhất |base + ΣSHAP − logit(p)| = 9.77e-15.

Độ ổn định giữa mô hình cuối và 5 mô hình fold: Spearman thứ hạng trung bình 0.941 (thấp nhất 0.933), Jaccard top-20 0.870.

| # | Đặc trưng | mean |SHAP| | Hướng |
|---|---|---|---|
| 1 | n_prior_adm_365d | 0.2521 | giá trị cao → nguy cơ cao |
| 2 | days_since_last_discharge | 0.1531 | giá trị cao → nguy cơ thấp |
| 3 | n_prior_hf_adm | 0.0470 | giá trị cao → nguy cơ cao |
| 4 | los_days | 0.0407 | giá trị cao → nguy cơ cao |
| 5 | bun_max | 0.0406 | giá trị cao → nguy cơ cao |
| 6 | rdw_max | 0.0398 | giá trị cao → nguy cơ cao |
| 7 | admission_location_group | 0.0291 |  |
| 8 | sodium_min | 0.0286 | giá trị cao → nguy cơ thấp |
| 9 | wbc_last | 0.0268 | giá trị cao → nguy cơ cao |
| 10 | bun_last | 0.0261 | giá trị cao → nguy cơ cao |
| 11 | hematocrit_last | 0.0252 | giá trị cao → nguy cơ thấp |
| 12 | admission_type_group | 0.0240 |  |
| 13 | sodium_last | 0.0231 | giá trị cao → nguy cơ thấp |
| 14 | rdw_last | 0.0222 | giá trị cao → nguy cơ cao |
| 15 | omr_sbp_last | 0.0209 | giá trị cao → nguy cơ thấp |

![SHAP](figures/shap_top20.png) ![Nhóm](figures/shap_families.png)

**Hợp lý lâm sàng:** 40/53 đặc trưng có chiều tác động đúng y văn; ngược chiều: bicarbonate_first, wbc_first, troponin_t_last (cần giải thích).

| Đặc trưng | Kỳ vọng | Spearman giá trị~SHAP | Kết luận | Lý do lâm sàng |
|---|---|---|---|---|
| bicarbonate_first | ↓ nguy cơ | 0.87 | NGƯỢC CHIỀU | Toan chuyển hóa |
| wbc_first | ↑ nguy cơ | -0.60 | NGƯỢC CHIỀU | Viêm, nhiễm trùng |
| troponin_t_last | ↑ nguy cơ | -0.26 | NGƯỢC CHIỀU | Tổn thương cơ tim |
| troponin_t_max | ↑ nguy cơ | 0.12 | không đơn điệu | Tổn thương cơ tim |
| hemoglobin_max | ↓ nguy cơ | -0.05 | không đơn điệu | Thiếu máu |
| sbp_min | ↓ nguy cơ | -0.14 | không đơn điệu | Huyết áp tâm thu thấp, nguy cơ sốc tim |
| hemoglobin_first | ↓ nguy cơ | -0.12 | không đơn điệu | Thiếu máu |
| anion_gap_min | ↑ nguy cơ | 0.02 | không đơn điệu | Toan chuyển hóa |
| bicarbonate_last | ↓ nguy cơ | -0.12 | không đơn điệu | Toan chuyển hóa |
| wbc_min | ↑ nguy cơ | 0.20 | không đơn điệu | Viêm, nhiễm trùng |
| creatinine_first | ↑ nguy cơ | 0.07 | không đơn điệu | Suy giảm chức năng thận |
| creatinine_min | ↑ nguy cơ | -0.14 | không đơn điệu | Suy giảm chức năng thận |
| bun_first | ↑ nguy cơ | -0.16 | không đơn điệu | Hội chứng tim–thận |
| wbc_last | ↑ nguy cơ | 0.90 | đúng chiều | Viêm, nhiễm trùng |
| hr_max | ↑ nguy cơ | 0.40 | đúng chiều | Nhịp nhanh |
| hr_mean | ↑ nguy cơ | 0.44 | đúng chiều | Nhịp nhanh |
| albumin_last | ↓ nguy cơ | -0.52 | đúng chiều | Suy dinh dưỡng, viêm |
| rdw_first | ↑ nguy cơ | 0.85 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| rdw_min | ↑ nguy cơ | 0.62 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| albumin_max | ↓ nguy cơ | -0.53 | đúng chiều | Suy dinh dưỡng, viêm |

**Độ trung thực (deletion curve):** che 5 đặc trưng SHAP lớn nhất làm logit đổi 11.6 lần so với che 5 đặc trưng ngẫu nhiên.

![Deletion](figures/deletion_curve.png)

**Vì sao các đặc trưng trên ngược chiều?** Kiểm định 3 giả thuyết (H1 chia điểm giữa các cột cùng họ; H2 tín hiệu xu hướng trong cửa sổ; H3 chưa giải thích được):

| Đặc trưng | ρ biên | ρ tổng cả họ ~ giá trị xấu nhất | ρ khi cố định giá trị xấu nhất | ρ SHAP ~ mức xấu đi | Kết luận | Giải thích |
|---|---|---|---|---|---|---|
| bicarbonate_first | 0.87 | -0.06 | 0.72 | 0.32 | H2 | Tổng cả họ chưa rõ chiều, nhưng SHAP của bicarbonate_first tăng theo mức xấu đi trong cửa sổ (ρ=+0.32): cột này mã hóa xu hướng thay vì mức tuyệt đối. |
| wbc_first | -0.60 | 0.43 | -0.44 | 0.06 | H1 | Tổng tác động cả họ wbc đúng chiều (ρ=+0.43); chiều ngược của wbc_first là do mô hình chia điểm giữa các cột tương quan (ρ với wbc_max = +0.83), không phải tác động lâm sàng ngược. |
| troponin_t_last | -0.26 | 0.54 | -0.16 | 0.06 | H1 | Tổng tác động cả họ troponin_t đúng chiều (ρ=+0.54); chiều ngược của troponin_t_last là do mô hình chia điểm giữa các cột tương quan (ρ với troponin_t_max = +0.96), không phải tác động lâm sàng ngược. |

**Thí nghiệm ràng buộc đơn điệu theo y văn** (53 cột bị ép chiều): PR-AUC 0.426 → 0.425 (Δ -0.001, CI95 [-0.002, +0.001], không mất hiệu năng có ý nghĩa: có thể triển khai bản ràng buộc để lời giải thích luôn đúng chiều y văn).

Giải thích từng ca: hàm `HeartGuardModel.predict()` trả về `explanation.top_features` (đặc trưng, giá trị, SHAP, hướng). Màn hình SHAP ở GĐ6 dùng trực tiếp kết quả này.

## 4. Độ bền khi thiếu dữ liệu

| Thông tin bị che | PR-AUC 0% | 25% | 50% | 100% | Giảm tối đa | O/E khi che 100% |
|---|---|---|---|---|---|---|
| mnar_xet_nghiem_xau | 0.415 | 0.413 | 0.412 | 0.407 | 2.0% | 1.17 |
| omr_ngoai_tru | 0.415 | 0.415 | 0.415 | 0.414 | 0.2% | 1.04 |
| sinh_hieu_icu | 0.415 | 0.415 | 0.415 | 0.415 | 0.1% | 1.02 |
| tat_ca_ngau_nhien | 0.415 | 0.410 | 0.408 | 0.393 | 5.3% | 1.27 |
| top5_shap | 0.415 | 0.412 | 0.411 | 0.406 | 2.1% | 1.14 |
| xet_nghiem_co_ban | 0.415 | 0.413 | 0.409 | 0.400 | 3.5% | 1.22 |
| xet_nghiem_dac_hieu | 0.415 | 0.414 | 0.414 | 0.413 | 0.5% | 1.07 |

Khi che một xét nghiệm, cờ `_missing` cũng được bật, giống như bệnh nhân thật sự không được làm xét nghiệm đó. Hiệu năng được đánh giá trên tập test.

![Robustness](figures/robustness.png)

`mnar_xet_nghiem_xau`: chỉ che giá trị ở phần tư XẤU theo chiều y văn (thiếu phụ thuộc chính giá trị — MNAR). `top5_shap`: che 5 nhóm thông tin quan trọng nhất (lab:bun, lab:rdw, lab:sodium, lab:hematocrit, lab:wbc).

**So sánh cách xử lý dữ liệu thiếu** (CV cùng fold, xác suất chưa hiệu chỉnh; cột 'khi che 50%' che ngẫu nhiên mọi nhóm thông tin ở fold đánh giá):

| Cách xử lý | Số đặc trưng | PR-AUC | ROC-AUC | Brier | PR-AUC khi che 50% | O/E khi che 50% |
|---|---|---|---|---|---|---|
| median_co | 146 | 0.426 | 0.680 | 0.1689 | 0.421 | 1.12 |
| median_khong_co | 125 | 0.426 | 0.680 | 0.1689 | 0.421 | 1.12 |
| nan_goc | 146 | 0.427 | 0.681 | 0.1688 | 0.419 | 1.09 |
| mice | 146 | 0.425 | 0.679 | 0.1690 | 0.421 | 1.06 |

## 5. Nhất quán giữa các nhóm bệnh nhân

| Thuộc tính | Nhóm | n | Tái nhập viện | Tỷ lệ | ROC-AUC (CI95) | PR lift | O/E | Độ nhạy | Cảnh báo |
|---|---|---|---|---|---|---|---|---|---|
| TỔNG THỂ | Tất cả | 10,954 | 2,697 | 24.6% | 0.681 | 1.7 | 1.02 | 64.3% |  |
| gioi_tinh | Nam | 5,498 | 1,376 | 25.0% | 0.689 (0.670–0.708) | 1.7 | 1.04 | 66.4% |  |
| gioi_tinh | Nữ | 5,456 | 1,321 | 24.2% | 0.672 (0.648–0.691) | 1.7 | 1.01 | 62.0% |  |
| nhom_tuoi | 18-64 | 2,738 | 699 | 25.5% | 0.717 (0.690–0.743) | 1.8 | 1.01 | 71.0% |  |
| nhom_tuoi | 65-79 | 4,271 | 1,099 | 25.7% | 0.680 (0.657–0.701) | 1.7 | 1.06 | 65.2% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| nhom_tuoi | 80+ | 3,945 | 899 | 22.8% | 0.649 (0.627–0.671) | 1.5 | 1.00 | 58.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| giai_doan | 2008 - 2010 | 5,304 | 1,451 | 27.4% | 0.673 (0.653–0.689) | 1.6 | 1.06 | 69.4% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| giai_doan | 2011 - 2013 | 2,225 | 541 | 24.3% | 0.685 (0.662–0.714) | 1.7 | 1.04 | 63.4% |  |
| giai_doan | 2014 - 2016 | 1,650 | 387 | 23.5% | 0.673 (0.626–0.718) | 1.9 | 1.02 | 57.9% |  |
| giai_doan | 2017 - 2019 | 1,134 | 223 | 19.7% | 0.672 (0.627–0.712) | 1.7 | 0.93 | 52.0% |  |
| giai_doan | 2020 - 2022 | 641 | 95 | 14.8% | 0.669 (0.595–0.719) | 1.7 | 0.77 | 45.3% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| chung_toc | ASIAN | 208 | 40 | 19.2% | 0.694 (0.614–0.772) | 1.7 | 0.85 | 72.5% |  |
| chung_toc | BLACK | 2,118 | 572 | 27.0% | 0.676 (0.647–0.701) | 1.6 | 1.03 | 70.3% |  |
| chung_toc | HISPANIC | 608 | 175 | 28.8% | 0.641 (0.575–0.708) | 1.4 | 1.09 | 66.9% |  |
| chung_toc | OTHER | 362 | 85 | 23.5% | 0.669 (0.573–0.738) | 1.8 | 0.98 | 61.2% |  |
| chung_toc | UNKNOWN | 356 | 27 | 7.6% | 0.707 (0.609–0.797) | 2.5 | 0.43 | 37.0% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| chung_toc | WHITE | 7,302 | 1,798 | 24.6% | 0.679 (0.661–0.696) | 1.7 | 1.05 | 62.5% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| bao_hiem | Medicaid | 1,446 | 374 | 25.9% | 0.672 (0.626–0.721) | 1.7 | 1.02 | 66.3% |  |
| bao_hiem | Medicare | 8,035 | 2,005 | 25.0% | 0.672 (0.656–0.686) | 1.6 | 1.03 | 63.9% |  |
| bao_hiem | None | 40 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem | Other | 123 | 20 | 16.3% | 0.765 (0.667–0.852) | 2.4 | 0.74 | 65.0% |  |
| bao_hiem | Private | 1,310 | 292 | 22.3% | 0.729 (0.694–0.765) | 1.9 | 1.01 | 64.7% |  |
| phien_ban_icd | ICD10 | 5,795 | 1,362 | 23.5% | 0.680 (0.656–0.700) | 1.8 | 1.00 | 62.6% |  |
| phien_ban_icd | ICD9 | 5,159 | 1,335 | 25.9% | 0.680 (0.663–0.702) | 1.6 | 1.05 | 65.9% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| loai_nhap_vien | ELECTIVE | 678 | 141 | 20.8% | 0.611 (0.557–0.669) | 1.5 | 1.10 | 34.8% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| loai_nhap_vien | EMERGENCY | 5,075 | 1,396 | 27.5% | 0.680 (0.663–0.701) | 1.6 | 1.06 | 70.0% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| loai_nhap_vien | OBSERVATION | 4,115 | 927 | 22.5% | 0.684 (0.664–0.707) | 1.8 | 0.98 | 62.2% |  |
| loai_nhap_vien | URGENT | 1,086 | 233 | 21.5% | 0.675 (0.639–0.710) | 1.7 | 0.97 | 55.8% |  |
| icu_trong_dot | Có ICU | 2,594 | 660 | 25.4% | 0.678 (0.655–0.706) | 1.6 | 1.04 | 64.2% |  |
| icu_trong_dot | Không ICU | 8,360 | 2,037 | 24.4% | 0.682 (0.667–0.697) | 1.7 | 1.02 | 64.3% |  |
| noi_xuat_vien | FACILITY | 3,177 | 859 | 27.0% | 0.657 (0.634–0.678) | 1.5 | 1.03 | 71.1% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| noi_xuat_vien | HOME | 2,685 | 566 | 21.1% | 0.695 (0.662–0.725) | 1.9 | 1.02 | 52.8% |  |
| noi_xuat_vien | HOME_HEALTH | 3,514 | 948 | 27.0% | 0.669 (0.644–0.688) | 1.6 | 1.03 | 68.5% |  |
| noi_xuat_vien | OTHER | 60 | 20 | 33.3% | 0.368 (0.219–0.509) | 0.9 | 1.13 | 50.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| noi_xuat_vien | UNKNOWN | 1,518 | 304 | 20.0% | 0.700 (0.666–0.733) | 2.0 | 0.98 | 53.9% |  |
| suy_tim_chinh | Chẩn đoán chính | 1,974 | 503 | 25.5% | 0.684 (0.661–0.709) | 1.6 | 1.02 | 68.6% |  |
| suy_tim_chinh | Chẩn đoán phụ | 8,980 | 2,194 | 24.4% | 0.680 (0.665–0.697) | 1.7 | 1.03 | 63.3% |  |
| co_ntprobnp | Có NT-proBNP | 3,660 | 891 | 24.3% | 0.672 (0.647–0.695) | 1.6 | 0.98 | 66.9% |  |
| co_ntprobnp | Không có | 7,294 | 1,806 | 24.8% | 0.686 (0.670–0.701) | 1.7 | 1.05 | 63.0% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| gioi_x_tuoi | Nam × 18-64 | 1,581 | 401 | 25.4% | 0.717 (0.681–0.747) | 1.8 | 1.01 | 70.8% |  |
| gioi_x_tuoi | Nam × 65-79 | 2,221 | 560 | 25.2% | 0.697 (0.663–0.729) | 1.8 | 1.05 | 67.0% |  |
| gioi_x_tuoi | Nam × 80+ | 1,696 | 415 | 24.5% | 0.647 (0.619–0.682) | 1.5 | 1.05 | 61.4% |  |
| gioi_x_tuoi | Nữ × 18-64 | 1,157 | 298 | 25.8% | 0.717 (0.676–0.770) | 1.9 | 1.00 | 71.1% |  |
| gioi_x_tuoi | Nữ × 65-79 | 2,050 | 539 | 26.3% | 0.661 (0.631–0.693) | 1.6 | 1.07 | 63.3% |  |
| gioi_x_tuoi | Nữ × 80+ | 2,249 | 484 | 21.5% | 0.650 (0.617–0.679) | 1.6 | 0.96 | 55.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | Medicaid × Có ICU | 330 | 89 | 27.0% | 0.748 (0.669–0.806) | 2.0 | 1.00 | 77.5% |  |
| bao_hiem_x_icu | Medicaid × Không ICU | 1,116 | 285 | 25.5% | 0.648 (0.599–0.698) | 1.6 | 1.03 | 62.8% |  |
| bao_hiem_x_icu | Medicare × Có ICU | 1,856 | 481 | 25.9% | 0.658 (0.625–0.685) | 1.5 | 1.06 | 63.2% |  |
| bao_hiem_x_icu | Medicare × Không ICU | 6,179 | 1,524 | 24.7% | 0.676 (0.659–0.694) | 1.7 | 1.02 | 64.1% |  |
| bao_hiem_x_icu | None × Có ICU | 16 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | None × Không ICU | 24 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | Other × Có ICU | 26 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | Other × Không ICU | 97 | 19 | 19.6% | 0.743 (0.601–0.862) | 2.4 | 0.87 | 63.2% |  |
| bao_hiem_x_icu | Private × Có ICU | 366 | 85 | 23.2% | 0.680 (0.609–0.745) | 1.8 | 1.06 | 56.5% |  |
| bao_hiem_x_icu | Private × Không ICU | 944 | 207 | 21.9% | 0.748 (0.701–0.786) | 2.0 | 1.00 | 68.1% |  |
| muc_thieu_du_lieu | Thiếu nhiều | 3,652 | 703 | 19.2% | 0.681 (0.658–0.707) | 1.8 | 0.98 | 47.7% |  |
| muc_thieu_du_lieu | Thiếu vừa | 3,651 | 895 | 24.5% | 0.663 (0.642–0.683) | 1.6 | 1.02 | 61.9% |  |
| muc_thieu_du_lieu | Thiếu ít | 3,651 | 1,099 | 30.1% | 0.664 (0.642–0.683) | 1.5 | 1.05 | 76.8% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |

**Chênh lệch lớn nhất trong từng thuộc tính** (recall gap là equal opportunity, FPR gap là một phần của equalized odds):

| Thuộc tính | ROC gap | Recall gap | FPR gap | O/E min–max | Nhóm ROC thấp nhất |
|---|---|---|---|---|---|
| bao_hiem | 0.093 | 0.024 | 0.159 | 0.74–1.03 | Medicaid |
| bao_hiem_x_icu | 0.100 | 0.211 | 0.131 | 0.87–1.06 | Medicaid × Không ICU |
| chung_toc | 0.066 | 0.355 | 0.327 | 0.43–1.09 | HISPANIC |
| co_ntprobnp | 0.014 | 0.039 | 0.066 | 0.98–1.05 | Có NT-proBNP |
| giai_doan | 0.016 | 0.241 | 0.191 | 0.77–1.06 | 2020 - 2022 |
| gioi_tinh | 0.018 | 0.044 | 0.003 | 1.01–1.04 | Nữ |
| gioi_x_tuoi | 0.071 | 0.162 | 0.083 | 0.96–1.07 | Nam × 80+ |
| icu_trong_dot | 0.004 | 0.000 | 0.009 | 1.02–1.04 | Có ICU |
| loai_nhap_vien | 0.073 | 0.352 | 0.216 | 0.97–1.10 | ELECTIVE |
| muc_thieu_du_lieu | 0.018 | 0.291 | 0.331 | 0.98–1.05 | Thiếu vừa |
| nhom_tuoi | 0.068 | 0.130 | 0.041 | 1.00–1.06 | 80+ |
| noi_xuat_vien | 0.332 | 0.211 | 0.458 | 0.98–1.13 | OTHER |
| phien_ban_icd | 0.000 | 0.033 | 0.029 | 1.00–1.05 | ICD9 |
| suy_tim_chinh | 0.004 | 0.053 | 0.057 | 1.02–1.03 | Chẩn đoán phụ |

`chung_toc` và `bao_hiem` chỉ dùng để đánh giá công bằng, không phải đầu vào của mô hình.


**Hiệu chỉnh đa so sánh** (53 nhóm đủ ca, mỗi nhóm 2 kiểm định: ROC-AUC so với phần còn lại theo Hanley–McNeil; O − E theo Poisson-nhị thức):

| Kiểm định | p < 0.05 (thô) | Sau Holm (FWER) | Sau BH (FDR) | Còn ý nghĩa sau Holm |
|---|---|---|---|---|
| ROC-AUC khác phần còn lại | 14 | 4 | 5 | nhom_tuoi = 18-64, nhom_tuoi = 80+, noi_xuat_vien = OTHER, bao_hiem_x_icu = Private × Không ICU |
| lệch hiệu chuẩn (O ≠ E) | 9 | 1 | 1 | chung_toc = UNKNOWN |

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
| noi_xuat_vien | Lâm sàng: ra viện về cơ sở chăm sóc khác có nguy cơ tái nhập/tái nhập viện cao hơn |
| suy_tim_chinh | Cohort: suy tim là lý do nhập viện chính hay chỉ là bệnh kèm |
| co_ntprobnp | Dữ liệu: dấu ấn sinh học quan trọng nhất của suy tim nhưng thiếu 68.9% |
| muc_thieu_du_lieu | Độ tin cậy: hiệu năng ở ca thiếu nhiều dữ liệu |
| gioi_x_tuoi | Giao nhau: chênh lệch ẩn ở giao điểm giới × tuổi |
| bao_hiem_x_icu | Giao nhau: kinh tế – xã hội × mức độ nặng |

![Subgroup](figures/subgroup_roc.png)

## 6. Drift dữ liệu và drift mô hình (theo lô)

Giai đoạn tham chiếu: `2008 - 2010`. Ngưỡng PSI: < 0.10 ổn định, 0.10–0.25 vừa, > 0.25 lớn.

| Giai đoạn | n | Tỷ lệ tái nhập viện | Dự đoán TB | O/E | % đặc trưng PSI>0.25 | PSI điểm | Trạng thái | Đặc trưng drift nhất |
|---|---|---|---|---|---|---|---|---|
| 2008 - 2010 | 29,965 | 28.1% | 26.6% | 1.06 | 0.0% | 0.000 | ỔN ĐỊNH | age (0.00), gender_male (0.00), admission_type_group (0.00) |
| 2011 - 2013 | 11,536 | 22.4% | 22.9% | 0.98 | 0.0% | 0.087 | ỔN ĐỊNH | n_prior_hf_adm (0.15), n_prior_adm_365d (0.13), admission_location_group (0.09) |
| 2014 - 2016 | 9,243 | 21.1% | 22.9% | 0.92 | 2.1% | 0.088 | ỔN ĐỊNH | admission_location_group (0.31), n_prior_hf_adm (0.27), admission_type_group (0.27) |
| 2017 - 2019 | 7,087 | 20.9% | 21.8% | 0.96 | 4.8% | 0.155 | THEO DÕI | admission_location_group (1.67), n_prior_hf_adm (0.55), admission_type_group (0.43) |
| 2020 - 2022 | 3,881 | 17.0% | 20.0% | 0.85 | 17.1% | 0.341 | CẢNH BÁO | admission_location_group (5.96), n_prior_hf_adm (1.45), days_since_last_discharge (1.35) |

**Ngưỡng có căn cứ:** bootstrap 50 lần hai mẫu cỡ 3,881 ngay trong lô tham chiếu (không có drift) → ngưỡng PSI phân vị 99% trung vị 0.010.

| Giai đoạn | Số đặc trưng vượt ngưỡng null | AUC bộ phân loại miền | Khác nhiều nhất |
|---|---|---|---|
| 2008 - 2010 | 0 (0.0%) | tham chiếu |  |
| 2011 - 2013 | 69 (47.3%) | 0.745 | n_prior_hf_adm, admission_location_group, days_since_last_discharge |
| 2014 - 2016 | 101 (69.2%) | 0.876 | n_prior_hf_adm, admission_location_group, admission_type_group |
| 2017 - 2019 | 110 (75.3%) | 0.957 | admission_location_group, n_prior_hf_adm, days_since_last_discharge |
| 2020 - 2022 | 118 (80.8%) | 0.990 | admission_location_group, first_admission, days_since_last_discharge |

Bộ phân loại miền: AUC ≈ 0.5 nghĩa là không phân biệt được lô mới với lô tham chiếu (không drift); AUC càng cao, dữ liệu càng khác.

**Drift mã hóa ICD-9 → ICD-10:** chênh lệch tỷ lệ cờ bệnh nền lớn nhất giữa các nhóm phiên bản ICD: hx_stroke (+0.432), hx_afib (+0.385), hx_hypertension (+0.348), hx_prior_mi (+0.272), hx_copd (+0.221).

**Drift thật hay do cách ghi dữ liệu?** Đặc trưng tiền sử đếm trên toàn bộ quá khứ có trong cơ sở dữ liệu, nên lô sau có cửa sổ nhìn lại dài hơn. Thay đổi trung bình từ lô đầu đến lô cuối: n_prior_hf_adm -87%, days_since_last_discharge -65%, first_admission +335%, n_prior_adm_365d -70% → **không ủng hộ giả thuyết cửa sổ nhìn lại (hai nhóm thay đổi tương đương): drift tiền sử là thật**.

| Giai đoạn | AUC miền (đủ đặc trưng) | Bỏ tiền sử không giới hạn | Bỏ thêm mã hành chính + ICD |
|---|---|---|---|
| 2011 - 2013 | 0.745 | 0.729 | 0.708 |
| 2014 - 2016 | 0.876 | 0.853 | 0.813 |
| 2017 - 2019 | 0.957 | 0.940 | 0.910 |
| 2020 - 2022 | 0.990 | 0.984 | 0.959 |

AUC còn lại ở cột cuối là drift của chính bệnh nhân, xét nghiệm, sinh hiệu — phần đáng lo cho mô hình.

**Đổi cách mã hóa `admission_location_group`:** giá trị mới xuất hiện —, biến mất ['EMERGENCY_ROOM'] → PSI rất lớn của biến này là do đổi danh mục, không phải bệnh nhân.


**Drift mô hình:** huấn luyện trên 2008 - 2010, 2011 - 2013 (PR-AUC CV nội bộ 0.447), rồi đánh giá trên các giai đoạn sau:

| Giai đoạn | n | Tỷ lệ | ROC-AUC | PR-AUC | PR lift | ECE | O/E | O/E sau hiệu chỉnh lại |
|---|---|---|---|---|---|---|---|---|
| 2014 - 2016 | 9,243 | 21.1% | 0.673 | 0.373 | 1.8 | 0.0323 | 0.87 | 1.01 |
| 2017 - 2019 | 7,087 | 20.9% | 0.664 | 0.358 | 1.7 | 0.0278 | 0.88 | 1.02 |
| 2020 - 2022 | 3,881 | 17.0% | 0.628 | 0.265 | 1.6 | 0.0539 | 0.76 | 0.90 |

Biện pháp xử lý khi phát hiện drift: cập nhật lại intercept trên một nửa số bệnh nhân của giai đoạn mới, rồi đánh giá trên nửa còn lại. Cách này không cần huấn luyện lại mô hình.

**Drift giải thích:** so thứ hạng SHAP của mô hình huấn luyện riêng từng giai đoạn với giai đoạn `2008 - 2010`: 2011 - 2013 ρ=0.77; 2014 - 2016 ρ=0.74; 2017 - 2019 ρ=0.73; 2020 - 2022 ρ=0.65.

![Drift](figures/drift.png) ![PSI](figures/drift_psi.png)

### 6b. Phát hiện drift rồi làm gì: so 3 chiến lược bảo trì

Huấn luyện ban đầu trên 2008 - 2010, 2011 - 2013. Khi đánh giá mỗi lô chỉ dùng nhãn của các lô trước đó.

| Giai đoạn | Chiến lược | PR-AUC | ROC-AUC | O/E | ECE |
|---|---|---|---|---|---|
| 2014 - 2016 | static | 0.373 | 0.673 | 0.87 | 0.0323 |
| 2014 - 2016 | recalibrate | 0.373 | 0.673 | 0.87 | 0.0323 |
| 2014 - 2016 | retrain | 0.373 | 0.673 | 0.87 | 0.0323 |
| 2017 - 2019 | static | 0.358 | 0.664 | 0.88 | 0.0278 |
| 2017 - 2019 | recalibrate | 0.358 | 0.664 | 1.02 | 0.0133 |
| 2017 - 2019 | retrain | 0.355 | 0.665 | 0.92 | 0.0183 |
| 2020 - 2022 | static | 0.265 | 0.628 | 0.76 | 0.0539 |
| 2020 - 2022 | recalibrate | 0.265 | 0.628 | 0.88 | 0.0280 |
| 2020 - 2022 | retrain | 0.273 | 0.635 | 0.82 | 0.0393 |

![Bảo trì](figures/maintenance.png)

## 7. Quy trình xem xét thủ công

Đánh giá trên tập test: **81.1%** số ca vào hàng đợi; hàng đợi bắt được **91.9%** số ca tái nhập viện. Tỷ lệ tái nhập viện trong hàng đợi là 27.9%, ngoài hàng đợi là 10.5%.

| Lý do | % ca | Tỷ lệ tái nhập viện trong nhóm |
|---|---|---|
| HIGH_RISK | 14.3% | 46.7% |
| NEAR_THRESHOLD | 15.9% | 34.5% |
| LOW_CONFIDENCE | 7.7% | 41.2% |
| CONFORMAL_AMBIGUOUS | 63.9% | 24.7% |
| MISSING_KEY_LAB | 3.6% | 13.6% |
| HIGH_MISSINGNESS | 3.8% | 13.9% |
| OUT_OF_RANGE | 0.0% | – |
| OUT_OF_DISTRIBUTION | 8.2% | 35.5% |

Ưu tiên: 1 = HIGH_RISK, 2 = NEAR_THRESHOLD/LOW_CONFIDENCE, 3 = chỉ do chất lượng dữ liệu. Trạng thái review là PENDING → IN_REVIEW → REVIEWED | ESCALATED (`contracts/api_contract.md`). LOW_CONFIDENCE dùng độ lệch chuẩn giữa 5 mô hình fold. Ngưỡng này lấy theo phân vị trên dữ liệu phát triển, mà mỗi dòng ở đó đã được 4/5 mô hình nhìn thấy, nên tỷ lệ cờ thực tế trên dữ liệu mới cao hơn dự kiến; số đo trên test phản ánh đúng hơn.

**Luật "độ tin cậy thấp" có bắt đúng ca khó không?**

| Nhóm | n | % ca | Tỷ lệ dương | Brier | ROC-AUC | ECE |
|---|---|---|---|---|---|---|
| Bị gắn cờ tin cậy thấp | 8,091 | 73.9% | 26.3% | 0.1832 | 0.639 | 0.0131 |
| Còn lại | 2,863 | 26.1% | 19.9% | 0.1361 | 0.734 | 0.0229 |

Brier chuẩn hóa nhóm bị gắn cờ / nhóm còn lại = 1.11 (> 1 nghĩa là mô hình thật sự kém hơn ở nhóm bị gắn cờ, luật có tác dụng).

**Ngưỡng HIGH_RISK của hàng đợi:** 0.363 theo phân vị 85% (giới hạn năng lực review 15% số ca).

**Từng lý do độ tin cậy thấp, xét riêng** (Brier chuẩn hóa nhóm cờ / phần còn lại; > 1 = lý do có tác dụng):

| Lý do | % ca | Tỷ lệ dương | ROC-AUC nhóm cờ | ROC-AUC còn lại | Brier chuẩn hóa | Có tác dụng? |
|---|---|---|---|---|---|---|
| LOW_CONFIDENCE | 7.7% | 41.2% | 0.645 | 0.672 | 1.00 | có |
| NEAR_THRESHOLD | 15.9% | 34.5% | 0.536 | 0.683 | 1.10 | có |
| MISSING_KEY_LAB | 3.6% | 13.6% | 0.730 | 0.677 | 0.99 | KHÔNG |
| HIGH_MISSINGNESS | 3.8% | 13.9% | 0.718 | 0.676 | 0.98 | KHÔNG |
| OUT_OF_RANGE | 0.0% | – | – | – | – | không đủ dữ liệu |
| OUT_OF_DISTRIBUTION | 8.2% | 35.5% | 0.686 | 0.676 | 0.97 | KHÔNG |
| CONFORMAL_AMBIGUOUS | 63.9% | 24.7% | 0.600 | 0.759 | 1.19 | có |

**Conformal Mondrian (α = 0.10):** độ phủ thực tế lớp 0 = 90.1%, lớp 1 = 90.5% (mục tiêu ≥ 90.0%, đo trên test). Tập {0, 1} (mô hình không loại được lớp nào): 63.9% số ca, vùng xác suất [0.146, 0.365]; tập rỗng 0.0%.

**Hàng đợi theo năng lực review** (xếp theo ưu tiên rồi xác suất; chỉ xem được x% số ca):

| Năng lực | Số ca xem | % ca dương bắt được | Tỷ lệ dương trong phần xem | Ngoài phần xem | Ca có cờ nhưng không kịp xem |
|---|---|---|---|---|---|
| 5.0% | 548 | 11.7% | 57.7% | 22.9% | 8,335 |
| 10.0% | 1,095 | 19.7% | 48.6% | 22.0% | 7,788 |
| 15.0% | 1,643 | 28.2% | 46.3% | 20.8% | 7,240 |
| 20.0% | 2,191 | 35.4% | 43.6% | 19.9% | 6,692 |

![Risk–coverage](figures/risk_coverage.png)

## 7b. Phân tích độ nhạy của thiết kế bài toán

| Mã | Câu hỏi | n | Tỷ lệ dương | PR-AUC | PR lift | ROC-AUC | O/E | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| C0 | Toàn bộ tập phát triển (mốc so sánh) | 61,712 | 24.5% | 0.426 | 1.7 | 0.680 | 1.00 |  |
| C2 | Chỉ ca đã có chẩn đoán suy tim từ lần nhập viện trước (suy tim đã biết lúc vào viện) | 38,122 | 28.5% | 0.469 | 1.6 | 0.680 | 1.01 | Cohort chọn bằng ICD lúc xuất viện; tập con này không phụ thuộc thông tin đó |
| C3 | Chỉ lượt nhập viện đầu tiên của mỗi bệnh nhân (các dòng độc lập) | 23,689 | 18.0% | 0.279 | 1.6 | 0.630 | 0.99 |  |
| C5 | Bỏ số lần xét nghiệm và mọi cờ _missing (mô hình có học hành vi bệnh viện không?) | 61,712 | 24.5% | 0.426 | 1.7 | 0.681 | 1.00 | bỏ 22 cột; xác suất chưa hiệu chỉnh nên chỉ so PR/ROC-AUC |
| C4 | Tính xuất viện về hospice là tái nhập viện (P1') | – | – | – | – | – | – | Gold riêng với nhãn data_spark.labels --hospice-as-death (run_batch.sh C4); kết quả ở results/trust/p1_c4/ |
| C6 | Bỏ phép đo có storetime NULL | – | – | – | – | – | – | chạy data_spark.features --drop-null-storetime → Gold riêng, rồi chạy lại ml.trust.run và so PR-AUC |

## 8. Kết quả trên tập test (mở một lần)

> Lần mở BỔ SUNG (chỉ thêm phân tích, cùng mô hình đã chốt): PR-AUC test lần đầu 0.415, lần này 0.415 (lệch 0.0000).

Test: 10,954 lượt nhập viện, 4,181 bệnh nhân, 2,697 ca tái nhập viện. CI 95% bootstrap theo bệnh nhân.

| Mô hình | PR-AUC | ROC-AUC | F1 | Brier | ECE | Slope | O/E | Độ nhạy | PPV |
|---|---|---|---|---|---|---|---|---|---|
| XGBoost | 0.414 (0.385–0.443) | 0.680 (0.666–0.693) | 0.455 (0.435–0.473) | 0.1711 (0.1660–0.1761) | 0.0187 | 0.99 | 1.03 | 63.4% | 35.4% |
| **LightGBM** | 0.415 (0.385–0.444) | 0.681 (0.667–0.695) | 0.457 (0.438–0.476) | 0.1709 (0.1660–0.1759) | 0.0171 | 1.02 | 1.02 | 64.3% | 35.5% |
| LogisticRegression | 0.408 (0.380–0.436) | 0.673 (0.658–0.687) | 0.453 (0.435–0.470) | 0.1721 (0.1669–0.1773) | 0.0160 | 0.97 | 1.02 | 68.7% | 33.8% |

Ma trận nhầm lẫn của LightGBM tại ngưỡng HIGH 0.225: TP 1,733, FP 3,152, FN 964, TN 5,105. Hiệu chỉnh: Brier chưa hiệu chỉnh 0.1709 → đã hiệu chỉnh 0.1709.

Tỷ lệ tái nhập viện theo mức nguy cơ trên test: LOW 13.6%, MEDIUM 20.2%, HIGH 35.5%

## 9. Gói mô hình

`p2-lightgbm-20261212-f4920db`, gồm model + calibrator + 5 mô hình fold + ngưỡng + luật review + tham chiếu drift + SHA256SUMS. Gói nằm cục bộ ở `artifacts/models/p2/p2-lightgbm-20261212-f4920db/`, và đã tải lên `s3://hg-mimic-8057/model-artifacts/p2/p2-lightgbm-20261212-f4920db/`. GĐ6 nạp gói bằng `trustworthy_ai.bundle.HeartGuardModel`.
