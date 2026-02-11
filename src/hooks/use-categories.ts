"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
  updateCategorySortAction,
} from "@/db/mutations/categories";

/** カテゴリ作成 */
export function useCreateCategory(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => createCategoryAction(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
    },
  });
}

/** カテゴリ更新 */
export function useUpdateCategory(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ categoryId, formData }: { categoryId: string; formData: FormData }) =>
      updateCategoryAction(categoryId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories", projectId] });
    },
  });
}

/** カテゴリ削除 */
export function useDeleteCategory(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryId: string) => deleteCategoryAction(categoryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories", projectId] });
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
    },
  });
}

/** カテゴリ並び順更新 */
export function useUpdateCategorySort(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (items: { id: string; sortOrder: number }[]) =>
      updateCategorySortAction(items),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories", projectId] });
    },
  });
}
