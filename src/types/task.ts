import type {
  Task,
  TaskAssignee,
  TaskCategory,
  Comment,
  ActivityLog,
  User,
  Category,
} from "@/db/schema";

/** タスク + リレーション（一覧用） */
export interface TaskWithRelations extends Task {
  assignees: (TaskAssignee & { user: User })[];
  categories: (TaskCategory & { category: Category })[];
  creator: User;
}

/** タスク + 全詳細（詳細ページ用） */
export interface TaskWithDetails extends TaskWithRelations {
  comments: (Comment & { user: User })[];
  activityLogs: (ActivityLog & { user: User })[];
}
