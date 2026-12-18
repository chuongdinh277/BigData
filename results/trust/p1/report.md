# Báo cáo độ tin cậy và chọn mô hình — P1 — tử vong trong viện (mốc +24h) (dữ liệu v1_1)

Run `20261212T165253Z` · commit `f4920db` · split sha256 `584278c737fc…` · **dữ liệu thật** · mô hình `p1-xgboost-20261212-f4920db`

> Chỉ số liệu tổng hợp; ô có số ca < 10 được che. Mọi phân tích trước mục 8 chỉ dùng train+validation (dự đoán out-of-fold), tập test chỉ mở ở mục 8.

Tập phát triển (train+validation): 62,760 lượt nhập viện, 25,743 bệnh nhân, 3,049 ca tử vong; 114 đặc trưng.

## 1. Chọn mô hình bằng CV 5 fold theo bệnh nhân

Ở GĐ4, Optuna chọn tham số và báo điểm trên cùng tập validation nên điểm bị lạc quan. Ở đây mỗi ứng viên giữ nguyên tham số tốt nhất của GĐ4, rồi được đánh giá lại bằng CV theo bệnh nhân.

| Mô hình | PR-AUC | ROC-AUC | Brier | Mô hình chọn hơn (PR-AUC, theo fold) | Giây |
|---|---|---|---|---|---|
| **XGBoost** | 0.309 ± 0.016 | 0.842 ± 0.002 | 0.0392 | – | 18 |
| LightGBM | 0.301 ± 0.012 | 0.841 ± 0.002 | 0.0395 | +0.008 ± 0.004 | 11 |
| LogisticRegression | 0.294 ± 0.011 | 0.829 ± 0.005 | 0.0398 | +0.015 ± 0.008 | 61 |

**Chọn: XGBoost** (nhóm chỉ định bằng `--model`; mô hình có PR-AUC CV cao nhất là XGBoost). Nếu chênh lệch nhỏ hơn độ lệch chuẩn giữa các fold, thì nói đúng là các mô hình **ngang nhau**.

![CV](figures/cv_pr_auc.png)

**So sánh có ý nghĩa thống kê** (bootstrap ghép cặp theo bệnh nhân trên dự đoán ngoài fold, XGBoost trừ mô hình khác):

| So với | ΔPR-AUC [CI95] | ΔROC-AUC [CI95] | ΔBrier [CI95] | Khác có ý nghĩa? |
|---|---|---|---|---|
| LightGBM | +0.008 [+0.004, +0.012] | +0.001 [+0.000, +0.003] | -0.0003 [-0.0004, -0.0002] | có |
| LogisticRegression | +0.014 [+0.005, +0.022] | +0.013 [+0.009, +0.017] | -0.0005 [-0.0008, -0.0003] | có |

**Khuyến nghị theo luật đặt trước:** XGBoost hơn Logistic Regression có ý nghĩa (ΔPR-AUC +0.014, CI95 [+0.005, +0.022]) → giữ XGBoost.

### 1b. So với mốc sàn và thang điểm lâm sàng

| Mốc | n | Phủ | ROC-AUC | PR-AUC | PR lift | Mô hình trên cùng tập con |
|---|---|---|---|---|---|---|
| Dummy (tỷ lệ nền) | 62,760 | 100.0% | 0.500 | 0.049 | 1.0 |  |
| GWTG-HF (đầy đủ, chỉ ca có sinh hiệu) | 11,579 | 18.4% | 0.656 | 0.189 | 1.6 | XGBoost: ROC 0.776 · PR 0.365 |
| GWTG-HF (rút gọn, không sinh hiệu) | 57,934 | 92.3% | 0.629 | 0.071 | 1.6 | XGBoost: ROC 0.836 · PR 0.276 |

Thang điểm lâm sàng là bản xấp xỉ dựng từ cột có trong Gold (xem `ml/baselines.py`), so sánh trên đúng tập con mà thang điểm tính được.

### 1c. Learning curve

| % bệnh nhân train | Số dòng train TB | PR-AUC | ROC-AUC |
|---|---|---|---|
| 5% | 2,519 | 0.221 | 0.799 |
| 10% | 5,040 | 0.241 | 0.813 |
| 25% | 12,522 | 0.272 | 0.829 |
| 50% | 25,129 | 0.292 | 0.836 |
| 100% | 50,208 | 0.307 | 0.842 |

![Learning curve](figures/learning_curve.png)

## 2. Hiệu chỉnh xác suất và ngưỡng

| Phương pháp | Brier | ECE | Slope | O/E | PR-AUC |
|---|---|---|---|---|---|
| none ✅ | 0.03925 | 0.0028 | 1.02 | 1.02 | 0.307 |
| platt | 0.03926 | 0.0026 | 1.00 | 1.00 | 0.307 |
| isotonic | 0.03930 | 0.0011 | 0.98 | 1.00 | 0.300 |

Các phương pháp được so sánh bằng CV trên dự đoán out-of-fold, rồi chọn theo Brier. Slope gần 1 và O/E gần 1 nghĩa là xác suất sát thực tế.

| Mức | Ngưỡng xác suất (đã hiệu chỉnh) | Độ nhạy | PPV | % ca bị xếp ≥ mức |
|---|---|---|---|---|
| MEDIUM | 0.036 | 80.0% | 12.6% | 30.9% |
| HIGH (tối đa F1) | 0.163 | 40.5% | 31.0% | 6.3% |

