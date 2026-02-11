import type { Project, ProjectMember, Category, User } from "@/db/schema";

/** プロジェクト + メンバー */
export interface ProjectWithMembers extends Project {
  members: (ProjectMember & { user: User })[];
}

/** プロジェクト + メンバー + カテゴリ + オーナー */
export interface ProjectWithDetails extends Project {
  owner: User;
  members: (ProjectMember & { user: User })[];
  categories: Category[];
}
