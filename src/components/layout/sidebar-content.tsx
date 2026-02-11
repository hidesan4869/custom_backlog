"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderKanban,
  Plus,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { useUser, useSignOut } from "@/hooks/use-auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { ProjectWithMembers } from "@/types/project";

interface SidebarContentProps {
  /** プロジェクト一覧 */
  projects: ProjectWithMembers[];
  /** 新規プロジェクト作成モーダルを開く */
  onCreateProject?: () => void;
  /** リンククリック時のコールバック（モバイルSheet閉じ等） */
  onNavigate?: () => void;
}

/** サイドバーのコンテンツ部分（コンテナ非依存） */
export function SidebarContent({
  projects,
  onCreateProject,
  onNavigate,
}: SidebarContentProps) {
  const pathname = usePathname();
  const { user } = useUser();
  const { signOut } = useSignOut();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  /** 現在のプロジェクトIDをパスから取得 */
  const activeProjectId = pathname.match(/\/projects\/([^/]+)/)?.[1];

  /** ユーザーのイニシャルを取得 */
  const userInitials = user?.user_metadata?.display_name
    ? (user.user_metadata.display_name as string).slice(0, 2)
    : user?.email?.slice(0, 2)?.toUpperCase() ?? "?";

  return (
    <>
      {/* プロジェクト一覧 */}
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-white/40 uppercase tracking-wider">
            プロジェクト
          </span>
          {onCreateProject && (
            <button
              onClick={onCreateProject}
              className="p-1 rounded-lg hover:bg-white/10 transition-colors"
              aria-label="プロジェクトを作成"
            >
              <Plus className="h-3.5 w-3.5 text-white/50" />
            </button>
          )}
        </div>

        {projects.length === 0 ? (
          <div className="py-8 text-center">
            <FolderKanban className="mx-auto h-8 w-8 text-white/20 mb-2" />
            <p className="text-xs text-white/40">プロジェクトがありません</p>
            {onCreateProject && (
              <GlassButton
                variant="ghost"
                className="mt-3 text-xs"
                onClick={onCreateProject}
              >
                <Plus className="h-3 w-3 mr-1" />
                作成する
              </GlassButton>
            )}
          </div>
        ) : (
          <nav className="space-y-0.5">
            {projects.map((project) => {
              const isActive = activeProjectId === project.id;
              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  onClick={onNavigate}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200",
                    isActive
                      ? "bg-white/15 text-white shadow-sm"
                      : "text-white/60 hover:bg-white/8 hover:text-white/80"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold",
                      isActive
                        ? "bg-gradient-to-br from-blue-500/80 to-indigo-500/80 text-white"
                        : "bg-white/10 text-white/50"
                    )}
                  >
                    {project.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium">{project.name}</p>
                    <p className="text-xs text-white/40">
                      {project.members.length} メンバー
                    </p>
                  </div>
                </Link>
              );
            })}
          </nav>
        )}
      </div>

      {/* 下部のユーザーエリア */}
      <div className="border-t border-white/10 pt-3 mt-3">
        <div className="relative">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-white/8 transition-colors"
          >
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-gradient-to-br from-blue-500/80 to-indigo-500/80 text-[10px] text-white">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 text-left">
              <p className="truncate text-sm text-white/80">
                {(user?.user_metadata?.display_name as string) ?? user?.email}
              </p>
            </div>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-white/40 transition-transform duration-200",
                userMenuOpen && "rotate-180"
              )}
            />
          </button>

          {/* ユーザーメニュー */}
          <AnimatePresence>
            {userMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 4, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute bottom-full left-0 right-0 mb-1 rounded-xl bg-white/10 backdrop-blur-xl border border-white/15 overflow-hidden"
              >
                <Link
                  href="/settings"
                  className="flex items-center gap-2 px-3 py-2.5 text-sm text-white/70 hover:bg-white/10 transition-colors"
                  onClick={() => {
                    setUserMenuOpen(false);
                    onNavigate?.();
                  }}
                >
                  <Settings className="h-3.5 w-3.5" />
                  設定
                </Link>
                <button
                  onClick={() => {
                    setUserMenuOpen(false);
                    signOut();
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-red-400 hover:bg-white/10 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  ログアウト
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
