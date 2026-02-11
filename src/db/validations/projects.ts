import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { projects } from "@/db/schema/projects";

/** プロジェクト作成バリデーション */
export const insertProjectSchema = createInsertSchema(projects, {
  name: (schema) => schema.min(1, "プロジェクト名は必須です").max(100, "プロジェクト名は100文字以内で入力してください"),
});

/** プロジェクト取得バリデーション */
export const selectProjectSchema = createSelectSchema(projects);
