"use client";

import { useState } from "react";
import { Plus, FolderKanban } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer } from "@/lib/animations";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { ProjectCard } from "@/components/project/project-card";
import { CreateProjectModal } from "@/components/project/create-project-modal";
import type { ProjectWithMembers } from "@/types/project";

interface ProjectListProps {
  projects: ProjectWithMembers[];
}

/** プロジェクト一覧グリッド */
export function ProjectList({ projects }: ProjectListProps) {
  const [createModalOpen, setCreateModalOpen] = useState(false);

  return (
    <>
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">プロジェクト</h1>
          <p className="text-sm text-white/50 mt-1">
            {projects.length} 件のプロジェクト
          </p>
        </div>
        <GlassButton onClick={() => setCreateModalOpen(true)}>
          <Plus className="h-4 w-4 mr-1.5" />
          新規作成
        </GlassButton>
      </div>

      {/* プロジェクトグリッド */}
      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <FolderKanban className="h-16 w-16 text-white/15 mb-4" />
          <h2 className="text-lg font-medium text-white/60 mb-2">
            プロジェクトがまだありません
          </h2>
          <p className="text-sm text-white/40 mb-6 text-center max-w-sm">
            最初のプロジェクトを作成して、タスク管理を始めましょう。
          </p>
          <GlassButton onClick={() => setCreateModalOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" />
            プロジェクトを作成
          </GlassButton>
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </motion.div>
      )}

      {/* 作成モーダル */}
      <CreateProjectModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
      />
    </>
  );
}
