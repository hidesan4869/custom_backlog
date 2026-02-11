import { notFound } from "next/navigation";
import { Header } from "@/components/layout/header";
import { ProjectSettings } from "@/components/project/project-settings";
import type { ProjectWithDetails } from "@/types/project";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ projectId: string }>;
}

/** プロジェクト設定ページ */
export default async function ProjectSettingsPage({ params }: Props) {
  const { projectId } = await params;

  let project: ProjectWithDetails | null = null;

  try {
    const { getProject } = await import("@/db/queries/projects");
    const result = await getProject(projectId);
    if (!result) notFound();
    project = result as unknown as ProjectWithDetails;
  } catch {
    // DB未接続時
  }

  if (!project) {
    return (
      <>
        <Header />
        <div className="flex items-center justify-center p-20">
          <p className="text-white/50">プロジェクトが見つかりません。</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Header projectName={project.name} projectId={project.id} />
      <div className="p-6">
        <ProjectSettings project={project} />
      </div>
    </>
  );
}
