"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Search, Bell, List, Columns3, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { GlassNavbar } from "@/components/liquid-glass/glass-navbar";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { Breadcrumb } from "@/components/layout/breadcrumb";

interface HeaderProps {
  /** 現在のプロジェクト名（パンくず表示用） */
  projectName?: string;
  /** 現在のプロジェクトID（ビュー切替リンク用） */
  projectId?: string;
}

/** ビュー切替タブの定義 */
const VIEW_TABS = [
  { key: "tasks", label: "一覧", icon: List, path: "tasks" },
  { key: "board", label: "カンバン", icon: Columns3, path: "board" },
  { key: "gantt", label: "ガント", icon: BarChart3, path: "gantt" },
] as const;

/** ダッシュボードヘッダー */
export function Header({ projectName, projectId }: HeaderProps) {
  const pathname = usePathname();

  /** 現在のビューを判定 */
  const currentView = VIEW_TABS.find((tab) =>
    pathname.includes(`/${tab.path}`)
  )?.key;

  return (
    <GlassNavbar>
      <div className="flex flex-1 items-center gap-4">
        {/* パンくず */}
        <Breadcrumb projectName={projectName} />

        {/* ビュー切替タブ（プロジェクト詳細内のみ表示） */}
        {projectId && (
          <div className="ml-4 flex items-center gap-1 rounded-xl bg-white/5 p-1">
            {VIEW_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = currentView === tab.key;
              return (
                <Link
                  key={tab.key}
                  href={`/projects/${projectId}/${tab.path}`}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200",
                    isActive
                      ? "bg-white/15 text-white shadow-sm"
                      : "text-white/50 hover:text-white/70 hover:bg-white/5"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* 右側ツール */}
      <div className="flex items-center gap-3">
        {/* 検索バー */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/40" />
          <GlassInput
            type="search"
            placeholder="検索..."
            className="h-8 w-48 pl-9 text-xs"
          />
        </div>

        {/* 通知アイコン */}
        <button
          className="relative p-2 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="通知"
        >
          <Bell className="h-4 w-4 text-white/60" />
        </button>
      </div>
    </GlassNavbar>
  );
}
