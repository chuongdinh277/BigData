# Kết quả chạy thử nhãn P1/P2/P3

Thời gian chạy: 2026-12-03T12:25:34.339138+00:00

**Dữ liệu dùng để thử:** chưa ghi nhận.

> Báo cáo chỉ ghi số liệu tổng hợp. Các số đếm nhỏ hơn ngưỡng quy định sẽ được ẩn.

| Nhãn | Số lượt nhập viện | Số bệnh nhân | Ca dương | Tỷ lệ dương |
|---|---:|---:|---:|---:|
| P1 | 73,768 | 30,287 | 3,588 | 0.0486 |
| P2 | 72,666 | 27,870 | 17,796 | 0.2449 |
| P3 | 75,285 | 28,855 | 7,571 | 0.1006 |
| P1_hospice | 73,768 | 30,287 | 5,023 | 0.0681 |

## Số lượt nhập viện bị loại

| Nhãn | Lý do | Số lượt |
|---|---|---:|
| P1 | `invalid_admission_or_discharge_time` | 0 |
| P1 | `discharged_by_prediction_time` | 6,977 |
| P1 | `died_by_prediction_time` | <10 |
| P2 | `missing_discharge_time` | 0 |
| P2 | `died_in_hospital` | 4,005 |
| P2 | `transfer_ama_or_hospice` | 2,321 |
| P2 | `death_within_window_without_readmission` | 1,754 |
| P3 | `missing_discharge_time` | 0 |
| P3 | `died_in_hospital` | 4,005 |
| P3 | `hospice` | 1,456 |

Ở P1, mình cũng đối chiếu `hospital_expire_flag` với `deathtime` và `discharge_location`; có 0 ca không khớp.

P1_hospice (P1', phân tích độ nhạy C4): xuất viện về hospice được tính là tử vong; 1,435 lượt chuyển từ âm sang dương. Tập lượt nhập viện trùng P1.
