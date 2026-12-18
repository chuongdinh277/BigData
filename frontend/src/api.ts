// Lớp gọi API duy nhất của frontend. Mọi URL đi qua /api/v1 (proxy Vite khi dev, nginx khi triển khai).

export type Task = "p1" | "p2" | "p3";
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";
export type ReviewStatus = "PENDING" | "IN_REVIEW" | "REVIEWED" | "ESCALATED";
export type FeatureValue = number | string | null;

export interface TaskInfo {
  task: Task;
  name: string;
  prediction_time: string;
  outcome: string;
  enabled: boolean;
  model_version: string | null;
  thresholds: { low_medium: number; medium_high: number } | null;
  /** Gói mô hình huấn luyện trên dữ liệu GIẢ: xác suất, ngưỡng và giải thích không phải số thật. */
  demo?: boolean;
  error?: string | null;
}

export interface Field {
  name: string;
  dtype: string;
  group: string;
  label: string;
  unit: string;
  valid_range: [number, number] | null;
}

export interface DemoCase {
  case_id: string;
  title: string;
  description: string;
  features: Record<string, FeatureValue>;
}

export interface Contribution {
  feature: string;
  label: string;
  unit: string;
  value: FeatureValue;
  shap: number;
  direction: string;
}

export interface Explanation {
  method: string;
  scale: string;
  base_value: number;
  top_features: Contribution[];
}

export interface InputQuality {
  missing_fields: string[];
  out_of_range_fields: string[];
  warnings: string[];
}

export interface PredictResult {
  task: Task;
  task_name: string;
  case_id: string;
  prediction_id: number;
  model_version: string;
  prediction_time: string;
  probability: number;
  calibrated_probability: number;
  uncertainty_std: number;
  threshold: number;
  risk_level: RiskLevel;
  review: { flag: boolean; reasons: string[]; priority: number; review_id: number | null };
  /** Tập dự đoán conformal (Mondrian, mức phủ 90%): [0], [1], [0, 1] = không phân định, [] = rỗng; null nếu gói cũ. */
  conformal_set?: number[] | null;
  input_quality: InputQuality;
  explanation?: Explanation;
  disclaimer: string;
}

export interface Audit {
  id: number;
  old_status: string | null;
  new_status: string;
  actor: string;
  decision: string | null;
  note: string | null;
  at: string;
}

export interface Review {
  id: number;
  prediction_id: number;
  case_id: string;
  task: Task;
  risk_level: RiskLevel;
  calibrated_probability: number;
  trigger_reasons: string[];
  priority: number;
  status: ReviewStatus;
  reviewer: string | null;
  decision: string | null;
  note: string | null;
  created_at: string;
  updated_at: string;
  prediction: (PredictResult & { features: Record<string, FeatureValue> }) | null;
  audit: Audit[];
}

export interface PredictionRow {
  id: number;
  case_id: string;
  task: Task;
  model_version: string;
  calibrated_probability: number;
  risk_level: RiskLevel;
  review_flag: boolean;
  created_at: string;
  /** Kết cục thật đã ghi (1 = có biến cố, 0 = không), null nếu chưa biết. */
  outcome?: 0 | 1 | null;
}

export interface PdfExtract {
  task: Task;
  model_version: string;
  n_fields: number;
  n_measurements: number;
  n_schema_fields: number;
  fields: Record<string, FeatureValue>;
  /** Dòng gốc trong PDF của từng giá trị, để người dùng đối chiếu. */
  evidence: Record<string, string>;
  notes: string[];
  n_pages: number;
  disclaimer: string;
}

export interface WorklistRow {
  rank: number;
  case_id: string;
  prediction_id: number | null;
  review_id: number | null;
  in_capacity: boolean;
  calibrated_probability: number;
  risk_level: RiskLevel;
  priority: number | null;
  reasons: string[];
  conformal_set: number[] | null;
  n_missing: number;
  top_features: Contribution[] | null;
}

export interface Worklist {
  task: Task;
  model_version: string;
  batch_id: string | null;
  saved: boolean;
  n: number;
  capacity: number;
  k: number;
  n_flagged: number;
  n_high: number;
  expected_events_total: number;
  expected_events_in_capacity: number;
  expected_capture_share: number | null;
  /** Bằng chứng từ tập test V2 ở mức năng lực gần nhất. */
  validated_capture: { capacity: number; positives_captured_share: number; positive_rate_reviewed: number; positive_rate_not_reviewed: number } | null;
  columns_used: number;
  columns_expected: number;
  ignored_columns: string[];
  rows: WorklistRow[];
}

export class ApiError extends Error {
  constructor(public status: number, public detail: unknown) {
    super(typeof detail === "string" ? detail : JSON.stringify(detail));
  }
}

