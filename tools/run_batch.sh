#!/usr/bin/env bash
# Chạy dự án trên EC2 theo LƯỢT (chỉ người vận hành chạy). Mỗi bước ghi log riêng; bước tạo dữ liệu lỗi thì
# dừng cả lượt (các bước sau dùng kết quả của nó); bước độc lập lỗi thì ghi lại và chạy tiếp.
#
#   tmux new -s hg                       # chạy trong tmux để mất SSH không chết job
#   source ~/venv-hg/bin/activate
#   bash tools/run_batch.sh A            # dữ liệu: Gold P1 v1.1, P2, P3 + kiểm tra chất lượng + chia tập
#   bash tools/run_batch.sh B            # mô hình + đánh giá độ tin cậy 3 bài + phân tích C6
#   bash tools/run_batch.sh C            # benchmark (máy chỉ chạy việc này)
#   bash tools/run_batch.sh D            # SAU BUỔI HỌP CHỐT: mở test 3 bài + tải gói lên S3
#   bash tools/run_batch.sh AB           # A rồi B liền một mạch (qua đêm)
#   bash tools/run_batch.sh R            # sinh lại bảng/hình báo cáo + số cho slide từ results/
#   bash tools/run_batch.sh V2           # BẢN VÁ sau chấm điểm: benchmark weak/ablation đo lại đúng + đánh giá độ tin
#                                        # cậy 3 bài (conformal, Holm/BH, drift do cách ghi, MNAR, MICE, ràng buộc
#                                        # đơn điệu) + mở test BỔ SUNG cùng mô hình đã chốt + tải gói mới + R
#
# Chạy trên MÁY CÁ NHÂN, không AWS (dữ liệu MIMIC ở thư mục cục bộ, cấu trúc giống bucket):
#   export HG_DATA_ROOT=$HOME/hg-data    # có bronze/mimiciv/3.1/{hosp,icu}/*.csv.gz
#   bash tools/run_batch.sh S            # Bronze → Silver, cohort, nhãn P1/P2/P3 (trên EC2 đã có sẵn trên S3)
#   bash tools/run_batch.sh SABC         # cả 4 lượt liền (qua đêm), rồi họp chốt → D → R
#   Xem tools/local/README.md.
# Tuỳ chọn:  SHUTDOWN=1 bash tools/run_batch.sh AB   → tự tắt máy khi xong (tránh tốn tiền nếu ngủ quên)
#            BENCH_CORES="1 2 4 8" BENCH_REPEATS=3      → cấu hình benchmark (Hùng đề xuất)
# Sau mỗi lượt chạy: python tools/check_results.py --stage <A|B|D> (cổng kiểm tra chất lượng).
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export PYTHONUTF8=1
VERSION="${VERSION:-v1_1}"
BUCKET="${HG_BUCKET:-heartguard-mimic-group11}"   # tài khoản AWS khác: HG_BUCKET=<tên-bucket> bash tools/run_batch.sh ...
if [ -n "${HG_DATA_ROOT:-}" ]; then
  # Chế độ máy cá nhân: mọi đường dẫn bucket → thư mục cục bộ (Python đọc cùng biến này qua configs/data.yaml)
  LOCAL=1
  export HG_DATA_ROOT="${HG_DATA_ROOT%/}"
  B="$HG_DATA_ROOT"; B3="$HG_DATA_ROOT"
  export HG_SPARK_TMP="${HG_SPARK_TMP:-$HG_DATA_ROOT/_spark-tmp}"
  export HG_DRIVER_MEMORY="${HG_DRIVER_MEMORY:-16g}"
  [ -d "$B/bronze/mimiciv/3.1/hosp" ] || [ -d "$B/silver/mimiciv/3.1/hosp" ] || {
    echo "Không thấy $B/bronze/mimiciv/3.1/hosp — tải dữ liệu bằng tools/local/download_mimic.sh trước."; exit 1; }
else
  LOCAL=0
  B="s3a://$BUCKET"
  B3="s3://$BUCKET"
fi
# HG_SMOKE=1: chạy thử cả chuỗi trên MIMIC GIẢ (tools/local/smoke_test.sh) — bỏ đối chiếu số đã kiểm chứng,
# Optuna 3 lượt, bootstrap ít, không coi là dữ liệu thật (không ghi results/trust, không khoá test thật).
SMOKE="${HG_SMOKE:-0}"
EXPECT_P1=(--expect-rows 73768 --expect-positives 3588); CHECK_LOCKED=(--check-locked); TRUST_X=(); TRIALS=50
FEAT_X=(); TRAIN_X=()
if [ "$SMOKE" = "1" ]; then
  EXPECT_P1=(); CHECK_LOCKED=(); TRUST_X=(--synthetic --quick); TRIALS=3; FEAT_X=(--skip-verify); TRAIN_X=(--synthetic-split)
  export BENCH_REPEATS="${BENCH_REPEATS:-1}"
