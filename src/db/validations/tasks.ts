import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { tasks } from "@/db/schema/tasks";

/** タスク作成バリデーション */
export const insertTaskSchema = createInsertSchema(tasks, {
  title: (schema) => schema.min(1, "タイトルは必須です").max(200, "タイトルは200文字以内で入力してください"),
});

/** タスク取得バリデーション */
export const selectTaskSchema = createSelectSchema(tasks);
