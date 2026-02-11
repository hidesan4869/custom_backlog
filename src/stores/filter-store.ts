import { create } from "zustand";

interface FilterState {
  /** ステータスフィルタ */
  statuses: string[];
  /** 優先度フィルタ */
  priorities: string[];
  /** 担当者フィルタ */
  assigneeIds: string[];
  /** カテゴリフィルタ */
  categoryIds: string[];
  /** 期間フィルタ */
  dateRange: { from: string | null; to: string | null };
  /** テキスト検索 */
  search: string;
  /** フィルタ設定 */
  setStatuses: (statuses: string[]) => void;
  setPriorities: (priorities: string[]) => void;
  setAssigneeIds: (ids: string[]) => void;
  setCategoryIds: (ids: string[]) => void;
  setDateRange: (range: { from: string | null; to: string | null }) => void;
  setSearch: (search: string) => void;
  /** 全フィルタをクリア */
  clearAll: () => void;
}

const initialFilters = {
  statuses: [],
  priorities: [],
  assigneeIds: [],
  categoryIds: [],
  dateRange: { from: null, to: null },
  search: "",
};

export const useFilterStore = create<FilterState>((set) => ({
  ...initialFilters,
  setStatuses: (statuses) => set({ statuses }),
  setPriorities: (priorities) => set({ priorities }),
  setAssigneeIds: (ids) => set({ assigneeIds: ids }),
  setCategoryIds: (ids) => set({ categoryIds: ids }),
  setDateRange: (range) => set({ dateRange: range }),
  setSearch: (search) => set({ search }),
  clearAll: () => set(initialFilters),
}));