// Khoá cổng quản trị: giữ trong sessionStorage (mất khi đóng tab). Có thể bị chặn (chế độ riêng tư) → chỉ giữ trong bộ nhớ.
const TOKEN_KEY = "hg_admin_token";
let memoryToken: string | null = null;
export const adminToken = {
  get: (): string | null => {
    try {
      return sessionStorage.getItem(TOKEN_KEY) ?? memoryToken;
    } catch {
      return memoryToken;
    }
  },
  set: (t: string | null) => {
    memoryToken = t;
    try {
      if (t) sessionStorage.setItem(TOKEN_KEY, t);
      else sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* bộ nhớ trình duyệt bị chặn: dùng memoryToken */
    }
  },
};

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const token = adminToken.get();
  const res = await fetch(`/api/v1${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "X-Admin-Token": token } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body?.detail ?? res.statusText);
  return body as T;
}

const post = <T>(path: string, data: unknown) => call<T>(path, { method: "POST", body: JSON.stringify(data) });

export const api = {
  health: () => call<{ status: string; models_loaded: Record<string, string>; model_errors: Record<string, string> }>("/health"),
  tasks: () => call<TaskInfo[]>("/tasks"),
  schema: (t: Task) => call<{ task: Task; model_version: string; fields: Field[] }>(`/schema/${t}`),
  cases: (t: Task) => call<DemoCase[]>(`/cases/${t}`),
  predict: (t: Task, case_id: string, features: Record<string, FeatureValue>) =>
    post<PredictResult>(`/predict/${t}`, { case_id, features, options: { explain: true, top_k: 10 } }),
  // Gửi nguyên file PDF làm thân request; máy chủ chỉ đọc trong bộ nhớ, không lưu file
  extractPdf: (t: Task, file: File) =>
    call<PdfExtract>(`/extract/${t}`, { method: "POST", body: file, headers: { "Content-Type": "application/pdf" } }),
  worklist: (t: Task, file: File, capacity: number, save: boolean) =>
    call<Worklist>(`/worklist/${t}?capacity=${capacity}&save=${save}`, { method: "POST", body: file, headers: { "Content-Type": "text/csv" } }),
  worklistTemplate: (t: Task) => `/api/v1/worklist/${t}/template`,
  validate: (t: Task, features: Record<string, FeatureValue>) =>
    post<{ input_quality: InputQuality; model_version: string }>(`/validate/${t}`, { features }),
  predictions: (t?: Task) => call<PredictionRow[]>(`/predictions${t ? `?task=${t}` : ""}`),
  prediction: (id: number) =>
    // features chỉ có khi gọi bằng khoá quản trị (null ở cổng người dùng)
    call<{ id: number; case_id: string; task: Task; features: Record<string, FeatureValue> | null; result: PredictResult; review_id: number | null }>(
      `/predictions/${id}`,
    ),
  reviews: (status?: string, task?: string, limit = 100, offset = 0) => {
    const q = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (status) q.set("status", status);
    if (task) q.set("task", task);
    return call<Review[]>(`/reviews?${q}`);
  },
  reviewStats: () => call<{ by_status: Record<string, number>; open_by_priority: Record<string, number> }>("/reviews/stats"),
  review: (id: number) => call<Review>(`/reviews/${id}`),
  updateReview: (id: number, body: { status: ReviewStatus; reviewer: string; decision?: string; note?: string }) =>
    call<Review>(`/reviews/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  report: (t: Task, kind: string) => call<Record<string, any>>(`/reports/${t}/${kind}`),
  figure: (t: Task, name: string) => `/api/v1/reports/${t}/figures/${name}`,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  drift: (t: Task, records: Record<string, FeatureValue>[]) => post<Record<string, any>>(`/drift/${t}`, { records }),
  // Giám sát sau triển khai (cổng quản trị): kết cục thật + drift dữ liệu/mô hình theo cửa sổ
  setOutcome: (id: number, label: 0 | 1, recorded_by: string, note?: string) =>
    call<{ prediction_id: number; label: number; created: boolean }>(`/predictions/${id}/outcome`, {
      method: "PUT",
      body: JSON.stringify({ label, recorded_by, note }),
    }),
  importOutcomes: (t: Task, file: File) =>
    call<{ matched_by: string; created: number; updated: number; n_not_found: number; not_found: string[]; n_invalid: number }>(
      `/outcomes/${t}/csv`, { method: "POST", body: file, headers: { "Content-Type": "text/csv" } }),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  monitoring: (t: Task, size = 200, mode: "batch" | "day" = "batch") => call<Record<string, any>>(`/monitoring/${t}?size=${size}&mode=${mode}`),
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

/** Cổng quản trị: mọi lời gọi cần khoá (X-Admin-Token) khi máy chủ bật ADMIN_TOKEN. */
export const adminApi = {
  whoami: () => call<{ role: string; auth_enabled: boolean }>("/admin/whoami"),
  data: () => call<Json>("/admin/data"),
  models: () => call<Json[]>("/admin/models"),
  system: () => call<Json>("/admin/system"),
  audit: (limit = 200) => call<Json[]>(`/admin/audit?limit=${limit}`),
};

export const pct = (v: number | null | undefined, d = 1) => (v == null || Number.isNaN(v) ? "–" : `${(100 * v).toFixed(d)}%`);
export const num = (v: number | null | undefined, d = 3) => (v == null || Number.isNaN(v) ? "–" : v.toFixed(d));

export const REASON_TEXT: Record<string, string> = {
  HIGH_RISK: "Nguy cơ cao",
  NEAR_THRESHOLD: "Sát ngưỡng cảnh báo",
  LOW_CONFIDENCE: "Các mô hình bất đồng",
  MISSING_KEY_LAB: "Thiếu xét nghiệm chính",
  HIGH_MISSINGNESS: "Thiếu nhiều dữ liệu",
  OUT_OF_RANGE: "Giá trị ngoài khoảng sinh lý",
  OUT_OF_DISTRIBUTION: "Khác dữ liệu huấn luyện",
  CONFORMAL_AMBIGUOUS: "Mô hình không phân định được (tập conformal gồm cả hai kết cục)",
};

export const reasonText = (r: string) => {
  const [k, detail] = r.split(":");
  return REASON_TEXT[k] ? `${REASON_TEXT[k]}${detail ? `: ${detail}` : ""}` : r;
};
