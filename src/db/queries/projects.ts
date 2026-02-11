import { db } from "@/db";
import { projects, projectMembers } from "@/db/schema";
import { eq } from "drizzle-orm";

/** ユーザーが参加しているプロジェクト一覧 */
export async function getProjects(userId: string) {
  return db.query.projects.findMany({
    where: (projects, { inArray }) =>
      inArray(
        projects.id,
        db
          .select({ projectId: projectMembers.projectId })
          .from(projectMembers)
          .where(eq(projectMembers.userId, userId))
      ),
    with: {
      members: {
        with: { user: true },
      },
    },
    orderBy: (projects, { desc }) => [desc(projects.updatedAt)],
  });
}

/** 単一プロジェクト取得（メンバー含む） */
export async function getProject(projectId: string) {
  return db.query.projects.findFirst({
    where: eq(projects.id, projectId),
    with: {
      owner: true,
      members: {
        with: { user: true },
      },
      categories: {
        orderBy: (categories, { asc }) => [asc(categories.sortOrder)],
      },
    },
  });
}

/** プロジェクトメンバー一覧 */
export async function getProjectMembers(projectId: string) {
  return db.query.projectMembers.findMany({
    where: eq(projectMembers.projectId, projectId),
    with: { user: true },
  });
}
