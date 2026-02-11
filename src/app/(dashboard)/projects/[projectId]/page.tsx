import { notFound } from "next/navigation";
import { Header } from "@/components/layout/header";
import { ProjectDashboard } from "@/components/project/project-dashboard";
import type { ProjectWithDetails } from "@/types/project";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ projectId: string }>;
}

/** プロジェクトダッシュボードページ */
export default async function ProjectDashboardPage({ params }: Props) {
  const { projectId } = await params;

  let project: ProjectWithDetails | null = null;
  let taskStats = { total: 0, open: 0, inProgress: 0, resolved: 0, closed: 0, overdue: 0 };
  let recentActivity: Array<{
    id: string;
    action: string;
    createdAt: Date;
    user: { displayName: string | null };
  }> = [];

  try {
    const { getProject } = await import("@/db/queries/projects");
    const { getTasksByProject } = await import("@/db/queries/tasks");
    const { db } = await import("@/db");
    const { activityLogs } = await import("@/db/schema");
    const { eq, desc } = await import("drizzle-orm");

    const result = await getProject(projectId);
    if (!result) notFound();
    project = result as unknown as ProjectWithDetails;

    // タスク統計
    const tasks = await getTasksByProject(projectId);
    const now = new Date();
    taskStats = {
      total: tasks.length,
      open: tasks.filter((t) => t.status === "open").length,
      inProgress: tasks.filter((t) => t.status === "in_progress").length,
      resolved: tasks.filter((t) => t.status === "resolved").length,
      closed: tasks.filter((t) => t.status === "closed").length,
      overdue: tasks.filter(
        (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== "closed"
      ).length,
    };

    // 直近のアクティビティ
    const logs = await db.query.activityLogs.findMany({
      where: (logs, { inArray }) =>
        inArray(
          logs.taskId,
          tasks.map((t) => t.id)
        ),
      with: { user: true },
      orderBy: [desc(activityLogs.createdAt)],
      limit: 10,
    });
    recentActivity = logs.map((l) => ({
      id: l.id,
      action: l.action,
      createdAt: l.createdAt,
      user: { displayName: l.user.displayName },
    }));
  } catch {
    // DB未接続時
  }

  if (!project) {
    return (
      <>
        <Header />
        <div className="flex items-center justify-center p-20">
          <p className="text-white/50">プロジェクトが見つかりません。DB接続を確認してください。</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Header projectName={project.name} projectId={project.id} />
      <div className="p-6">
        <ProjectDashboard
          project={project}
          taskStats={taskStats}
          recentActivity={recentActivity}
        />
      </div>
    </>
  );
}