fi
NCPU="$(nproc 2>/dev/null || echo 8)"
JOBS="${JOBS:-$(( NCPU < 8 ? NCPU : 8 ))}"
TOPC="$(( NCPU < 8 ? NCPU : 8 ))"
RUN_ID="$(date -u +%Y%m%dT%H%M%SZ)"
LOG_DIR="$ROOT/reports/runs/$RUN_ID"
mkdir -p "$LOG_DIR"
SUMMARY="$LOG_DIR/summary.tsv"
printf "lượt\tbước\ttrạng thái\tgiây\tlog\n" > "$SUMMARY"
FAILED=0

# step <lượt> <tên> <critical:1|0> <lệnh...>
step() {
  local batch="$1" name="$2" critical="$3"; shift 3
  local log="$LOG_DIR/${batch}_${name}.log" t0=$SECONDS
  echo "[$(date +%H:%M:%S)] ▶ $batch/$name"
  if "$@" > "$log" 2>&1; then
    printf "%s\t%s\tOK\t%s\t%s\n" "$batch" "$name" "$((SECONDS - t0))" "$log" >> "$SUMMARY"
    echo "[$(date +%H:%M:%S)] ✓ $batch/$name ($((SECONDS - t0))s)"
  else
    printf "%s\t%s\tLỖI\t%s\t%s\n" "$batch" "$name" "$((SECONDS - t0))" "$log" >> "$SUMMARY"
    echo "[$(date +%H:%M:%S)] ✗ $batch/$name — xem $log"
    FAILED=1
    if [ "$critical" = "1" ]; then
      echo "Bước tạo dữ liệu lỗi → dừng lượt $batch (các bước sau phụ thuộc bước này)."
      finish 1
    fi
  fi
}

finish() {
  echo; column -t -s $'\t' "$SUMMARY" || cat "$SUMMARY"
  if [ "$LOCAL" = "1" ]; then
    mkdir -p "$B/experiments/logs" && cp -r "$LOG_DIR" "$B/experiments/logs/" || true
  else
    aws s3 sync "$LOG_DIR" "$B3/experiments/logs/$RUN_ID/" --quiet || echo "(không đồng bộ được log lên S3)"
  fi
  git rev-parse --short HEAD > "$LOG_DIR/commit.txt" 2>/dev/null || true
  if [ "${SHUTDOWN:-0}" = "1" ] && [ "$LOCAL" = "0" ]; then echo "Tắt máy sau 2 phút (huỷ: sudo shutdown -c)"; sudo shutdown -h +2; fi
  exit "${1:-$FAILED}"
}

# Chỉ cần khi chạy trên máy cá nhân: trên EC2 Silver, cohort và nhãn đã có sẵn trên S3 từ các giai đoạn trước.
batch_S() {
  if [ ! -d "$B/silver/mimiciv/3.1/hosp/admissions" ]; then
    step S silver 1 python -m data_spark.bronze_to_silver --log "results/benchmark/bronze_to_silver_local.json"
  else
    echo "Silver đã có ($B/silver) — bỏ qua bước silver (xoá thư mục đó nếu muốn tạo lại)."
  fi
  step S cohort 1 python -m data_spark.cohort --out "$B/processed/cohort"
  step S labels 1 python -m data_spark.labels --cohort "$B/processed/cohort" --out "$B/processed/labels"
}

