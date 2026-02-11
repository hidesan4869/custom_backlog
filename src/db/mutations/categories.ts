"use server";

import { db } from "@/db";
import { categories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

/** カテゴリ作成 */
export async function createCategoryAction(formData: FormData) {
  const projectId = formData.get("projectId") as string;
  const name = formData.get("name") as string;
  const color = (formData.get("color") as string) || "#3B82F6";

  if (!name || name.trim().length === 0) {
    return { error: "カテゴリ名は必須です" };
  }

  const [category] = await db
    .insert(categories)
    .values({ projectId, name: name.trim(), color })
    .returning();

  revalidatePath(`/projects/${projectId}/settings`);
  return { data: category };
}

/** カテゴリ更新 */
export async function updateCategoryAction(categoryId: string, formData: FormData) {
  const name = formData.get("name") as string;
  const color = formData.get("color") as string;

  const updateData: Record<string, unknown> = {};
  if (name) updateData.name = name.trim();
  if (color) updateData.color = color;

  const [category] = await db
    .update(categories)
    .set(updateData)
    .where(eq(categories.id, categoryId))
    .returning();

  revalidatePath(`/projects/${category.projectId}/settings`);
  return { data: category };
}

/** カテゴリ削除 */
export async function deleteCategoryAction(categoryId: string) {
  const [category] = await db
    .delete(categories)
    .where(eq(categories.id, categoryId))
    .returning();

  revalidatePath(`/projects/${category.projectId}/settings`);
  return { success: true };
}

/** カテゴリ並び順更新 */
export async function updateCategorySortAction(
  items: { id: string; sortOrder: number }[]
) {
  for (const item of items) {
    await db
      .update(categories)
      .set({ sortOrder: item.sortOrder })
      .where(eq(categories.id, item.id));
  }

  return { success: true };
}