Tỷ lệ tử vong thực tế theo mức nguy cơ (out-of-fold): LOW 1.4%, MEDIUM 7.8%, HIGH 31.0%

![Reliability](figures/reliability.png)

### 2b. Lợi ích lâm sàng (Decision Curve Analysis) và bảng điểm cắt

Mô hình có lợi ích ròng cao hơn cả "theo dõi tất cả" và "không theo dõi ai" trong khoảng ngưỡng **0.01–0.40** (100.0% khoảng khảo sát).

| Ngưỡng | % cảnh báo | Độ nhạy | PPV | Số ca cần xem / 1 ca đúng |
|---|---|---|---|---|
| 0.05 | 22.7% | 73.5% | 15.8% | 6.3 |
| 0.10 | 12.0% | 58.8% | 24.1% | 4.2 |
| 0.15 | 7.6% | 48.6% | 31.2% | 3.2 |
| 0.20 | 5.2% | 39.0% | 36.8% | 2.7 |
| 0.30 | 2.6% | 26.5% | 49.3% | 2.0 |
| 0.40 | 1.6% | 18.4% | 57.6% | 1.7 |
| 0.50 | 0.9% | 12.2% | 66.7% | 1.5 |

![DCA](figures/decision_curve.png)

## 3. Giải thích mô hình (SHAP)

Phương pháp: **TreeSHAP** (TreeSHAP chính xác do XGBoost/LightGBM tính), tính trên mẫu 5,000 ca. Kiểm tra cộng tính: sai số lớn nhất |base + ΣSHAP − logit(p)| = 8.00e-06.

Độ ổn định giữa mô hình cuối và 5 mô hình fold: Spearman thứ hạng trung bình 0.974 (thấp nhất 0.968), Jaccard top-20 0.710.

| # | Đặc trưng | mean |SHAP| | Hướng |
|---|---|---|---|
| 1 | age | 0.2932 | giá trị cao → nguy cơ cao |
| 2 | n_lab_tests_24h | 0.2661 | giá trị cao → nguy cơ cao |
| 3 | vitals_missing | 0.1547 | giá trị cao → nguy cơ thấp |
| 4 | in_icu_24h | 0.1506 | giá trị cao → nguy cơ cao |
| 5 | wbc_min | 0.1406 | giá trị cao → nguy cơ cao |
| 6 | rdw_min | 0.1000 | giá trị cao → nguy cơ cao |
| 7 | albumin_first | 0.0944 | giá trị cao → nguy cơ thấp |
| 8 | admission_location_group | 0.0793 |  |
| 9 | omr_weight_last | 0.0715 | giá trị cao → nguy cơ thấp |
| 10 | rdw_max | 0.0660 | giá trị cao → nguy cơ cao |
| 11 | omr_sbp_last | 0.0646 | giá trị cao → nguy cơ thấp |
| 12 | admission_type_group | 0.0642 |  |
| 13 | wbc_max | 0.0638 | giá trị cao → nguy cơ cao |
| 14 | bun_min | 0.0613 | giá trị cao → nguy cơ cao |
| 15 | glucose_min | 0.0558 | giá trị cao → nguy cơ cao |

![SHAP](figures/shap_top20.png) ![Nhóm](figures/shap_families.png)

**Hợp lý lâm sàng:** 35/41 đặc trưng có chiều tác động đúng y văn; ngược chiều: creatinine_first, bicarbonate_first, anion_gap_first, wbc_first (cần giải thích).

| Đặc trưng | Kỳ vọng | Spearman giá trị~SHAP | Kết luận | Lý do lâm sàng |
|---|---|---|---|---|
| wbc_first | ↑ nguy cơ | -0.21 | NGƯỢC CHIỀU | Viêm, nhiễm trùng |
| creatinine_first | ↑ nguy cơ | -0.88 | NGƯỢC CHIỀU | Suy giảm chức năng thận |
| anion_gap_first | ↑ nguy cơ | -0.33 | NGƯỢC CHIỀU | Toan chuyển hóa |
| bicarbonate_first | ↓ nguy cơ | 0.86 | NGƯỢC CHIỀU | Toan chuyển hóa |
| bun_first | ↑ nguy cơ | 0.14 | không đơn điệu | Hội chứng tim–thận |
| sodium_max | ↓ nguy cơ | -0.18 | không đơn điệu | Hạ natri máu là yếu tố tiên lượng xấu |
| wbc_max | ↑ nguy cơ | 0.79 | đúng chiều | Viêm, nhiễm trùng |
| rdw_first | ↑ nguy cơ | 0.95 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| rdw_min | ↑ nguy cơ | 0.97 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| rdw_max | ↑ nguy cơ | 0.97 | đúng chiều | Yếu tố tiên lượng đã ghi nhận trong suy tim |
| troponin_t_first | ↑ nguy cơ | 0.68 | đúng chiều | Tổn thương cơ tim |
| troponin_t_min | ↑ nguy cơ | 0.79 | đúng chiều | Tổn thương cơ tim |
| age | ↑ nguy cơ | 0.98 | đúng chiều | Tuổi cao |
| lactate_first | ↑ nguy cơ | 0.66 | đúng chiều | Giảm tưới máu mô |
| lactate_min | ↑ nguy cơ | 0.89 | đúng chiều | Giảm tưới máu mô |
| lactate_max | ↑ nguy cơ | 0.86 | đúng chiều | Giảm tưới máu mô |
| albumin_first | ↓ nguy cơ | -0.95 | đúng chiều | Suy dinh dưỡng, viêm |
| albumin_min | ↓ nguy cơ | -0.89 | đúng chiều | Suy dinh dưỡng, viêm |
| albumin_max | ↓ nguy cơ | -0.95 | đúng chiều | Suy dinh dưỡng, viêm |
| hr_mean | ↑ nguy cơ | 0.28 | đúng chiều | Nhịp nhanh |

