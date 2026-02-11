import { pgTable, pgEnum, uuid, timestamp, unique } from "drizzle-orm/pg-core";
import { users } from "./users";
import { projects } from "./projects";

/** プロジェクトロール列挙型 */
export const projectRoleEnum = pgEnum("project_role", ["admin", "member", "viewer"]);

/** プロジェクトメンバーテーブル */
export const projectMembers = pgTable(
  "project_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    role: projectRoleEnum("role").notNull().default("member"),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique("project_members_unique").on(table.projectId, table.userId)]
);

export type ProjectMember = typeof projectMembers.$inferSelect;
export type NewProjectMember = typeof projectMembers.$inferInsert;
