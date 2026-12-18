import { useEffect, useState } from "react";
import { api, num, pct, reasonText } from "../api";
import { TaskPicker, useTask } from "../components/TaskContext";
import { ErrorBox, Kpis, Table } from "../components/ui";

const TABS = ["Chỉ số", "Hiệu chuẩn", "Thiếu dữ liệu", "Nhóm bệnh nhân", "Review", "Kiểm định V2"] as const;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type R = Record<string, any>;

/** Đánh giá mô hình (cổng quản trị): ROC-AUC, PR-AUC, F1, hiệu chuẩn, mốc lâm sàng, thiếu dữ liệu, nhóm phụ, review. */
export default function Evaluation() {
  const { task } = useTask();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Chỉ số");
  const [d, setD] = useState<Record<string, R>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setD({});
    setError(null);
    ["summary", "metrics", "baselines", "calibration", "robustness", "subgroup", "review", "v2"].forEach((k) =>
      api.report(task, k).then((r) => setD((o) => ({ ...o, [k]: r }))).catch((e) => setError(e.message)));
  }, [task]);

  const fig = (name: string) => <img src={api.figure(task, name)} alt={name} onError={(e) => ((e.target as HTMLImageElement).style.display = "none")} />;
  const m = d.metrics;
  const s = d.summary;

  return (
    <>
      <div className="row">
        <div>
          <h1>Đánh giá mô hình</h1>
          <p className="sub">
            {s ? <>Chạy <code>{s.run_id}</code> · commit <code>{s.git_commit}</code> · {s.real_data ? "dữ liệu thật" : <strong>DỮ LIỆU GIẢ (demo)</strong>} · mô hình chọn: <strong>{s.chosen_model}</strong> ({s.chosen_by})</> : "Đang tải…"}
          </p>
        </div>
        <span className="spacer" />
        <TaskPicker />
      </div>
      <ErrorBox error={error} />
      <div className="seg" style={{ marginBottom: 16 }}>
        {TABS.map((t) => <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      {tab === "Chỉ số" && m && (
        <div className="grid">
          <div className="card">
            <h2>CV 5 fold theo bệnh nhân (train + validation)</h2>
            <Table head={["Mô hình", "PR-AUC", "ROC-AUC", "Brier", "Chênh với mô hình chọn"]}
              rows={(Object.entries(m.cv) as [string, R][]).map(([k, v]: [string, R]) => [k, `${num(v.pr_auc_mean)} ± ${num(v.pr_auc_sd)}`,
                `${num(v.roc_auc_mean)} ± ${num(v.roc_auc_sd)}`, num(v.brier_mean, 4), v.pr_auc_diff_vs_chosen_mean ? num(v.pr_auc_diff_vs_chosen_mean) : "–"])} />
          </div>
          {d.baselines?.baselines_dev && (
            <div className="card">
              <h2>So với mốc sàn và thang điểm lâm sàng</h2>
              <Table head={["Mốc", "n", "Phủ", "ROC-AUC", "PR-AUC", "Mô hình trên cùng tập con"]}
                rows={d.baselines.baselines_dev.map((b: R) => [b.baseline, b.n, pct(b.coverage), num(b.roc_auc), num(b.pr_auc),
                  b.model_pr_auc_same_subset != null ? `ROC ${num(b.model_roc_auc_same_subset)} · PR ${num(b.model_pr_auc_same_subset)}` : ""])} />
            </div>
          )}
          {m.test ? (
            <div className="card">
              <h2>Tập test (mở một lần) · CI 95% bootstrap theo bệnh nhân</h2>
              <Table head={["Mô hình", "PR-AUC", "ROC-AUC", "F1", "Brier", "Độ nhạy", "PPV"]}
                rows={(Object.entries(m.test.models) as [string, R][]).map(([k, v]: [string, R]) => [k,
                  `${num(v.metrics.pr_auc)} [${num(v.ci95.pr_auc[0])}, ${num(v.ci95.pr_auc[1])}]`,
                  `${num(v.metrics.roc_auc)} [${num(v.ci95.roc_auc[0])}, ${num(v.ci95.roc_auc[1])}]`,
                  num(v.metrics.f1), num(v.metrics.brier, 4), pct(v.metrics.recall), pct(v.metrics.precision)])} />
            </div>
          ) : <div className="note">Tập test chưa mở.</div>}
          {m.model_comparison?.vs && (
            <div className="card">
              <h2>Mô hình CV tốt nhất ({m.model_comparison.reference}) so với từng mô hình · bootstrap ghép cặp theo bệnh nhân</h2>
              <Table head={["So với", "Δ PR-AUC [CI95]", "Δ ROC-AUC [CI95]", "Δ Brier [CI95]", "PR-AUC khác có ý nghĩa?"]}
                rows={(Object.entries(m.model_comparison.vs) as [string, R][]).map(([k, v]) => [k,
                  ...["pr_auc", "roc_auc", "brier"].map((x) => v[x] ? `${v[x].diff > 0 ? "+" : ""}${num(v[x].diff, 4)} [${num(v[x].ci95[0], 4)}, ${num(v[x].ci95[1], 4)}]` : "–"),
                  v.pr_auc?.significant ? <span key="s" className="pill LOW">Có</span> : <span key="s" className="pill gray">Không (CI chứa 0)</span>])} />
              <p className="sub" style={{ margin: "6px 0 0" }}>Δ = {m.model_comparison.reference} − mô hình so sánh, tính trên dự đoán ngoài fold. Δ PR-AUC &gt; 0 và Δ Brier &lt; 0 nghĩa là {m.model_comparison.reference} tốt hơn. Luật chọn đặt trước: mô hình phức tạp hơn chỉ được chọn khi hơn mô hình đơn giản có ý nghĩa thống kê về PR-AUC.</p>
            </div>
          )}
          <div className="grid g2 figs">{fig("cv_pr_auc.png")}{fig("learning_curve.png")}</div>
        </div>
      )}

      {tab === "Hiệu chuẩn" && d.calibration && (
        <div className="grid">
          {m?.dev_metrics && (
            <Kpis items={[
              { k: "O/E", v: num(m.dev_metrics.oe_ratio, 3), h: "quan sát / dự đoán (1 = đúng)" },
              { k: "Calibration slope", v: num(m.dev_metrics.calibration_slope, 3), h: "1 = không quá tự tin" },
              { k: "Intercept", v: num(m.dev_metrics.calibration_intercept, 3), h: "0 = không lệch hệ thống" },
              { k: "ECE", v: num(m.dev_metrics.ece, 4), h: "sai số hiệu chuẩn kỳ vọng" },
              { k: "Brier", v: num(m.dev_metrics.brier, 4), h: `skill ${num(m.dev_metrics.brier_skill, 3)}` },
            ]} />
          )}
          {s?.chosen_model && d.calibration.calibration?.[s.chosen_model]?.comparison && (
            <div className="card">
              <h2>Chọn phương pháp hiệu chuẩn cho {s.chosen_model} (ngoài fold) · đang dùng: {d.calibration.calibration[s.chosen_model].method}</h2>
              <Table head={["Phương pháp", "Brier", "ECE", "Slope", "O/E", "ROC-AUC", "PR-AUC"]}
                rows={(Object.entries(d.calibration.calibration[s.chosen_model].comparison) as [string, R][]).map(([k, v]) => [
                  k === d.calibration.calibration[s.chosen_model].method ? <strong key="k">{k} ✓</strong> : k,
                  num(v.brier, 4), num(v.ece, 4), num(v.calibration_slope, 3), num(v.oe_ratio, 3), num(v.roc_auc), num(v.pr_auc)])} />
            </div>
          )}
          {d.calibration.thresholds?.at_high && (
            <div className="card">
              <h2>Ngưỡng mức nguy cơ (chọn trên tập phát triển)</h2>
              <Table head={["Ngưỡng", "Giá trị", "% ca vượt", "Độ nhạy", "PPV", "Độ đặc hiệu", "NPV"]}
                rows={([["LOW → MEDIUM (độ nhạy mục tiêu)", d.calibration.thresholds.at_medium], ["MEDIUM → HIGH", d.calibration.thresholds.at_high]] as [string, R][])
                  .map(([k, v]) => [k, num(v.threshold, 3), pct(v.flag_rate), pct(v.recall), pct(v.precision), pct(v.specificity), pct(v.npv)])} />
            </div>
          )}
          <div className="grid g2 figs">{fig("reliability.png")}{fig("decision_curve.png")}</div>
          <div className="card">
            <h2>Bảng điểm cắt</h2>
            <Table head={["Ngưỡng", "% cảnh báo", "Độ nhạy", "PPV", "Số ca cần xem / 1 ca đúng"]}
              rows={(d.calibration.operating_test ?? d.calibration.operating_dev).map((r: R) => [num(r.threshold, 2), pct(r.alert_rate), pct(r.sensitivity), pct(r.ppv), num(r.nne, 1)])} />
          </div>
        </div>
      )}

      {tab === "Thiếu dữ liệu" && d.robustness && (
        <div className="grid">
          <div className="figs">{fig("robustness.png")}</div>
          <div className="card">
            <Table head={["Thông tin bị che", "% che", "PR-AUC", "Giảm", "O/E"]}
              rows={(d.robustness.robustness_test ?? d.robustness.robustness_dev).map((r: R) => [r.scenario, pct(r.rate, 0), num(r.pr_auc), `${num(r.pr_auc_drop_pct, 1)}%`, num(r.oe_ratio, 2)])} />
          </div>
          {d.robustness.sensitivity?.length > 0 && (
            <div className="card">
              <h2>Phân tích độ nhạy theo giới hạn của dữ liệu (C0–C6)</h2>
              <Table head={["Mã", "Câu hỏi", "n", "Ca dương", "PR-AUC", "ROC-AUC", "PR lift", "O/E", "Ghi chú"]}
                rows={d.robustness.sensitivity.map((r: R) => [<strong key="c">{r.code}</strong>, r.question, r.n, r.n_pos ?? "<10", num(r.pr_auc), num(r.roc_auc), num(r.pr_auc_lift, 2), num(r.oe_ratio, 2), r.note ?? ""])} />
            </div>
          )}
        </div>
      )}

      {tab === "Nhóm bệnh nhân" && d.subgroup && (
        <div className="grid">
          {(d.subgroup.fairness_test ?? d.subgroup.fairness_dev) && (
            <div className="card">
              <h2>Chênh lệch giữa các nhóm (lớn nhất − nhỏ nhất)</h2>
              <Table head={["Thuộc tính", "Số nhóm", "Chênh ROC-AUC", "Chênh độ nhạy", "Chênh FPR", "O/E thấp nhất", "O/E cao nhất", "Nhóm ROC thấp nhất", "Vì sao xét"]}
                rows={(d.subgroup.fairness_test ?? d.subgroup.fairness_dev).map((r: R) => [<code key="a">{r.attribute}</code>, r.n_groups, num(r.roc_auc_gap), pct(r.recall_gap), pct(r.fpr_gap),
                  num(r.oe_ratio_min, 2), num(r.oe_ratio_max, 2), r.worst_roc_group, d.subgroup.subgroup_relevance?.[r.attribute] ?? ""])} />
            </div>
          )}
          {d.subgroup.worst_group_dev && (() => {
            const w = d.subgroup.worst_group_dev;
            return (
              <div className="card">
                <h2>Nhóm hiệu chuẩn kém nhất: {w.attribute} = {w.group} (n {w.n}, {w.n_pos} ca dương)</h2>
                <p className="sub">{w.why_worst}. Tỷ lệ dương trong nhóm {pct(w.causes.positive_rate_group)} so với {pct(w.causes.positive_rate_overall)} toàn bộ; dự đoán trung bình {pct(w.causes.mean_predicted_group)}; tỷ lệ thiếu dữ liệu {pct(w.causes.missing_fraction_group)} so với {pct(w.causes.missing_fraction_overall)}; ROC-AUC nhóm {num(w.causes.roc_auc_group)}.</p>
                <Table head={["", "O/E", "ECE", "Slope", "Brier"]}
                  rows={([["Trước", w.before], ["Sau hiệu chỉnh lại theo nhóm (cross-fit)", w.after_group_recalibration]] as [string, R][])
                    .map(([k, v]) => [k, num(v.oe_ratio, 2), num(v.ece, 3), num(v.calibration_slope, 2), num(v.brier, 4)])} />
                <p className="sub" style={{ margin: "6px 0 0" }}>{w.note}</p>
              </div>
            );
          })()}
          <div className="card">
            <h2>Từng nhóm · CI 95% bootstrap</h2>
            <Table head={["Thuộc tính", "Nhóm", "n", "Ca dương", "ROC-AUC [CI95]", "PR lift", "O/E [CI95]", "ECE", "Độ nhạy", "FPR", "Cảnh báo"]}
              rows={(d.subgroup.subgroup_test ?? d.subgroup.subgroup_dev).map((r: R) => [r.attribute, r.group, r.n, r.n_pos ?? "<10",
                r.roc_auc_ci ? `${num(r.roc_auc)} [${num(r.roc_auc_ci[0])}, ${num(r.roc_auc_ci[1])}]` : num(r.roc_auc),
                num(r.pr_auc_lift, 1),
                Array.isArray(r.oe_ratio_ci) ? `${num(r.oe_ratio, 2)} [${num(r.oe_ratio_ci[0], 2)}, ${num(r.oe_ratio_ci[1], 2)}]` : num(r.oe_ratio, 2),
                num(r.ece, 3), pct(r.recall), pct(r.fpr), r.flags ? <span key="f" className="pill MEDIUM">{r.flags}</span> : ""])} />
          </div>
          <div className="figs">{fig("subgroup_roc.png")}</div>
        </div>
      )}

      {tab === "Review" && d.review && (
        <div className="grid">
          <div className="grid g2 figs">{fig("risk_coverage.png")}</div>
          {(() => {
            const cv = d.review.confidence_validation_test ?? d.review.confidence_validation_dev;
            return cv?.low_confidence?.brier != null ? (
              <div className="card">
                <h2>Luật "độ tin cậy thấp" có bắt đúng ca khó không?</h2>
                <Table head={["Nhóm", "n", "Tỷ lệ dương", "Brier", "ROC-AUC", "ECE"]}
                  rows={([["Bị gắn cờ tin cậy thấp", cv.low_confidence], ["Còn lại", cv.confident]] as [string, R][]).map(([n, v]) => [n, v.n, pct(v.positive_rate), num(v.brier, 4), num(v.roc_auc), num(v.ece, 4)])} />
                <p className="sub" style={{ marginTop: 8 }}>Brier chuẩn hóa nhóm cờ / nhóm còn lại = <strong>{num(cv.brier_scaled_ratio_lowconf_vs_confident, 2)}</strong> (lớn hơn 1 nghĩa là luật bắt đúng ca mô hình hay sai).</p>
              </div>
            ) : null;
          })()}
          <div className="card">
            <h2>Năng lực review: xem top x% ca bắt được bao nhiêu ca dương?</h2>
            <Table head={["% ca được xem", "Số ca", "% ca dương bắt được", "Tỷ lệ dương trong hàng đợi"]}
              rows={(d.review.capacity_dev ?? []).map((r: R) => [pct(r.review_share, 0), r.n_reviewed, pct(r.positives_captured_share), pct(r.positive_rate_in_queue)])} />
          </div>
        </div>
      )}

      {tab === "Kiểm định V2" && d.v2 && (() => {
        const v = d.v2;
        const cf = v.conformal_test;
        const sg = v.subgroup_tests_test?.summary;
        const mono = v.monotone?.diff_monotone_minus_base?.pr_auc;
        const verdict: Record<string, string> = { H1: "Chia công trong họ cột", H2: "Tín hiệu xu hướng", H3: "Chưa giải thích được" };
        return (
          <div className="grid">
            {v.addendum_consistency && (
              <p className="sub" style={{ margin: 0 }}>
                Tập test được mở lần hai dạng <em>addendum</em> (cùng mô hình, cùng ngưỡng, chỉ thêm phân tích). Kiểm tra tự động: PR-AUC lần hai lệch
                lần đầu {num(v.addendum_consistency.max_abs_pr_auc_diff, 4)} (cho phép ≤ 0.005): PR-AUC {num(v.addendum_consistency.pr_auc?.previous, 4)} → {num(v.addendum_consistency.pr_auc?.now, 4)}.
              </p>
            )}
            {cf && (
              <div className="card">
                <h2>Conformal prediction (Mondrian theo lớp, mức phủ {pct(cf.target_coverage, 0)})</h2>
                <Kpis items={[
                  { k: "Độ phủ lớp 0", v: pct(cf.coverage_class0), h: `mục tiêu ${pct(cf.target_coverage, 0)}` },
                  { k: "Độ phủ lớp 1", v: pct(cf.coverage_class1), h: `mục tiêu ${pct(cf.target_coverage, 0)}` },
                  { k: "Không phân định", v: pct(cf.share_ambiguous, 0), h: "tập {0, 1}" },
                  { k: "Vùng không phân định", v: `${num(cf.band?.[0], 3)}–${num(cf.band?.[1], 3)}`, h: "xác suất đã hiệu chuẩn" },
                ]} />
                <p className="sub" style={{ marginTop: 8 }}>Độ phủ đạt cam kết ở cả hai lớp trên tập test. Ca có tập {"{0, 1}"} là ca mô hình thật sự không phân định được ở mức tin cậy này: gắn cờ <code>CONFORMAL_AMBIGUOUS</code>.</p>
              </div>
            )}
            {v.confidence_by_reason_test && (
              <div className="card">
                <h2>Từng luật review có thật sự bắt ca khó? (test)</h2>
                <Table head={["Luật", "n", "Tỷ lệ cờ", "Tỷ lệ dương", "ROC-AUC trong nhóm cờ", "ROC-AUC còn lại", "Brier chuẩn hoá cờ/còn lại", "Hiệu quả?"]}
                  rows={v.confidence_by_reason_test.map((r: R) => [reasonText(r.reason), r.n, pct(r.share), pct(r.positive_rate), num(r.roc_auc_flagged), num(r.roc_auc_rest), num(r.brier_scaled_ratio, 2),
                    r.works == null ? "–" : r.works ? <span key="y" className="pill LOW">Có</span> : <span key="n" className="pill HIGH">Không</span>])} />
                <p className="sub" style={{ marginTop: 8 }}>Brier chia cho Brier của mô hình chỉ đoán tỷ lệ nền, để so công bằng giữa nhóm có tỷ lệ dương khác nhau. Lớn hơn 1: mô hình sai nhiều hơn ở nhóm bị gắn cờ, tức luật bắt đúng ca khó.</p>
              </div>
            )}
            {v.capacity_queue_test && (
              <div className="card">
                <h2>Hàng đợi theo năng lực (test): thứ tự dùng trong Danh sách ưu tiên</h2>
                <Table head={["Năng lực", "Số ca được xem", "% ca dương bắt được", "Tỷ lệ dương trong nhóm được xem", "Tỷ lệ dương nhóm không xem", "Ca có cờ bị tràn"]}
                  rows={v.capacity_queue_test.map((r: R) => [pct(r.capacity, 0), r.n_reviewed, pct(r.positives_captured_share), pct(r.positive_rate_reviewed), pct(r.positive_rate_not_reviewed), r.overflow_flagged_not_reviewed])} />
              </div>
            )}
            {sg && (
              <div className="card">
                <h2>Nhóm bệnh nhân: hiệu chỉnh đa so sánh ({sg.n_groups_tested} nhóm, α = {sg.alpha})</h2>
                <Table head={["Kiểm định", "Có ý nghĩa (thô)", "Sau Holm", "Sau Benjamini–Hochberg", "Còn lại sau Holm"]}
                  rows={[sg.roc, sg.oe].filter(Boolean).map((x: R) => [x.label, x.raw, x.holm, x.bh, (x.significant_after_holm ?? []).join(", ") || "–"])} />
              </div>
            )}
            {v.imputation_dev && (
              <div className="card">
                <h2>So sánh cách xử lý dữ liệu thiếu (dev, che {pct(v.imputation_dev[0]?.mask_rate, 0)} giá trị)</h2>
                <Table head={["Cách", "Số cột", "PR-AUC", "ROC-AUC", "PR-AUC khi che", "ROC-AUC khi che", "O/E khi che"]}
                  rows={v.imputation_dev.map((r: R) => [r.strategy, r.n_features, num(r.pr_auc), num(r.roc_auc), num(r.pr_auc_masked), num(r.roc_auc_masked), num(r.oe_ratio_masked, 2)])} />
              </div>
            )}
            {v.shap_contrary && (
              <div className="card">
                <h2>Đặc trưng có chiều SHAP ngược y văn: kiểm định giả thuyết</h2>
                <Table head={["Đặc trưng", "Y văn", "ρ SHAP–giá trị", "Kết luận", "Giải thích"]}
                  rows={v.shap_contrary.map((r: R) => [<code key="f">{r.feature}</code>, r.expected, num(r.rho_marginal, 2), String(r.verdict).split("+").map((x) => verdict[x] ?? x).join(" + "), <span key="e" style={{ fontSize: 12 }}>{r.explanation}</span>])} />
                {mono && (
                  <p className="sub" style={{ marginTop: 8 }}>
                    Thí nghiệm ép đơn điệu theo y văn ({v.monotone.n_constrained_columns} cột): PR-AUC thay đổi {num(mono.diff, 4)} [CI95 {num(mono.ci95?.[0], 4)}; {num(mono.ci95?.[1], 4)}]
                    {mono.significant ? " — giảm có ý nghĩa: chiều \"ngược\" mang thông tin thật." : " — không khác có ý nghĩa: có thể dùng bản ràng buộc dễ giải thích hơn."}
                  </p>
                )}
              </div>
            )}
            {v.category_shift && (
              <div className="card">
                <h2>Drift danh mục: hạng mục biến mất / xuất hiện</h2>
                <Table head={["Đặc trưng", "Biến mất", "Mới xuất hiện", "Thay đổi lớn nhất (tham chiếu → gần nhất)"]}
                  rows={(Object.values(v.category_shift) as R[]).filter((c) => c?.available).map((c: R) => [<code key="f">{c.feature}</code>, (c.vanished_categories ?? []).join(", ") || "–", (c.new_categories ?? []).join(", ") || "–",
                    (c.largest_changes ?? []).slice(0, 3).map((x: R) => `${x.category} ${pct(x.ref, 0)} → ${pct(x.cur, 0)}`).join(" · ")])} />
              </div>
            )}
          </div>
        );
      })()}
    </>
  );
}