**Độ trung thực (deletion curve):** che 5 đặc trưng SHAP lớn nhất làm logit đổi 6.1 lần so với che 5 đặc trưng ngẫu nhiên.

![Deletion](figures/deletion_curve.png)

**Vì sao các đặc trưng trên ngược chiều?** Kiểm định 3 giả thuyết (H1 chia điểm giữa các cột cùng họ; H2 tín hiệu xu hướng trong cửa sổ; H3 chưa giải thích được):

| Đặc trưng | ρ biên | ρ tổng cả họ ~ giá trị xấu nhất | ρ khi cố định giá trị xấu nhất | ρ SHAP ~ mức xấu đi | Kết luận | Giải thích |
|---|---|---|---|---|---|---|
| creatinine_first | -0.88 | -0.21 | -0.46 | -0.12 | H3 | Chưa giải thích được bằng dữ liệu; cần bác sĩ xem và thử ràng buộc đơn điệu. |
| bicarbonate_first | 0.86 | -0.41 | 0.61 | 0.26 | H1+H2 | Tổng tác động cả họ bicarbonate đúng chiều (ρ=-0.41); riêng bicarbonate_first mang tín hiệu XU HƯỚNG: cùng giá trị xấu nhất, giá trị đầu càng 'tốt' thì mức xấu đi trong cửa sổ càng lớn (ρ SHAP~xấu đi = +0.26). |
| anion_gap_first | -0.33 | 0.53 | -0.35 | 0.17 | H1 | Tổng tác động cả họ anion_gap đúng chiều (ρ=+0.53); chiều ngược của anion_gap_first là do mô hình chia điểm giữa các cột tương quan (ρ với anion_gap_max = +0.91), không phải tác động lâm sàng ngược. |
| wbc_first | -0.21 | 0.83 | -0.21 | 0.11 | H1 | Tổng tác động cả họ wbc đúng chiều (ρ=+0.83); chiều ngược của wbc_first là do mô hình chia điểm giữa các cột tương quan (ρ với wbc_max = +0.94), không phải tác động lâm sàng ngược. |

**Thí nghiệm ràng buộc đơn điệu theo y văn** (41 cột bị ép chiều): PR-AUC 0.307 → 0.302 (Δ -0.005, CI95 [-0.009, -0.001], giảm có ý nghĩa: chiều ngược mang thông tin thật).

Giải thích từng ca: hàm `HeartGuardModel.predict()` trả về `explanation.top_features` (đặc trưng, giá trị, SHAP, hướng). Màn hình SHAP ở GĐ6 dùng trực tiếp kết quả này.

## 4. Độ bền khi thiếu dữ liệu

| Thông tin bị che | PR-AUC 0% | 25% | 50% | 100% | Giảm tối đa | O/E khi che 100% |
|---|---|---|---|---|---|---|
| mnar_xet_nghiem_xau | 0.344 | 0.327 | 0.312 | 0.274 | 20.2% | 1.78 |
| omr_ngoai_tru | 0.344 | 0.344 | 0.345 | 0.347 | 0.0% | 0.98 |
| sinh_hieu_icu | 0.344 | 0.333 | 0.330 | 0.317 | 7.8% | 1.30 |
| tat_ca_ngau_nhien | 0.344 | 0.328 | 0.280 | 0.180 | 47.6% | 1.91 |
| top5_shap | 0.344 | 0.323 | 0.313 | 0.289 | 16.0% | 1.75 |
| xet_nghiem_co_ban | 0.344 | 0.334 | 0.318 | 0.304 | 11.5% | 1.20 |
| xet_nghiem_dac_hieu | 0.344 | 0.334 | 0.327 | 0.305 | 11.4% | 1.32 |

Khi che một xét nghiệm, cờ `_missing` cũng được bật, giống như bệnh nhân thật sự không được làm xét nghiệm đó. Hiệu năng được đánh giá trên tập test.

![Robustness](figures/robustness.png)

`mnar_xet_nghiem_xau`: chỉ che giá trị ở phần tư XẤU theo chiều y văn (thiếu phụ thuộc chính giá trị — MNAR). `top5_shap`: che 5 nhóm thông tin quan trọng nhất (lab:wbc, lab:rdw, lab:albumin, vitals, lab:platelet).

**So sánh cách xử lý dữ liệu thiếu** (CV cùng fold, xác suất chưa hiệu chỉnh; cột 'khi che 50%' che ngẫu nhiên mọi nhóm thông tin ở fold đánh giá):

| Cách xử lý | Số đặc trưng | PR-AUC | ROC-AUC | Brier | PR-AUC khi che 50% | O/E khi che 50% |
|---|---|---|---|---|---|---|
| median_co | 114 | 0.307 | 0.842 | 0.0392 | 0.244 | 1.46 |
| median_khong_co | 93 | 0.308 | 0.843 | 0.0392 | 0.255 | 1.42 |
| nan_goc | 114 | 0.309 | 0.843 | 0.0392 | 0.237 | 1.29 |
| mice | 114 | 0.306 | 0.843 | 0.0393 | 0.250 | 1.38 |

