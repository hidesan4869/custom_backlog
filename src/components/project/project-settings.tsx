"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2, UserPlus, Shield, AlertTriangle } from "lucide-react";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import {
  updateProjectAction,
  deleteProjectAction,
  inviteMemberAction,
  updateMemberRoleAction,
  removeMemberAction,
} from "@/db/mutations/projects";
import { PROJECT_ROLES, PRESET_COLORS } from "@/lib/constants";
import { CategoryManager } from "@/components/project/category-manager";
import type { ProjectWithDetails } from "@/types/project";

const projectSchema = z.object({
  name: z.string().min(1, "プロジェクト名は必須です").max(100),
  description: z.string().max(500).optional(),
});

type ProjectFormData = z.infer<typeof projectSchema>;

interface ProjectSettingsProps {
  project: ProjectWithDetails;
}

/** プロジェクト設定 */
export function ProjectSettings({ project }: ProjectSettingsProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project.name,
      description: project.description ?? "",
    },
  });

  /** プロジェクト情報更新 */
  const onSubmitProject = async (data: ProjectFormData) => {
    setSaving(true);
    const formData = new FormData();
    formData.set("name", data.name);
    if (data.description) formData.set("description", data.description);
    await updateProjectAction(project.id, formData);
    setSaving(false);
  };

  /** プロジェクト削除 */
  const handleDelete = async () => {
    setDeleting(true);
    await deleteProjectAction(project.id);
    router.push("/projects");
  };

  return (
    <div className="max-w-3xl space-y-8">
      <h1 className="text-2xl font-bold text-white">プロジェクト設定</h1>

      {/* 基本情報 */}
      <GlassCard animated={false} className="p-6">
        <h2 className="text-lg font-semibold text-white mb-4">基本情報</h2>
        <form onSubmit={handleSubmit(onSubmitProject)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm text-white/70">プロジェクト名</label>
            <GlassInput
              error={!!errors.name}
              errorMessage={errors.name?.message}
              {...register("name")}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm text-white/70">説明</label>
            <textarea
              className="glass-input w-full min-h-[80px] resize-none"
              {...register("description")}
            />
          </div>
          <GlassButton type="submit" disabled={saving}>
            {saving ? "保存中..." : "保存"}
          </GlassButton>
        </form>
      </GlassCard>

      {/* メンバー管理 */}
      <GlassCard animated={false} className="p-6">
        <MemberManager project={project} />
      </GlassCard>

      {/* カテゴリ管理 */}
      <GlassCard animated={false} className="p-6">
        <CategoryManager
          projectId={project.id}
          categories={project.categories}
        />
      </GlassCard>

      {/* 危険ゾーン */}
      <GlassCard animated={false} className="p-6 border-red-500/20">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="h-4 w-4 text-red-400" />
          <h2 className="text-lg font-semibold text-red-400">危険ゾーン</h2>
        </div>
        <p className="text-sm text-white/50 mb-4">
          プロジェクトを削除すると、すべてのタスク・コメント・アクティビティが失われます。この操作は取り消せません。
        </p>
        {!deleteConfirm ? (
          <GlassButton
            variant="danger"
            onClick={() => setDeleteConfirm(true)}
          >
            <Trash2 className="h-4 w-4 mr-1.5" />
            プロジェクトを削除
          </GlassButton>
        ) : (
          <div className="flex items-center gap-3">
            <GlassButton
              variant="danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "削除中..." : "本当に削除する"}
            </GlassButton>
            <GlassButton
              variant="ghost"
              onClick={() => setDeleteConfirm(false)}
            >
              キャンセル
            </GlassButton>
          </div>
        )}
      </GlassCard>
    </div>
  );
}

/** メンバー管理セクション */
function MemberManager({ project }: { project: ProjectWithDetails }) {
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member" | "viewer">("member");
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);

  const handleInvite = async () => {
    if (!inviteEmail.trim()) return;
    setInviting(true);
    setInviteError(null);

    const result = await inviteMemberAction(project.id, inviteEmail.trim(), inviteRole);
    if ("error" in result) {
      setInviteError(result.error ?? null);
    } else {
      setInviteEmail("");
    }
    setInviting(false);
  };

  const handleRoleChange = async (memberId: string, role: "admin" | "member" | "viewer") => {
    await updateMemberRoleAction(memberId, role);
  };

  const handleRemove = async (memberId: string) => {
    await removeMemberAction(memberId);
  };

  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <Shield className="h-4 w-4 text-blue-400" />
        <h2 className="text-lg font-semibold text-white">メンバー管理</h2>
      </div>

      {/* メンバー招待 */}
      <div className="flex gap-2 mb-4">
        <GlassInput
          type="email"
          placeholder="メールアドレス"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          className="flex-1"
        />
        <select
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value as typeof inviteRole)}
          className="glass-input w-32 text-sm"
        >
          {Object.entries(PROJECT_ROLES).map(([key, label]) => (
            <option key={key} value={key} className="bg-gray-900">
              {label}
            </option>
          ))}
        </select>
        <GlassButton onClick={handleInvite} disabled={inviting}>
          <UserPlus className="h-4 w-4 mr-1" />
          {inviting ? "招待中..." : "招待"}
        </GlassButton>
      </div>
      {inviteError && (
        <p className="text-xs text-red-400 mb-3">{inviteError}</p>
      )}

      {/* メンバー一覧 */}
      <div className="space-y-2">
        {project.members.map((member) => (
          <div
            key={member.id}
            className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/80 to-indigo-500/80 text-[10px] font-bold text-white">
                {(member.user.displayName ?? member.user.email)
                  ?.slice(0, 2)
                  ?.toUpperCase()}
              </div>
              <div>
                <p className="text-sm text-white/80">
                  {member.user.displayName ?? member.user.email}
                </p>
                <p className="text-xs text-white/40">{member.user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={member.role}
                onChange={(e) =>
                  handleRoleChange(
                    member.id,
                    e.target.value as "admin" | "member" | "viewer"
                  )
                }
                className="glass-input py-1 px-2 text-xs w-24"
              >
                {Object.entries(PROJECT_ROLES).map(([key, label]) => (
                  <option key={key} value={key} className="bg-gray-900">
                    {label}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleRemove(member.id)}
                className="p-1.5 rounded-lg hover:bg-red-500/20 transition-colors"
                aria-label="メンバーを削除"
              >
                <Trash2 className="h-3.5 w-3.5 text-red-400" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
