import { Header } from "@/components/layout/header";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ projectId: string; taskId: string }>;
}

/** タスク詳細ページ（Phase 4で実装） */
export default async function TaskDetailPage({ params }: Props) {
  const { projectId } = await params;

  let projectName = "";
  try {
    const { getProject } = await import("@/db/queries/projects");
    const project = await getProject(projectId);
    if (project) projectName = project.name;
  } catch {
    // DB未接続時
  }

  return (
    <>
      <Header projectName={projectName} projectId={projectId} />
      <div className="flex items-center justify-center p-20">
        <p className="text-white/40">タスク詳細（Phase 4 で実装予定）</p>
      </div>
    </>
  );
}