## 5. Nhất quán giữa các nhóm bệnh nhân

| Thuộc tính | Nhóm | n | Tử vong | Tỷ lệ | ROC-AUC (CI95) | PR lift | O/E | Độ nhạy | Cảnh báo |
|---|---|---|---|---|---|---|---|---|---|
| TỔNG THỂ | Tất cả | 11,008 | 539 | 4.9% | 0.856 | 7.0 | 1.01 | 46.0% |  |
| gioi_tinh | Nam | 5,956 | 296 | 5.0% | 0.846 (0.819–0.868) | 7.0 | 1.00 | 45.9% |  |
| gioi_tinh | Nữ | 5,052 | 243 | 4.8% | 0.869 (0.848–0.890) | 7.2 | 1.02 | 46.1% |  |
| nhom_tuoi | 18-64 | 2,801 | 79 | 2.8% | 0.860 (0.826–0.894) | 7.7 | 0.87 | 34.2% |  |
| nhom_tuoi | 65-79 | 4,239 | 219 | 5.2% | 0.871 (0.848–0.893) | 7.8 | 1.06 | 48.9% |  |
| nhom_tuoi | 80+ | 3,968 | 241 | 6.1% | 0.830 (0.805–0.858) | 5.7 | 1.02 | 47.3% |  |
| giai_doan | 2008 - 2010 | 5,119 | 212 | 4.1% | 0.850 (0.822–0.872) | 7.2 | 1.03 | 36.3% |  |
| giai_doan | 2011 - 2013 | 2,074 | 94 | 4.5% | 0.863 (0.825–0.895) | 7.8 | 0.96 | 50.0% |  |
| giai_doan | 2014 - 2016 | 1,712 | 95 | 5.5% | 0.899 (0.868–0.934) | 8.0 | 1.06 | 56.8% |  |
| giai_doan | 2017 - 2019 | 1,380 | 75 | 5.4% | 0.841 (0.788–0.882) | 7.4 | 0.83 | 54.7% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| giai_doan | 2020 - 2022 | 723 | 63 | 8.7% | 0.789 (0.736–0.844) | 3.8 | 1.22 | 46.0% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| chung_toc | ASIAN | 265 | 17 | 6.4% | 0.817 (0.714–0.889) | 5.0 | 0.86 | 41.2% |  |
| chung_toc | BLACK | 1,879 | 68 | 3.6% | 0.876 (0.829–0.908) | 8.6 | 1.03 | 41.2% |  |
| chung_toc | HISPANIC | 506 | 16 | 3.2% | 0.872 (0.771–0.960) | 11.0 | 1.13 | 37.5% |  |
| chung_toc | OTHER | 354 | 19 | 5.4% | 0.864 (0.759–0.927) | 6.0 | 1.02 | 57.9% |  |
| chung_toc | UNKNOWN | 449 | 76 | 16.9% | 0.819 (0.763–0.876) | 3.1 | 1.48 | 61.8% | mô hình đánh giá THẤP nguy cơ (O/E > 1) |
| chung_toc | WHITE | 7,555 | 343 | 4.5% | 0.843 (0.823–0.863) | 7.3 | 0.94 | 43.4% |  |
| bao_hiem | Medicaid | 1,303 | 33 | 2.5% | 0.839 (0.778–0.895) | 8.0 | 0.75 | 36.4% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| bao_hiem | Medicare | 8,084 | 435 | 5.4% | 0.851 (0.831–0.872) | 6.7 | 1.01 | 47.1% |  |
| bao_hiem | No charge | <10 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem | None | 38 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem | Other | 139 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem | Private | 1,441 | 58 | 4.0% | 0.871 (0.824–0.905) | 7.2 | 1.13 | 37.9% |  |
| phien_ban_icd | ICD10 | 6,008 | 292 | 4.9% | 0.857 (0.829–0.879) | 7.0 | 0.95 | 48.6% |  |
| phien_ban_icd | ICD9 | 4,999 | 246 | 4.9% | 0.854 (0.832–0.875) | 7.3 | 1.07 | 43.1% |  |
| phien_ban_icd | MIXED | <10 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| loai_nhap_vien | ELECTIVE | 650 | 17 | 2.6% | 0.803 (0.690–0.886) | 7.6 | 1.22 | 11.8% |  |
| loai_nhap_vien | EMERGENCY | 5,605 | 322 | 5.7% | 0.861 (0.839–0.882) | 6.7 | 1.08 | 47.5% |  |
| loai_nhap_vien | OBSERVATION | 3,507 | 100 | 2.9% | 0.829 (0.786–0.867) | 7.6 | 0.96 | 28.0% |  |
| loai_nhap_vien | URGENT | 1,246 | 100 | 8.0% | 0.840 (0.794–0.879) | 4.9 | 0.85 | 65.0% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| icu_24h | Có ICU | 2,517 | 327 | 13.0% | 0.807 (0.779–0.836) | 3.4 | 1.01 | 66.7% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| icu_24h | Không ICU | 8,491 | 212 | 2.5% | 0.812 (0.787–0.843) | 6.5 | 0.99 | 14.2% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| suy_tim_chinh | Chẩn đoán chính | 2,117 | 59 | 2.8% | 0.844 (0.792–0.887) | 8.0 | 0.79 | 30.5% | mô hình đánh giá CAO nguy cơ (O/E < 1) |
| suy_tim_chinh | Chẩn đoán phụ | 8,891 | 480 | 5.4% | 0.855 (0.839–0.874) | 6.7 | 1.04 | 47.9% |  |
| co_ntprobnp | Có NT-proBNP | 3,493 | 161 | 4.6% | 0.841 (0.810–0.869) | 6.6 | 0.95 | 44.1% |  |
| co_ntprobnp | Không có | 7,515 | 378 | 5.0% | 0.862 (0.845–0.881) | 7.3 | 1.03 | 46.8% |  |
| gioi_x_tuoi | Nam × 18-64 | 1,726 | 51 | 3.0% | 0.849 (0.806–0.898) | 7.9 | 0.90 | 33.3% |  |
| gioi_x_tuoi | Nam × 65-79 | 2,402 | 130 | 5.4% | 0.855 (0.820–0.888) | 7.5 | 1.07 | 47.7% |  |
| gioi_x_tuoi | Nam × 80+ | 1,828 | 115 | 6.3% | 0.824 (0.781–0.869) | 5.5 | 0.97 | 49.6% |  |
| gioi_x_tuoi | Nữ × 18-64 | 1,075 | 28 | 2.6% | 0.882 (0.838–0.926) | 7.8 | 0.81 | 35.7% |  |
| gioi_x_tuoi | Nữ × 65-79 | 1,837 | 89 | 4.8% | 0.896 (0.867–0.926) | 8.5 | 1.04 | 50.6% |  |
| gioi_x_tuoi | Nữ × 80+ | 2,140 | 126 | 5.9% | 0.835 (0.802–0.875) | 6.0 | 1.06 | 45.2% |  |
| bao_hiem_x_icu | Medicaid × Có ICU | 259 | 18 | 6.9% | 0.801 (0.660–0.914) | 4.7 | 0.68 | 61.1% |  |
| bao_hiem_x_icu | Medicaid × Không ICU | 1,044 | 15 | 1.4% | 0.814 (0.736–0.892) | 4.6 | 0.84 | 6.7% |  |
| bao_hiem_x_icu | Medicare × Có ICU | 1,858 | 270 | 14.5% | 0.805 (0.774–0.831) | 3.2 | 1.04 | 68.5% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | Medicare × Không ICU | 6,226 | 165 | 2.7% | 0.795 (0.763–0.828) | 5.2 | 0.97 | 12.1% | ROC-AUC thấp hơn tổng thể (CI không chứa giá trị tổng thể) |
| bao_hiem_x_icu | No charge × Không ICU | <10 | 0 | 0.0% | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | None × Có ICU | 20 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | None × Không ICU | 18 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | Other × Có ICU | 39 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | Other × Không ICU | 100 | <10 | – | – | – | – | – | quá ít ca để đánh giá |
| bao_hiem_x_icu | Private × Có ICU | 341 | 35 | 10.3% | 0.801 (0.719–0.862) | 3.8 | 1.09 | 57.1% |  |
| bao_hiem_x_icu | Private × Không ICU | 1,100 | 23 | 2.1% | 0.860 (0.804–0.918) | 5.9 | 1.20 | 8.7% |  |
| muc_thieu_du_lieu | Thiếu nhiều | 3,670 | 86 | 2.3% | 0.826 (0.785–0.865) | 10.3 | 0.93 | 18.6% |  |
| muc_thieu_du_lieu | Thiếu vừa | 3,669 | 174 | 4.7% | 0.846 (0.812–0.874) | 7.5 | 1.08 | 39.7% |  |
| muc_thieu_du_lieu | Thiếu ít | 3,669 | 279 | 7.6% | 0.847 (0.826–0.871) | 5.0 | 0.99 | 58.4% |  |

