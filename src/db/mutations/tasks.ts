"use server";

import { db } from "@/db";
import { tasks, taskAssignees, taskCategories, comments, activityLogs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** 現在のユーザーIDを取得 */
async function getCurrentUserId(): Promise<string> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("認証が必要です");
  return user.id;
}

/** アクティビティログ記録 */
async function logActivity(taskId: string, userId: string, action: string, changes?: object) {
  await db.insert(activityLogs).values({
    taskId,
    userId,
    action,
    changes: changes ?? null,
  });
}

/** タスク作成 */
export async function createTaskAction(formData: FormData) {
  const userId = await getCurrentUserId();
  const projectId = formData.get("projectId") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string | null;
  const status = (formData.get("status") as string) || "open";
  const priority = (formData.get("priority") as string) || "medium";
  const startDate = formData.get("startDate") as string | null;
  const dueDate = formData.get("dueDate") as string | null;
  const assigneeIds = formData.getAll("assigneeIds") as string[];
  const categoryIds = formData.getAll("categoryIds") as string[];

  if (!title || title.trim().length === 0) {
    return { error: "タイトルは必須です" };
  }

  const [task] = await db
    .insert(tasks)
    .values({
      projectId,
      title: title.trim(),
      description: description ? JSON.parse(description) : null,
      status: status as any,
      priority: priority as any,
      startDate: startDate || null,
      dueDate: dueDate || null,
      createdBy: userId,
    })
    .returning();

  // 担当者アサイン
  if (assigneeIds.length > 0) {
    await db.insert(taskAssignees).values(
      assigneeIds.map((uid) => ({ taskId: task.id, userId: uid }))
    );
  }

  // カテゴリ紐付け
  if (categoryIds.length > 0) {
    await db.insert(taskCategories).values(
      categoryIds.map((cid) => ({ taskId: task.id, categoryId: cid }))
    );
  }

  await logActivity(task.id, userId, "created");

  revalidatePath(`/projects/${projectId}`);
  return { data: task };
}

/** タスク更新 */
export async function updateTaskAction(taskId: string, formData: FormData) {
  const userId = await getCurrentUserId();
  const title = formData.get("title") as string;
  const description = formData.get("description") as string | null;
  const status = formData.get("status") as string | null;
  const priority = formData.get("priority") as string | null;
  const startDate = formData.get("startDate") as string | null;
  const dueDate = formData.get("dueDate") as string | null;

  // 変更前の状態を取得
  const before = await db.query.tasks.findFirst({ where: eq(tasks.id, taskId) });
  if (!before) return { error: "タスクが見つかりません" };

  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  const changes: Record<string, { before: unknown; after: unknown }> = {};

  if (title !== null && title !== before.title) {
    updateData.title = title.trim();
    changes.title = { before: before.title, after: title.trim() };
  }
  if (description !== null) {
    updateData.description = JSON.parse(description);
  }
  if (status && status !== before.status) {
    updateData.status = status;
    changes.status = { before: before.status, after: status };
  }
  if (priority && priority !== before.priority) {
    updateData.priority = priority;
    changes.priority = { before: before.priority, after: priority };
  }
  if (startDate !== undefined) {
    updateData.startDate = startDate || null;
  }
  if (dueDate !== undefined) {
    updateData.dueDate = dueDate || null;
  }

  const [task] = await db
    .update(tasks)
    .set(updateData)
    .where(eq(tasks.id, taskId))
    .returning();

  if (Object.keys(changes).length > 0) {
    await logActivity(taskId, userId, "updated", changes);
  }

  revalidatePath(`/projects/${task.projectId}`);
  return { data: task };
}

/** ステータス変更（カンバンD&D用） */
export async function updateTaskStatusAction(
  taskId: string,
  status: "open" | "in_progress" | "resolved" | "closed"
) {
  const userId = await getCurrentUserId();

  const before = await db.query.tasks.findFirst({ where: eq(tasks.id, taskId) });
  if (!before) return { error: "タスクが見つかりません" };

  const [task] = await db
    .update(tasks)
    .set({ status, updatedAt: new Date() })
    .where(eq(tasks.id, taskId))
    .returning();

  await logActivity(taskId, userId, "status_changed", {
    status: { before: before.status, after: status },
  });

  revalidatePath(`/projects/${task.projectId}`);
  return { data: task };
}

/** 並び順変更 */
export async function updateTaskSortAction(
  taskId: string,
  sortOrder: number,
  newStatus?: string
) {
  const updateData: Record<string, unknown> = {
    sortOrder,
    updatedAt: new Date(),
  };
  if (newStatus) {
    updateData.status = newStatus;
  }

  const [task] = await db
    .update(tasks)
    .set(updateData)
    .where(eq(tasks.id, taskId))
    .returning();

  revalidatePath(`/projects/${task.projectId}`);
  return { data: task };
}

/** 論理削除 */
export async function deleteTaskAction(taskId: string) {
  const userId = await getCurrentUserId();

  const [task] = await db
    .update(tasks)
    .set({ deletedAt: new Date() })
    .where(eq(tasks.id, taskId))
    .returning();

  await logActivity(taskId, userId, "deleted");

  revalidatePath(`/projects/${task.projectId}`);
  return { success: true };
}

/** 担当者アサイン */
export async function assignTaskAction(taskId: string, userIds: string[]) {
  const userId = await getCurrentUserId();

  // 既存の担当者を削除して入れ替え
  await db.delete(taskAssignees).where(eq(taskAssignees.taskId, taskId));

  if (userIds.length > 0) {
    await db.insert(taskAssignees).values(
      userIds.map((uid) => ({ taskId, userId: uid }))
    );
  }

  await logActivity(taskId, userId, "assignees_changed");

  const task = await db.query.tasks.findFirst({ where: eq(tasks.id, taskId) });
  if (task) revalidatePath(`/projects/${task.projectId}`);
  return { success: true };
}

/** コメント追加 */
export async function addCommentAction(taskId: string, content: string) {
  const userId = await getCurrentUserId();

  const [comment] = await db
    .insert(comments)
    .values({
      taskId,
      userId,
      content: JSON.parse(content),
    })
    .returning();

  await logActivity(taskId, userId, "comment_added");

  const task = await db.query.tasks.findFirst({ where: eq(tasks.id, taskId) });
  if (task) revalidatePath(`/projects/${task.projectId}/tasks/${taskId}`);
  return { data: comment };
}
