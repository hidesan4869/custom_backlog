"use server";

import { db } from "@/db";
import { projects, projectMembers, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** 現在のユーザーIDを取得するヘルパー */
async function getCurrentUserId(): Promise<string> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("認証が必要です");
  return user.id;
}

/** プロジェクト作成 */
export async function createProjectAction(formData: FormData) {
  const userId = await getCurrentUserId();
  const name = formData.get("name") as string;
  const description = formData.get("description") as string | null;

  if (!name || name.trim().length === 0) {
    return { error: "プロジェクト名は必須です" };
  }

  const [project] = await db
    .insert(projects)
    .values({ name: name.trim(), description: description?.trim() || null, ownerId: userId })
    .returning();

  // 作成者をadminとして自動追加
  await db.insert(projectMembers).values({
    projectId: project.id,
    userId,
    role: "admin",
  });

  revalidatePath("/projects");
  return { data: project };
}

/** プロジェクト更新 */
export async function updateProjectAction(projectId: string, formData: FormData) {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string | null;

  if (!name || name.trim().length === 0) {
    return { error: "プロジェクト名は必須です" };
  }

  const [project] = await db
    .update(projects)
    .set({
      name: name.trim(),
      description: description?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(projects.id, projectId))
    .returning();

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
  return { data: project };
}

/** プロジェクト削除 */
export async function deleteProjectAction(projectId: string) {
  await db.delete(projects).where(eq(projects.id, projectId));
  revalidatePath("/projects");
  return { success: true };
}

/** メンバー招待 */
export async function inviteMemberAction(
  projectId: string,
  email: string,
  role: "admin" | "member" | "viewer"
) {
  // メールアドレスからユーザーを検索
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (!user) {
    return { error: "ユーザーが見つかりません" };
  }

  // 既にメンバーかチェック
  const existing = await db.query.projectMembers.findFirst({
    where: (pm, { and, eq }) =>
      and(eq(pm.projectId, projectId), eq(pm.userId, user.id)),
  });

  if (existing) {
    return { error: "すでにメンバーです" };
  }

  await db.insert(projectMembers).values({
    projectId,
    userId: user.id,
    role,
  });

  revalidatePath(`/projects/${projectId}/settings`);
  return { success: true };
}

/** メンバーロール変更 */
export async function updateMemberRoleAction(
  memberId: string,
  role: "admin" | "member" | "viewer"
) {
  const [member] = await db
    .update(projectMembers)
    .set({ role })
    .where(eq(projectMembers.id, memberId))
    .returning();

  revalidatePath(`/projects/${member.projectId}/settings`);
  return { data: member };
}

/** メンバー削除 */
export async function removeMemberAction(memberId: string) {
  const [member] = await db
    .delete(projectMembers)
    .where(eq(projectMembers.id, memberId))
    .returning();

  revalidatePath(`/projects/${member.projectId}/settings`);
  return { success: true };
}