**Chênh lệch lớn nhất trong từng thuộc tính** (recall gap là equal opportunity, FPR gap là một phần của equalized odds):

| Thuộc tính | ROC gap | Recall gap | FPR gap | O/E min–max | Nhóm ROC thấp nhất |
|---|---|---|---|---|---|
| bao_hiem | 0.033 | 0.108 | 0.021 | 0.75–1.13 | Medicaid |
| bao_hiem_x_icu | 0.065 | 0.619 | 0.203 | 0.68–1.20 | Medicare × Không ICU |
| chung_toc | 0.058 | 0.243 | 0.139 | 0.86–1.48 | ASIAN |
| co_ntprobnp | 0.021 | 0.027 | 0.004 | 0.95–1.03 | Có NT-proBNP |
| giai_doan | 0.110 | 0.205 | 0.051 | 0.83–1.22 | 2020 - 2022 |
| gioi_tinh | 0.023 | 0.001 | 0.003 | 1.00–1.02 | Nam |
| gioi_x_tuoi | 0.072 | 0.172 | 0.032 | 0.81–1.07 | Nam × 80+ |
| icu_24h | 0.005 | 0.525 | 0.179 | 0.99–1.01 | Có ICU |
| loai_nhap_vien | 0.058 | 0.532 | 0.133 | 0.85–1.22 | ELECTIVE |
| muc_thieu_du_lieu | 0.021 | 0.398 | 0.092 | 0.93–1.08 | Thiếu nhiều |
| nhom_tuoi | 0.041 | 0.147 | 0.028 | 0.87–1.06 | 80+ |
| phien_ban_icd | 0.002 | 0.055 | 0.012 | 0.95–1.07 | ICD9 |
| suy_tim_chinh | 0.011 | 0.174 | 0.020 | 0.79–1.04 | Chẩn đoán chính |