batch_A() {
  step A table_sizes 0 python -m data_spark.scaling sizes
  # Khoẻ: kiểm chứng giá trị bị chặn "<0.01" trước khi tạo Gold v1.1
  step A censored_audit 0 python tools/count_censored_labs.py --root "$B/silver/mimiciv/3.1"
  # P1: dùng nhãn đã có của Hà (không chạy lại cohort/nhãn → không ghi đè dữ liệu thật)
  step A gold_p1 1 python -m data_spark.pipeline_runner --task p1 --steps features validate --version "$VERSION" \
       --labels "$B/processed/labels/p1" --label-col label_mortality "${EXPECT_P1[@]}" "${FEAT_X[@]}"
  step A gold_p2 1 python -m data_spark.pipeline_runner --task p2 --steps features --version "$VERSION"
  step A gold_p3 1 python -m data_spark.pipeline_runner --task p3 --steps features --version "$VERSION"
  # Split P1 được khóa ở Dataset V1 và dùng lại cho Gold v1_1 → nhãn data_version phải là v1
  # (XGBoost/LightGBM từ chối manifest P1 mang nhãn khác). sha256 chỉ băm danh sách bệnh nhân nên không đổi.
  if [ "$LOCAL" = "1" ]; then
    # Máy cá nhân: tạo lại cả 3 split và đối chiếu sha256 với bản đã khóa (cùng Gold + seed → phải trùng)
    for t in p1 p2 p3; do
      local dvx=(); [ "$t" = "p1" ] && dvx=(--data-version v1)
      step A "split_$t" 1 env HG_TASK=$t python -m ml.common.split --gold "$B3/gold/$t/$VERSION/" \
           --out "$B3/splits/$t/v1/split_manifest.json" "${CHECK_LOCKED[@]}" "${dvx[@]}"
    done
  else
    # Bucket mới (tài khoản AWS khác): split P1 chưa có → tạo lại và bắt buộc trùng bản đã khóa
    if ! aws s3 ls "$B3/splits/p1/v1/split_manifest.json" >/dev/null 2>&1; then
      step A split_p1 1 env HG_TASK=p1 python -m ml.common.split --gold "$B3/gold/p1/$VERSION/" \
           --out "$B3/splits/p1/v1/split_manifest.json" "${CHECK_LOCKED[@]}" --data-version v1
    fi
    for t in p2 p3; do
      step A "split_$t" 1 env HG_TASK=$t python -m ml.common.split --gold "$B3/gold/$t/$VERSION/" \
           --out "$B3/splits/$t/v1/split_manifest.json"
    done
    echo "→ Ghi sha256 của split P2/P3 (trong log split_p2/p3) vào configs/splits.yaml rồi commit."
  fi
}

batch_B() {
  local G1="$B3/gold/p1/$VERSION/" S1="$B3/splits/p1/v1/split_manifest.json"
  step B train_lr 0 python -m ml.models.logistic --gold "$G1" --split "$S1" --trials "$TRIALS"
  # Ghi ra file riêng theo phiên bản dữ liệu: script XGBoost/LightGBM không ghi đè kết quả GĐ4 (v1)
  step B train_xgb 0 python -m ml.models.xgboost_model --gold "$G1" --split "$S1" --trials "$TRIALS" --jobs "$JOBS" "${TRAIN_X[@]}" --out "results/models/xgboost_${VERSION}.csv"
  step B train_lgbm 0 python -m ml.models.lightgbm_model --gold "$G1" --split "$S1" --trials "$TRIALS" --jobs "$JOBS" "${TRAIN_X[@]}" --out "results/models/lightgbm_${VERSION}.csv"
  step B compare 0 python -m ml.compare
  for t in p1 p2 p3; do
    step B "trust_$t" 0 env HG_TASK=$t python -m ml.trust.run --gold "$B3/gold/$t/$VERSION/" \
         --split "$B3/splits/$t/v1/split_manifest.json" --jobs "$JOBS" "${TRUST_X[@]}"
  done
  # C6: bỏ phép đo có storetime rỗng → Gold riêng → đánh giá (không đóng gói mô hình)
  step B gold_c6 0 python -m data_spark.features --drop-null-storetime --skip-verify \
       --cohort "$B/processed/cohort" --labels "$B/processed/labels/p1" --label-col label_mortality \
       --out "$B/gold/p1/_c6_no_null_storetime" --report results/data/features_p1_c6.md "${FEAT_X[@]}"
  step B trust_c6 0 env HG_TASK=p1 python -m ml.trust.run --gold "$B3/gold/p1/_c6_no_null_storetime/" \
       --split "$B3/splits/p1/v1/split_manifest.json" --jobs "$JOBS" "${TRUST_X[@]}" --skip-extra --no-bundle \
       --docs-dir results/trust/p1_c6
}

