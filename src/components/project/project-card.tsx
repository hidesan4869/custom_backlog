"use client";

import Link from "next/link";
import { Users, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { staggerItem } from "@/lib/animations";
import type { ProjectWithMembers } from "@/types/project";

interface ProjectCardProps {
  project: ProjectWithMembers;
  /** タスク統計（オプション） */
  taskStats?: {
    total: number;
    completed: number;
  };
}

/** プロジェクトカード */
export function ProjectCard({ project, taskStats }: ProjectCardProps) {
  const progressPercent =
    taskStats && taskStats.total > 0
      ? Math.round((taskStats.completed / taskStats.total) * 100)
      : 0;

  return (
    <motion.div variants={staggerItem}>
      <Link href={`/projects/${project.id}`}>
        <div
          className={cn(
            "glass-card p-5 transition-all duration-300",
            "hover:bg-white/15 hover:shadow-2xl hover:scale-[1.02] cursor-pointer"
          )}
        >
          {/* ヘッダー */}
          <div className="flex items-start gap-3 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/80 to-indigo-500/80 text-sm font-bold text-white shrink-0">
              {project.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-white truncate">
                {project.name}
              </h3>
              {project.description && (
                <p className="text-xs text-white/50 line-clamp-2 mt-0.5">
                  {project.description}
                </p>
              )}
            </div>
          </div>

          {/* メタ情報 */}
          <div className="flex items-center gap-4 text-xs text-white/50">
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              <span>{project.members.length} メンバー</span>
            </div>
            {taskStats && taskStats.total > 0 && (
              <div className="flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                <span>
                  {taskStats.completed}/{taskStats.total} 完了
                </span>
              </div>
            )}
          </div>

          {/* 進捗バー */}
          {taskStats && taskStats.total > 0 && (
            <div className="mt-3">
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-[10px] text-white/40 mt-1 text-right">
                {progressPercent}%
              </p>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
