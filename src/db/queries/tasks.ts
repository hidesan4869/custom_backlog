import { db } from "@/db";
import { tasks } from "@/db/schema";
import { eq, and, isNull, ilike, inArray, type SQL } from "drizzle-orm";

interface TaskFilters {
  status?: string[];
  priority?: string[];
  assigneeId?: string[];
  categoryId?: string[];
  search?: string;
}

/** プロジェクト内のタスク一覧（フィルタ対応） */
export async function getTasksByProject(projectId: string, filters?: TaskFilters) {
  const conditions: SQL[] = [
    eq(tasks.projectId, projectId),
    isNull(tasks.deletedAt),
  ];

  if (filters?.status?.length) {
    conditions.push(inArray(tasks.status, filters.status as any));
  }
  if (filters?.priority?.length) {
    conditions.push(inArray(tasks.priority, filters.priority as any));
  }
  if (filters?.search) {
    conditions.push(ilike(tasks.title, `%${filters.search}%`));
  }

  return db.query.tasks.findMany({
    where: and(...conditions),
    with: {
      assignees: { with: { user: true } },
      categories: { with: { category: true } },
      creator: true,
    },
    orderBy: (tasks, { asc }) => [asc(tasks.sortOrder)],
  });
}

/** タスク詳細取得 */
export async function getTask(taskId: string) {
  return db.query.tasks.findFirst({
    where: eq(tasks.id, taskId),
    with: {
      assignees: { with: { user: true } },
      categories: { with: { category: true } },
      creator: true,
      comments: {
        with: { user: true },
        orderBy: (comments, { desc }) => [desc(comments.createdAt)],
      },
      activityLogs: {
        with: { user: true },
        orderBy: (activityLogs, { desc }) => [desc(activityLogs.createdAt)],
      },
    },
  });
}

/** ガントチャート用タスク取得（日付あり） */
export async function getTasksForGantt(projectId: string) {
  return db.query.tasks.findMany({
    where: and(
      eq(tasks.projectId, projectId),
      isNull(tasks.deletedAt),
    ),
    with: {
      assignees: { with: { user: true } },
      categories: { with: { category: true } },
    },
    orderBy: (tasks, { asc }) => [asc(tasks.startDate)],
  });
}

/** カンバンボード用タスク取得（ステータスでグループ化） */
export async function getTasksForBoard(projectId: string) {
  return db.query.tasks.findMany({
    where: and(
      eq(tasks.projectId, projectId),
      isNull(tasks.deletedAt),
    ),
    with: {
      assignees: { with: { user: true } },
      categories: { with: { category: true } },
      creator: true,
    },
    orderBy: (tasks, { asc }) => [asc(tasks.sortOrder)],
  });
}
