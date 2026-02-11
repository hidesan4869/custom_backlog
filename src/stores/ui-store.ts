import { create } from "zustand";

interface UIState {
  /** サイドバー展開状態 */
  sidebarOpen: boolean;
  /** サイドバーの開閉を切り替え */
  toggleSidebar: () => void;
  /** サイドバーを明示的に設定 */
  setSidebarOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
