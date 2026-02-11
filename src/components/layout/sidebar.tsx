"use client";

import { GlassSidebar } from "@/components/liquid-glass/glass-sidebar";
import { SidebarContent } from "@/components/layout/sidebar-content";
import type { ProjectWithMembers } from "@/types/project";

interface SidebarProps {
  /** プロジェクト一覧 */
  projects: ProjectWithMembers[];
  /** 新規プロジェクト作成モーダルを開く */
  onCreateProject?: () => void;
}

/** デスクトップ用サイドバー（GlassSidebarでラップ） */
export function Sidebar({ projects, onCreateProject }: SidebarProps) {
  return (
    <GlassSidebar>
      <SidebarContent
        projects={projects}
        onCreateProject={onCreateProject}
      />
    </GlassSidebar>
  );
}