`chung_toc` và `bao_hiem` chỉ dùng để đánh giá công bằng, không phải đầu vào của mô hình.


**Hiệu chỉnh đa so sánh** (46 nhóm đủ ca, mỗi nhóm 2 kiểm định: ROC-AUC so với phần còn lại theo Hanley–McNeil; O − E theo Poisson-nhị thức):

| Kiểm định | p < 0.05 (thô) | Sau Holm (FWER) | Sau BH (FDR) | Còn ý nghĩa sau Holm |
|---|---|---|---|---|
| ROC-AUC khác phần còn lại | 2 | 0 | 0 | không có |
| lệch hiệu chuẩn (O ≠ E) | 2 | 1 | 1 | chung_toc = UNKNOWN |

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
| 2017 - 2019 | 7,389 | 6.6% | 6.3% | 1.06 | 7.0% | 0.104 | THEO DÕI | admission_location_group (1.65), n_prior_hf_adm (0.61), admission_type_group (0.45) |
| 2020 - 2022 | 4,394 | 7.9% | 6.9% | 1.14 | 20.2% | 0.174 | CẢNH BÁO | admission_location_group (5.96), n_prior_hf_adm (1.49), days_since_last_discharge (1.41) |

**Ngưỡng có căn cứ:** bootstrap 50 lần hai mẫu cỡ 4,394 ngay trong lô tham chiếu (không có drift) → ngưỡng PSI phân vị 99% trung vị 0.009.

| Giai đoạn | Số đặc trưng vượt ngưỡng null | AUC bộ phân loại miền | Khác nhiều nhất |
|---|---|---|---|
| 2008 - 2010 | 0 (0.0%) | tham chiếu |  |
| 2011 - 2013 | 54 (47.4%) | 0.732 | n_prior_hf_adm, admission_location_group, days_since_last_discharge |
| 2014 - 2016 | 84 (73.7%) | 0.863 | n_prior_hf_adm, admission_type_group, admission_location_group |
| 2017 - 2019 | 90 (78.9%) | 0.956 | admission_location_group, n_prior_hf_adm, days_since_last_discharge |
| 2020 - 2022 | 91 (79.8%) | 0.989 | admission_location_group, days_since_last_discharge, first_admission |

Bộ phân loại miền: AUC ≈ 0.5 nghĩa là không phân biệt được lô mới với lô tham chiếu (không drift); AUC càng cao, dữ liệu càng khác.

**Drift mã hóa ICD-9 → ICD-10:** chênh lệch tỷ lệ cờ bệnh nền lớn nhất giữa các nhóm phiên bản ICD: hx_stroke (+0.431), hx_afib (+0.382), hx_hypertension (+0.355), hx_prior_mi (+0.275), hx_copd (+0.220).

**Drift thật hay do cách ghi dữ liệu?** Đặc trưng tiền sử đếm trên toàn bộ quá khứ có trong cơ sở dữ liệu, nên lô sau có cửa sổ nhìn lại dài hơn. Thay đổi trung bình từ lô đầu đến lô cuối: n_prior_hf_adm -87%, days_since_last_discharge -66%, first_admission +343%, n_prior_adm_365d -70% → **không ủng hộ giả thuyết cửa sổ nhìn lại (hai nhóm thay đổi tương đương): drift tiền sử là thật**.

| Giai đoạn | AUC miền (đủ đặc trưng) | Bỏ tiền sử không giới hạn | Bỏ thêm mã hành chính + ICD |
|---|---|---|---|
| 2011 - 2013 | 0.732 | 0.714 | 0.688 |
| 2014 - 2016 | 0.863 | 0.838 | 0.800 |
| 2017 - 2019 | 0.956 | 0.939 | 0.906 |
| 2020 - 2022 | 0.989 | 0.982 | 0.956 |

AUC còn lại ở cột cuối là drift của chính bệnh nhân, xét nghiệm, sinh hiệu — phần đáng lo cho mô hình.

**Đổi cách mã hóa `admission_location_group`:** giá trị mới xuất hiện —, biến mất ['EMERGENCY_ROOM'] → PSI rất lớn của biến này là do đổi danh mục, không phải bệnh nhân.


**Drift mô hình:** huấn luyện trên 2008 - 2010, 2011 - 2013 (PR-AUC CV nội bộ 0.275), rồi đánh giá trên các giai đoạn sau:

| Giai đoạn | n | Tỷ lệ | ROC-AUC | PR-AUC | PR lift | ECE | O/E | O/E sau hiệu chỉnh lại |
|---|---|---|---|---|---|---|---|---|
| 2014 - 2016 | 9,555 | 5.5% | 0.834 | 0.280 | 5.1 | 0.0056 | 1.04 | 0.93 |
| 2017 - 2019 | 7,389 | 6.6% | 0.835 | 0.361 | 5.4 | 0.0091 | 1.15 | 1.02 |
| 2020 - 2022 | 4,394 | 7.9% | 0.833 | 0.348 | 4.4 | 0.0181 | 1.26 | 1.00 |

Biện pháp xử lý khi phát hiện drift: cập nhật lại intercept trên một nửa số bệnh nhân của giai đoạn mới, rồi đánh giá trên nửa còn lại. Cách này không cần huấn luyện lại mô hình.

