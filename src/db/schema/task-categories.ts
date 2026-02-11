import { pgTable, uuid, primaryKey } from "drizzle-orm/pg-core";
import { tasks } from "./tasks";
import { categories } from "./categories";

/** タスク-カテゴリ紐付けテーブル（多対多） */
export const taskCategories = pgTable(
  "task_categories",
  {
    taskId: uuid("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").notNull().references(() => categories.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.taskId, table.categoryId] })]
);

export type TaskCategory = typeof taskCategories.$inferSelect;
export type NewTaskCategory = typeof taskCategories.$inferInsert;