# C4 (phân tích độ nhạy P1'): xuất viện về hospice tính là tử vong → nhãn riêng → Gold riêng → đánh giá CV.
# Cùng tập lượt nhập viện với P1 nên dùng lại split P1 đã khoá; KHÔNG mở test, KHÔNG đóng gói mô hình.
batch_C4() {
  step C4 labels_c4 1 python -m data_spark.labels --cohort "$B/processed/cohort" --out "$B/processed/labels_c4" \
       --hospice-as-death --report results/data/labels_result_c4.md
  step C4 gold_c4 1 python -m data_spark.features --version "$VERSION" --skip-verify \
       --cohort "$B/processed/cohort" --labels "$B/processed/labels_c4/p1_hospice" --label-col label_mortality_hospice \
       --out "$B/gold/p1/_c4_hospice_as_death" --report results/data/features_p1_c4.md "${FEAT_X[@]}"
  step C4 trust_c4 0 env HG_TASK=p1 python -m ml.trust.run --gold "$B3/gold/p1/_c4_hospice_as_death/" \
       --split "$B3/splits/p1/v1/split_manifest.json" --jobs "$JOBS" "${TRUST_X[@]}" --skip-extra --no-bundle \
       --model "${MODEL_P1:-XGBoost}" --docs-dir results/trust/p1_c4
}

# Chỉ chạy lại 3 mô hình + bảng so sánh (khi Gold đã có, không cần chạy lại cả lượt B)
batch_models() {
  local G1="$B3/gold/p1/$VERSION/" S1="$B3/splits/p1/v1/split_manifest.json"
  step M train_xgb 0 python -m ml.models.xgboost_model --gold "$G1" --split "$S1" --trials "$TRIALS" --jobs "$JOBS" "${TRAIN_X[@]}" --out "results/models/xgboost_${VERSION}.csv"
  step M train_lgbm 0 python -m ml.models.lightgbm_model --gold "$G1" --split "$S1" --trials "$TRIALS" --jobs "$JOBS" "${TRAIN_X[@]}" --out "results/models/lightgbm_${VERSION}.csv"
  step M compare 0 python -m ml.compare
}

batch_C() {
  # Cấu hình theo đề xuất của Hùng: m5.2xlarge, driver memory cố định cho mọi lần chạy, pandas chạy CUỐI
  # (có thể hết RAM). Trước khi chạy: df -h / (job có shuffle). Ước lượng thời gian: chạy thử
  #   python -m data_spark.scaling strong --cores 1 --repeats 1   rồi xoá dòng đó khỏi results/benchmark/scaling.csv
  export HG_DRIVER_MEMORY="${HG_DRIVER_MEMORY:-22g}"
  # Event log để xem lại Spark UI (DAG, Stages, SQL plan) bằng History Server sau khi chạy:
  #   $(python -c "import pyspark,os;print(os.path.dirname(pyspark.__file__))")/sbin/start-history-server.sh
  #   rồi mở http://<ip>:18080 (mở cổng 18080 chỉ cho IP của nhóm) hoặc dùng SSH tunnel: ssh -L 18080:localhost:18080 ...
  local EV="/tmp/spark-events"; [ "$LOCAL" = "1" ] && EV="$B/_spark-events"
  export HG_EVENT_LOG="${HG_EVENT_LOG:-file://$EV}"
  mkdir -p "$EV"
  export SPARK_HISTORY_OPTS="-Dspark.history.fs.logDirectory=$EV"
  local STRONG="${BENCH_CORES:-1 2 4 $TOPC}" WEAK="${BENCH_WEAK_CORES:-2 4 $TOPC}"
  [ "$TOPC" -le 4 ] && STRONG="${BENCH_CORES:-1 2 $TOPC}" && WEAK="${BENCH_WEAK_CORES:-1 2 $TOPC}"
  step C bench_funnel 0 python -m data_spark.scaling funnel
  step C bench_strong 0 python -m data_spark.scaling strong --cores $STRONG --repeats "${BENCH_REPEATS:-3}"
  step C bench_weak 0 python -m data_spark.scaling weak --cores $WEAK --repeats "${BENCH_REPEATS:-3}"
  step C bench_ablation 0 python -m data_spark.scaling ablation --cores "$TOPC" --repeats "${BENCH_REPEATS:-3}"
  step C bench_pandas 0 python -m data_spark.scaling pandas
  step C bench_report 0 python -m data_spark.scaling report
  if [ "$LOCAL" = "1" ]; then
    echo "→ Dọn Gold tạm của benchmark: rm -rf $B/gold/p1/_bench_*"
  else
    echo "→ Dọn Gold tạm của benchmark: aws s3 rm --recursive $B3/gold/p1/ --exclude '*' --include '_bench_*'"
  fi
}

