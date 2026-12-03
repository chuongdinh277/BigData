# Giai đoạn 4: so sánh mô hình

Dữ liệu: Dataset v1_1 (Gold P1). Chia tập theo bệnh nhân 70/15/15, seed 42.
Tất cả số liệu là trên tập validation. Tập test chưa mở.
Chỉ số chính: PR-AUC (tỉ lệ ca tử vong khoảng 4,86%, đoán ngẫu nhiên chỉ được khoảng 0,048).

## Tốt nhất của từng mô hình

| Hạng | Mô hình | Lần chạy | Người | PR-AUC | ROC-AUC | F1 | Brier | Giây |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 1 | XGBoost | S1_xgb_optuna | khoe | 0.3222 | 0.8464 | 0.3616 | 0.0386 | 137.7 |
| 2 | LightGBM | S1_lgbm_optuna | chien | 0.3199 | 0.8456 | 0.3664 | 0.0387 | 175.6 |
| 3 | LogisticRegression | S2_lr_optuna50 | hung | 0.3019 | 0.8344 | 0.3446 | 0.0394 | 14.0 |

## Tất cả các lần chạy

| Hạng | Mô hình | Lần chạy | Người | PR-AUC | ROC-AUC | F1 | Brier | Giây |
|---:|---|---|---|---:|---:|---:|---:|---:|
| 1 | XGBoost | S1_xgb_optuna | khoe | 0.3222 | 0.8464 | 0.3616 | 0.0386 | 137.7 |
| 2 | LightGBM | S1_lgbm_optuna | chien | 0.3199 | 0.8456 | 0.3664 | 0.0387 | 175.6 |
| 3 | LogisticRegression | S2_lr_optuna50 | hung | 0.3019 | 0.8344 | 0.3446 | 0.0394 | 14.0 |
| 4 | LogisticRegression | S0_lr_default | hung | 0.2990 | 0.8334 | 0.3438 | 0.0396 | 2.3 |
| 5 | LogisticRegression | S1_lr_balanced | hung | 0.2874 | 0.8326 | 0.3384 | 0.1578 | 3.6 |
| 6 | LightGBM | S1_lgbm_default | chien | 0.2873 | 0.8393 | 0.3510 | 0.0396 | 1.6 |
| 7 | LightGBM | S1_lgbm_weighted | chien | 0.2712 | 0.8346 | 0.3339 | 0.1120 | 1.6 |
| 8 | XGBoost | S1_xgb_default | khoe | 0.2295 | 0.8034 | 0.3032 | 0.0432 | 1.5 |
| 9 | XGBoost | S1_xgb_weighted | khoe | 0.2196 | 0.7693 | 0.2791 | 0.0791 | 1.5 |

Bảng này sinh tự động bằng `python -m ml.compare`. Muốn cập nhật, chạy lại lệnh sau khi có results.csv mới.
