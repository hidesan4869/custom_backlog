"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { GlassModal } from "@/components/liquid-glass/glass-modal";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { useCreateProject } from "@/hooks/use-projects";

const createProjectSchema = z.object({
  name: z.string().min(1, "プロジェクト名は必須です").max(100, "100文字以内で入力してください"),
  description: z.string().max(500, "500文字以内で入力してください").optional(),
});

type CreateProjectFormData = z.infer<typeof createProjectSchema>;

interface CreateProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** プロジェクト作成モーダル */
export function CreateProjectModal({ open, onOpenChange }: CreateProjectModalProps) {
  const createProject = useCreateProject();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateProjectFormData>({
    resolver: zodResolver(createProjectSchema),
  });

  const onSubmit = async (data: CreateProjectFormData) => {
    const formData = new FormData();
    formData.set("name", data.name);
    if (data.description) formData.set("description", data.description);

    const result = await createProject.mutateAsync(formData);
    if ("error" in result) return;

    reset();
    onOpenChange(false);
  };

  return (
    <GlassModal
      open={open}
      onOpenChange={onOpenChange}
      title="新規プロジェクト"
      description="プロジェクトを作成して、タスク管理を始めましょう。"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-sm text-white/70">プロジェクト名</label>
          <GlassInput
            placeholder="例: ウェブサイトリニューアル"
            error={!!errors.name}
            errorMessage={errors.name?.message}
            {...register("name")}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm text-white/70">説明（任意）</label>
          <textarea
            placeholder="プロジェクトの概要を入力..."
            className="glass-input w-full min-h-[80px] resize-none"
            {...register("description")}
          />
          {errors.description && (
            <p className="text-xs text-red-400">{errors.description.message}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <GlassButton
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            キャンセル
          </GlassButton>
          <GlassButton
            type="submit"
            disabled={createProject.isPending}
          >
            {createProject.isPending ? "作成中..." : "作成"}
          </GlassButton>
        </div>
      </form>
    </GlassModal>
  );
}