**Drift giải thích:** so thứ hạng SHAP của mô hình huấn luyện riêng từng giai đoạn với giai đoạn `2008 - 2010`: 2011 - 2013 ρ=0.81; 2014 - 2016 ρ=0.75; 2017 - 2019 ρ=0.70; 2020 - 2022 ρ=0.61.

![Drift](figures/drift.png) ![PSI](figures/drift_psi.png)

### 6b. Phát hiện drift rồi làm gì: so 3 chiến lược bảo trì

Huấn luyện ban đầu trên 2008 - 2010, 2011 - 2013. Khi đánh giá mỗi lô chỉ dùng nhãn của các lô trước đó.

| Giai đoạn | Chiến lược | PR-AUC | ROC-AUC | O/E | ECE |
|---|---|---|---|---|---|
| 2014 - 2016 | static | 0.280 | 0.834 | 1.04 | 0.0056 |
| 2014 - 2016 | recalibrate | 0.280 | 0.834 | 1.04 | 0.0056 |
| 2014 - 2016 | retrain | 0.280 | 0.834 | 1.04 | 0.0056 |
| 2017 - 2019 | static | 0.361 | 0.835 | 1.15 | 0.0091 |
| 2017 - 2019 | recalibrate | 0.361 | 0.835 | 1.10 | 0.0076 |
| 2017 - 2019 | retrain | 0.365 | 0.834 | 1.14 | 0.0093 |
| 2020 - 2022 | static | 0.348 | 0.833 | 1.26 | 0.0181 |
| 2020 - 2022 | recalibrate | 0.348 | 0.833 | 1.16 | 0.0128 |
| 2020 - 2022 | retrain | 0.374 | 0.833 | 1.20 | 0.0154 |

![Bảo trì](figures/maintenance.png)

## 7. Quy trình xem xét thủ công

Đánh giá trên tập test: **50.3%** số ca vào hàng đợi; hàng đợi bắt được **88.5%** số ca tử vong. Tỷ lệ tử vong trong hàng đợi là 8.6%, ngoài hàng đợi là 1.1%.

| Lý do | % ca | Tỷ lệ tử vong trong nhóm |
|---|---|---|
| HIGH_RISK | 7.0% | 32.4% |
| NEAR_THRESHOLD | 2.6% | 15.8% |
| LOW_CONFIDENCE | 9.6% | 25.2% |
| CONFORMAL_AMBIGUOUS | 33.4% | 4.5% |
| MISSING_KEY_LAB | 5.2% | 2.5% |
| HIGH_MISSINGNESS | 5.1% | 2.7% |
| OUT_OF_RANGE | 0.0% | – |
| OUT_OF_DISTRIBUTION | 7.6% | 12.5% |

Ưu tiên: 1 = HIGH_RISK, 2 = NEAR_THRESHOLD/LOW_CONFIDENCE, 3 = chỉ do chất lượng dữ liệu. Trạng thái review là PENDING → IN_REVIEW → REVIEWED | ESCALATED (`contracts/api_contract.md`). LOW_CONFIDENCE dùng độ lệch chuẩn giữa 5 mô hình fold. Ngưỡng này lấy theo phân vị trên dữ liệu phát triển, mà mỗi dòng ở đó đã được 4/5 mô hình nhìn thấy, nên tỷ lệ cờ thực tế trên dữ liệu mới cao hơn dự kiến; số đo trên test phản ánh đúng hơn.

**Luật "độ tin cậy thấp" có bắt đúng ca khó không?**

| Nhóm | n | % ca | Tỷ lệ dương | Brier | ROC-AUC | ECE |
|---|---|---|---|---|---|---|
| Bị gắn cờ tin cậy thấp | 5,459 | 49.6% | 8.3% | 0.0632 | 0.797 | 0.0045 |
| Còn lại | 5,549 | 50.4% | 1.6% | 0.0137 | 0.842 | 0.0045 |

Brier chuẩn hóa nhóm bị gắn cờ / nhóm còn lại = 0.95 (> 1 nghĩa là mô hình thật sự kém hơn ở nhóm bị gắn cờ, luật có tác dụng).

**Ngưỡng HIGH_RISK của hàng đợi:** 0.163 theo ngưỡng mức HIGH (tối đa F1).

**Từng lý do độ tin cậy thấp, xét riêng** (Brier chuẩn hóa nhóm cờ / phần còn lại; > 1 = lý do có tác dụng):

| Lý do | % ca | Tỷ lệ dương | ROC-AUC nhóm cờ | ROC-AUC còn lại | Brier chuẩn hóa | Có tác dụng? |
|---|---|---|---|---|---|---|
| LOW_CONFIDENCE | 9.6% | 25.2% | 0.708 | 0.791 | 0.95 | KHÔNG |
| NEAR_THRESHOLD | 2.6% | 15.8% | 0.588 | 0.856 | 1.23 | có |
| MISSING_KEY_LAB | 5.2% | 2.5% | 0.825 | 0.855 | 0.82 | KHÔNG |
| HIGH_MISSINGNESS | 5.1% | 2.7% | 0.864 | 0.854 | 0.83 | KHÔNG |
| OUT_OF_RANGE | 0.0% | – | – | – | – | không đủ dữ liệu |
| OUT_OF_DISTRIBUTION | 7.6% | 12.5% | 0.828 | 0.850 | 0.95 | KHÔNG |
| CONFORMAL_AMBIGUOUS | 33.4% | 4.5% | 0.622 | 0.911 | 1.33 | có |

