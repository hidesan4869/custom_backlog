import { relations } from "drizzle-orm";
import { users } from "./users";
import { projects } from "./projects";
import { projectMembers } from "./project-members";
import { categories } from "./categories";
import { tasks } from "./tasks";
import { taskAssignees } from "./task-assignees";
import { taskCategories } from "./task-categories";
import { comments } from "./comments";
import { activityLogs } from "./activity-logs";

// --- Users ---
export const usersRelations = relations(users, ({ many }) => ({
  ownedProjects: many(projects),
  projectMemberships: many(projectMembers),
  createdTasks: many(tasks),
  taskAssignments: many(taskAssignees),
  comments: many(comments),
  activityLogs: many(activityLogs),
}));

// --- Projects ---
export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(users, { fields: [projects.ownerId], references: [users.id] }),
  members: many(projectMembers),
  categories: many(categories),
  tasks: many(tasks),
}));

// --- Project Members ---
export const projectMembersRelations = relations(projectMembers, ({ one }) => ({
  project: one(projects, { fields: [projectMembers.projectId], references: [projects.id] }),
  user: one(users, { fields: [projectMembers.userId], references: [users.id] }),
}));

// --- Categories ---
export const categoriesRelations = relations(categories, ({ one, many }) => ({
  project: one(projects, { fields: [categories.projectId], references: [projects.id] }),
  taskCategories: many(taskCategories),
}));

// --- Tasks ---
export const tasksRelations = relations(tasks, ({ one, many }) => ({
  project: one(projects, { fields: [tasks.projectId], references: [projects.id] }),
  creator: one(users, { fields: [tasks.createdBy], references: [users.id] }),
  parentTask: one(tasks, { fields: [tasks.parentTaskId], references: [tasks.id] }),
  assignees: many(taskAssignees),
  categories: many(taskCategories),
  comments: many(comments),
  activityLogs: many(activityLogs),
}));

// --- Task Assignees ---
export const taskAssigneesRelations = relations(taskAssignees, ({ one }) => ({
  task: one(tasks, { fields: [taskAssignees.taskId], references: [tasks.id] }),
  user: one(users, { fields: [taskAssignees.userId], references: [users.id] }),
}));

// --- Task Categories ---
export const taskCategoriesRelations = relations(taskCategories, ({ one }) => ({
  task: one(tasks, { fields: [taskCategories.taskId], references: [tasks.id] }),
  category: one(categories, { fields: [taskCategories.categoryId], references: [categories.id] }),
}));

// --- Comments ---
export const commentsRelations = relations(comments, ({ one }) => ({
  task: one(tasks, { fields: [comments.taskId], references: [tasks.id] }),
  user: one(users, { fields: [comments.userId], references: [users.id] }),
}));

// --- Activity Logs ---
export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  task: one(tasks, { fields: [activityLogs.taskId], references: [tasks.id] }),
  user: one(users, { fields: [activityLogs.userId], references: [users.id] }),
}));
