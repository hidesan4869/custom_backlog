"use client";

import {
  LayoutDashboard,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Circle,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { staggerContainer, staggerItem } from "@/lib/animations";
import { TASK_STATUSES, STATUS_COLORS } from "@/lib/constants";
import { formatDistanceToNow } from "date-fns";
import { ja } from "date-fns/locale";
import type { ProjectWithDetails } from "@/types/project";

interface TaskStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
  overdue: number;
}

interface ActivityItem {
  id: string;
  action: string;
  createdAt: Date;
  user: { displayName: string | null };
}

interface ProjectDashboardProps {
  project: ProjectWithDetails;
  taskStats: TaskStats;
  recentActivity: ActivityItem[];
}

/** ステータスカードのアイコン */
const STATUS_ICONS = {
  open: Circle,
  in_progress: Clock,
  resolved: CheckCircle2,
  closed: CheckCircle2,
} as const;

/** プロジェクトダッシュボード */
export function ProjectDashboard({
  project,
  taskStats,
  recentActivity,
}: ProjectDashboardProps) {
  return (
    <div className="space-y-6">
      {/* プロジェクトヘッダー */}
      <div>
        <h1 className="text-2xl font-bold text-white">{project.name}</h1>
        {project.description && (
          <p className="text-sm text-white/50 mt-1">{project.description}</p>
        )}
      </div>

      {/* ステータス別サマリーカード */}
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {(
          [
            { key: "open", count: taskStats.open },
            { key: "in_progress", count: taskStats.inProgress },
            { key: "resolved", count: taskStats.resolved },
            { key: "closed", count: taskStats.closed },
          ] as const
        ).map(({ key, count }) => {
          const Icon = STATUS_ICONS[key];
          const colorClass = STATUS_COLORS[key];
          return (
            <motion.div key={key} variants={staggerItem}>
              <GlassCard animated={false} className="p-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${colorClass.split(" ")[1]} border ${colorClass.split(" ")[2]}`}
                  >
                    <Icon className={`h-4 w-4 ${colorClass.split(" ")[0]}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">{count}</p>
                    <p className="text-xs text-white/50">
                      {TASK_STATUSES[key]}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 期限切れタスク */}
        <GlassCard animated={false} className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <h2 className="font-semibold text-white">期限切れ</h2>
            {taskStats.overdue > 0 && (
              <span className="glass-badge text-red-400 bg-red-500/20 border border-red-500/30">
                {taskStats.overdue}
              </span>
            )}
          </div>
          {taskStats.overdue === 0 ? (
            <p className="text-sm text-white/40 py-4 text-center">
              期限切れのタスクはありません
            </p>
          ) : (
            <p className="text-sm text-white/50">
              {taskStats.overdue} 件のタスクが期限を過ぎています
            </p>
          )}
        </GlassCard>

        {/* 直近のアクティビティ */}
        <GlassCard animated={false} className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <LayoutDashboard className="h-4 w-4 text-blue-400" />
            <h2 className="font-semibold text-white">アクティビティ</h2>
          </div>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-white/40 py-4 text-center">
              アクティビティはまだありません
            </p>
          ) : (
            <div className="space-y-3">
              {recentActivity.slice(0, 5).map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-2 text-sm"
                >
                  <ArrowRight className="h-3 w-3 text-white/30 mt-1 shrink-0" />
                  <div>
                    <span className="text-white/70">
                      {activity.user.displayName ?? "不明"}
                    </span>
                    <span className="text-white/50 ml-1">
                      {activity.action}
                    </span>
                    <p className="text-xs text-white/30 mt-0.5">
                      {formatDistanceToNow(new Date(activity.createdAt), {
                        addSuffix: true,
                        locale: ja,
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* メンバー一覧 */}
      <GlassCard animated={false} className="p-5">
        <h2 className="font-semibold text-white mb-4">メンバー</h2>
        <div className="flex flex-wrap gap-3">
          {project.members.map((member) => (
            <div
              key={member.id}
              className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/80 to-indigo-500/80 text-[9px] font-bold text-white">
                {(member.user.displayName ?? member.user.email)
                  ?.slice(0, 2)
                  ?.toUpperCase()}
              </div>
              <span className="text-sm text-white/70">
                {member.user.displayName ?? member.user.email}
              </span>
              <span className="text-[10px] text-white/40 glass-badge">
                {member.role}
              </span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
