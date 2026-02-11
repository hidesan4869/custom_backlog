import { pgTable, pgEnum, uuid, text, date, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { users } from "./users";
import { projects } from "./projects";

/** タスクステータス列挙型 */
export const taskStatusEnum = pgEnum("task_status", ["open", "in_progress", "resolved", "closed"]);

/** タスク優先度列挙型 */
export const taskPriorityEnum = pgEnum("task_priority", ["high", "medium", "low"]);

/** タスクテーブル */
export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  parentTaskId: uuid("parent_task_id").references((): any => tasks.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: jsonb("description"), // tiptap JSON
  status: taskStatusEnum("status").notNull().default("open"),
  priority: taskPriorityEnum("priority").notNull().default("medium"),
  startDate: date("start_date"),
  dueDate: date("due_date"),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
