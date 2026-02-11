"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createTaskAction,
  updateTaskAction,
  updateTaskStatusAction,
  updateTaskSortAction,
  deleteTaskAction,
  assignTaskAction,
  addCommentAction,
} from "@/db/mutations/tasks";

/** タスク作成 */
export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => createTaskAction(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
    },
  });
}

/** タスク更新 */
export function useUpdateTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, formData }: { taskId: string; formData: FormData }) =>
      updateTaskAction(taskId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
    },
  });
}

/** ステータス変更（楽観的更新対応） */
export function useUpdateTaskStatus(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      status,
    }: {
      taskId: string;
      status: "open" | "in_progress" | "resolved" | "closed";
    }) => updateTaskStatusAction(taskId, status),
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey: ["tasks", projectId] });
      const previousTasks = queryClient.getQueryData(["tasks", projectId]);
      // 楽観的更新: キャッシュ内のタスクのステータスを即時変更
      queryClient.setQueryData(["tasks", projectId], (old: any) => {
        if (!Array.isArray(old)) return old;
        return old.map((task: any) =>
          task.id === taskId ? { ...task, status } : task
        );
      });
      return { previousTasks };
    },
    onError: (_err, _vars, context) => {
      // エラー時はロールバック
      if (context?.previousTasks) {
        queryClient.setQueryData(["tasks", projectId], context.previousTasks);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
    },
  });
}

/** 並び順変更 */
export function useUpdateTaskSort(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      sortOrder,
      newStatus,
    }: {
      taskId: string;
      sortOrder: number;
      newStatus?: string;
    }) => updateTaskSortAction(taskId, sortOrder, newStatus),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
    },
  });
}

/** タスク削除 */
export function useDeleteTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => deleteTaskAction(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
    },
  });
}

/** 担当者アサイン */
export function useAssignTask(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, userIds }: { taskId: string; userIds: string[] }) =>
      assignTaskAction(taskId, userIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
    },
  });
}

/** コメント追加 */
export function useAddComment(projectId: string, taskId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: string) => addCommentAction(taskId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task", taskId] });
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
    },
  });
}