batch_D() {
  local ok=""; [ "$SMOKE" = "1" ] && ok="MO-TEST"
  [ -n "$ok" ] || read -r -p "Nhóm đã họp chốt mô hình và check_results --stage B đã PASS? Gõ MO-TEST để tiếp tục: " ok
  [ "$ok" = "MO-TEST" ] || { echo "Huỷ."; exit 1; }
  for t in p1 p2 p3; do
    local extra=(); var="MODEL_${t^^}"; [ -n "${!var:-}" ] && extra=(--model "${!var}")
    step D "open_test_$t" 0 env HG_TASK=$t python -m ml.trust.run --gold "$B3/gold/$t/$VERSION/" \
         --split "$B3/splits/$t/v1/split_manifest.json" --jobs "$JOBS" "${TRUST_X[@]}" --open-test --upload "${extra[@]}"
  done
}

# Sinh lại bảng LaTeX, hình và số cho slide từ results/ (không cần Spark, chạy được cả trên Windows)
batch_R() {
  step R report_assets 0 python tools/build_report_assets.py
  echo "→ Biên dịch báo cáo: cd report && latexmk -xelatex main.tex · Slide: node report/slides/build_slides_short.js report/HeartGuard_AI_Nhom11.pptx"
}

# Bản vá sau chấm điểm. Không đổi mô hình đã chốt: --model lấy từ test_lock.json của lần mở đầu; --addendum
# kiểm tra PR-AUC test tái tạo đúng số cũ (lệch > 0.005 thì check_results --stage D báo FAIL).
batch_V2() {
  export HG_DRIVER_MEMORY="${HG_DRIVER_MEMORY:-22g}"
  local WEAK="${BENCH_WEAK_CORES:-2 4 $TOPC}"
  [ "$TOPC" -le 4 ] && WEAK="${BENCH_WEAK_CORES:-1 2 $TOPC}"
  step V2 bench_weak_inputs 0 python -m data_spark.scaling weak-inputs --cores $WEAK
  # Lượt weak/ablation cũ đo sai (xem data_spark/scaling.py): bỏ khỏi scaling.csv, giữ strong
  step V2 bench_drop_old 0 python - <<'PY'
import pandas as pd
p = "results/benchmark/scaling.csv"
d = pd.read_csv(p)
d[~d["mode"].isin(["weak", "ablation"])].to_csv(p, index=False)
PY
  step V2 bench_weak 0 python -m data_spark.scaling weak --cores $WEAK --repeats "${BENCH_REPEATS:-3}"
  step V2 bench_ablation 0 python -m data_spark.scaling ablation --cores "$TOPC" --repeats "${BENCH_REPEATS:-3}"
  step V2 bench_report 0 python -m data_spark.scaling report
  for t in p1 p2 p3; do
    local model
    model="$(python -c "import json;f=json.load(open('results/trust/$t/test_lock.json'))['openings'][0]['model_version'].split('-')[1];print({'xgboost':'XGBoost','lightgbm':'LightGBM','logisticregression':'LogisticRegression'}[f])")" \
      || { echo "Không đọc được mô hình đã chốt của $t"; FAILED=1; continue; }
    step V2 "trust_$t" 0 env HG_TASK=$t python -m ml.trust.run --gold "$B3/gold/$t/$VERSION/" \
         --split "$B3/splits/$t/v1/split_manifest.json" --jobs "$JOBS" "${TRUST_X[@]}" --model "$model" \
         --open-test --upload --addendum "Bản vá sau chấm điểm: conformal, Holm/BH, drift do cách ghi, MNAR, MICE, ràng buộc đơn điệu"
  done
  step V2 check_d 0 python tools/check_results.py --stage D
  batch_R
  if [ "$LOCAL" = "1" ]; then echo "→ Dọn: rm -rf $B/silver/mimiciv/3.1_weak_* $B/processed/_weak_* $B/gold/p1/_bench_*"
  else echo "→ Dọn: aws s3 rm --recursive $B3/ --exclude '*' --include '*_weak_*' --include 'gold/p1/_bench_*'"; fi
}

case "${1:-}" in
  S) batch_S ;; A) batch_A ;; B) batch_B ;; C) batch_C ;; D) batch_D ;; R) batch_R ;;
  AB) batch_A; batch_B ;;
  SA) batch_S; batch_A ;;
  SAB) batch_S; batch_A; batch_B ;;
  SABC) batch_S; batch_A; batch_B; batch_C ;;
  MODELS) batch_models ;;
  C4) batch_C4 ;;
  V2) batch_V2 ;;
  *) echo "Dùng: bash tools/run_batch.sh S|A|B|C|D|R|V2|AB|SA|SAB|SABC|MODELS|C4  (D: đặt MODEL_P1=LogisticRegression … nếu nhóm chọn mô hình khác mô hình tốt nhất theo CV)"; exit 1 ;;
esac
finish "$FAILED"
