import { db } from "@/db";
import { categories } from "@/db/schema";
import { eq } from "drizzle-orm";

/** プロジェクトのカテゴリ一覧 */
export async function getCategoriesByProject(projectId: string) {
  return db.query.categories.findMany({
    where: eq(categories.projectId, projectId),
    orderBy: (categories, { asc }) => [asc(categories.sortOrder)],
  });
}
