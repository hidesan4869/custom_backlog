"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { CreateProjectModal } from "@/components/project/create-project-modal";
import type { ProjectWithMembers } from "@/types/project";

interface SidebarWrapperProps {
  /** サーバーから取得したプロジェクト一覧 */
  projects: ProjectWithMembers[];
}

/** サイドバーのClient Componentラッパー（モーダル状態管理用） */
export function SidebarWrapper({ projects }: SidebarWrapperProps) {
  const [createModalOpen, setCreateModalOpen] = useState(false);

  return (
    <>
      <Sidebar
        projects={projects}
        onCreateProject={() => setCreateModalOpen(true)}
      />
      <CreateProjectModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
      />
    </>
  );
}
