# Kết quả bảng đặc trưng P3 (mốc = xuất viện)

- Phiên bản: `v1_1`; mẫu: toàn bộ
- Số ca trong bảng nhãn ∩ cohort: 75,285
- Số dòng Gold: 75,285; số bệnh nhân: 28,855
- Ca dương (`label_mort90`): 7,571 (10.06%)
- LOS trung bình: 6.8 ngày; có nằm ICU: 24.7%

## Kiểm tra chống rò rỉ (mốc = dischtime)

| Kiểm tra | Kết quả |
|---|---|
| missing_contract_columns | 0 |
| unexpected_columns | 0 |
| forbidden_columns | 0 |
| null_key_rows | 0 |
| null_label_rows | 0 |
| invalid_label_rows | 0 |
| not_in_cohort_rows | 0 |
| prediction_not_dischtime_rows | 0 |
| admittime_mismatch_rows | 0 |
| prediction_before_admission_rows | 0 |
| los_mismatch_rows | 0 |
| icu_days_exceed_los_rows | 0 |
| last_outside_min_max_rows | 0 |
| missing_flag_inconsistent_rows | 0 |
| not_in_labels_rows | 0 |
| label_mismatch_rows | 0 |
| future_event_rows | 0 |
| late_storetime_rows | 0 |
| duplicate_hadm_rows | 0 |

Trạng thái: **PASSED**

Chỉ chứa số liệu tổng hợp, không có dữ liệu cá nhân.