**Conformal Mondrian (α = 0.10):** độ phủ thực tế lớp 0 = 90.0%, lớp 1 = 89.8% (mục tiêu ≥ 90.0%, đo trên test). Tập {0, 1} (mô hình không loại được lớp nào): 33.4% số ca, vùng xác suất [0.021, 0.096]; tập rỗng 0.0%.

**Hàng đợi theo năng lực review** (xếp theo ưu tiên rồi xác suất; chỉ xem được x% số ca):

| Năng lực | Số ca xem | % ca dương bắt được | Tỷ lệ dương trong phần xem | Ngoài phần xem | Ca có cờ nhưng không kịp xem |
|---|---|---|---|---|---|
| 5.0% | 550 | 38.0% | 37.3% | 3.2% | 4,991 |
| 10.0% | 1,101 | 54.9% | 26.9% | 2.5% | 4,440 |
| 15.0% | 1,651 | 63.3% | 20.7% | 2.1% | 3,890 |
| 20.0% | 2,202 | 69.6% | 17.0% | 1.9% | 3,339 |

![Risk–coverage](figures/risk_coverage.png)

## 7b. Phân tích độ nhạy của thiết kế bài toán

| Mã | Câu hỏi | n | Tỷ lệ dương | PR-AUC | PR lift | ROC-AUC | O/E | Ghi chú |
|---|---|---|---|---|---|---|---|---|
| C0 | Toàn bộ tập phát triển (mốc so sánh) | 62,760 | 4.9% | 0.307 | 6.3 | 0.842 | 1.02 |  |
| C2 | Chỉ ca đã có chẩn đoán suy tim từ lần nhập viện trước (suy tim đã biết lúc vào viện) | 37,885 | 3.9% | 0.284 | 7.2 | 0.841 | 0.99 | Cohort chọn bằng ICD lúc xuất viện; tập con này không phụ thuộc thông tin đó |
| C3 | Chỉ lượt nhập viện đầu tiên của mỗi bệnh nhân (các dòng độc lập) | 25,743 | 6.1% | 0.328 | 5.3 | 0.836 | 1.04 |  |
| C5 | Bỏ số lần xét nghiệm và mọi cờ _missing (mô hình có học hành vi bệnh viện không?) | 62,760 | 4.9% | 0.297 | 6.1 | 0.841 | 1.02 | bỏ 22 cột; xác suất chưa hiệu chỉnh nên chỉ so PR/ROC-AUC |
| C4 | Tính xuất viện về hospice là tử vong (P1') | – | – | – | – | – | – | Gold riêng với nhãn data_spark.labels --hospice-as-death (run_batch.sh C4); kết quả ở results/trust/p1_c4/ |
| C6 | Bỏ phép đo có storetime NULL | – | – | – | – | – | – | chạy data_spark.features --drop-null-storetime → Gold riêng, rồi chạy lại ml.trust.run và so PR-AUC |

## 8. Kết quả trên tập test (mở một lần)

> Lần mở BỔ SUNG (chỉ thêm phân tích, cùng mô hình đã chốt): PR-AUC test lần đầu 0.344, lần này 0.344 (lệch 0.0000).

Test: 11,008 lượt nhập viện, 4,544 bệnh nhân, 539 ca tử vong. CI 95% bootstrap theo bệnh nhân.

| Mô hình | PR-AUC | ROC-AUC | F1 | Brier | ECE | Slope | O/E | Độ nhạy | PPV |
|---|---|---|---|---|---|---|---|---|---|
| **XGBoost** | 0.344 (0.304–0.388) | 0.856 (0.840–0.871) | 0.380 (0.348–0.414) | 0.0382 (0.0353–0.0414) | 0.0047 | 1.05 | 1.01 | 46.0% | 32.4% |
| LightGBM | 0.327 (0.288–0.368) | 0.853 (0.837–0.869) | 0.369 (0.338–0.401) | 0.0385 (0.0355–0.0417) | 0.0025 | 1.03 | 0.98 | 48.4% | 29.9% |
| LogisticRegression | 0.303 (0.265–0.348) | 0.835 (0.817–0.853) | 0.349 (0.314–0.385) | 0.0394 (0.0365–0.0428) | 0.0036 | 1.00 | 0.99 | 35.3% | 34.6% |

Ma trận nhầm lẫn của XGBoost tại ngưỡng HIGH 0.163: TP 248, FP 518, FN 291, TN 9,951. Hiệu chỉnh: Brier chưa hiệu chỉnh 0.0382 → đã hiệu chỉnh 0.0382.

Tỷ lệ tử vong theo mức nguy cơ trên test: LOW 1.3%, MEDIUM 7.6%, HIGH 32.4%

## 9. Gói mô hình

`p1-xgboost-20261212-f4920db`, gồm model + calibrator + 5 mô hình fold + ngưỡng + luật review + tham chiếu drift + SHA256SUMS. Gói nằm cục bộ ở `artifacts/models/p1/p1-xgboost-20261212-f4920db/`, và đã tải lên `s3://hg-mimic-8057/model-artifacts/p1/p1-xgboost-20261212-f4920db/`. GĐ6 nạp gói bằng `trustworthy_ai.bundle.HeartGuardModel`.
