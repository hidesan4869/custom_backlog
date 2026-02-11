/** タスクステータス */
export const TASK_STATUSES = {
  open: "未対応",
  in_progress: "処理中",
  resolved: "処理済み",
  closed: "完了",
} as const;

/** タスク優先度 */
export const TASK_PRIORITIES = {
  high: "高",
  medium: "中",
  low: "低",
} as const;

/** プロジェクトロール */
export const PROJECT_ROLES = {
  admin: "管理者",
  member: "メンバー",
  viewer: "閲覧者",
} as const;

/** 優先度カラー */
export const PRIORITY_COLORS = {
  high: "text-red-400 bg-red-500/20 border-red-500/30",
  medium: "text-yellow-400 bg-yellow-500/20 border-yellow-500/30",
  low: "text-blue-400 bg-blue-500/20 border-blue-500/30",
} as const;

/** ステータスカラー */
export const STATUS_COLORS = {
  open: "text-gray-400 bg-gray-500/20 border-gray-500/30",
  in_progress: "text-blue-400 bg-blue-500/20 border-blue-500/30",
  resolved: "text-green-400 bg-green-500/20 border-green-500/30",
  closed: "text-purple-400 bg-purple-500/20 border-purple-500/30",
} as const;

/** カテゴリプリセットカラー */
export const PRESET_COLORS = [
  "#EF4444",
  "#F97316",
  "#EAB308",
  "#22C55E",
  "#06B6D4",
  "#3B82F6",
  "#8B5CF6",
  "#EC4899",
] as const;
