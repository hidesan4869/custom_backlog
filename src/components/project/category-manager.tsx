"use client";

import { useState } from "react";
import { Plus, Trash2, GripVertical, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { PRESET_COLORS } from "@/lib/constants";
import {
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
} from "@/db/mutations/categories";
import type { Category } from "@/db/schema";

interface CategoryManagerProps {
  projectId: string;
  categories: Category[];
}

/** カテゴリ管理セクション */
export function CategoryManager({ projectId, categories }: CategoryManagerProps) {
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState<string>(PRESET_COLORS[5]); // デフォルト:青
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("");

  /** カテゴリ作成 */
  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreating(true);
    const formData = new FormData();
    formData.set("projectId", projectId);
    formData.set("name", newName.trim());
    formData.set("color", newColor);
    await createCategoryAction(formData);
    setNewName("");
    setCreating(false);
  };

  /** 編集開始 */
  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditColor(category.color);
  };

  /** 編集保存 */
  const handleUpdate = async (categoryId: string) => {
    const formData = new FormData();
    formData.set("name", editName);
    formData.set("color", editColor);
    await updateCategoryAction(categoryId, formData);
    setEditingId(null);
  };

  /** カテゴリ削除 */
  const handleDelete = async (categoryId: string) => {
    await deleteCategoryAction(categoryId);
  };

  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <Tag className="h-4 w-4 text-blue-400" />
        <h2 className="text-lg font-semibold text-white">カテゴリ管理</h2>
      </div>

      {/* 新規カテゴリ追加 */}
      <div className="flex gap-2 mb-4">
        <GlassInput
          placeholder="カテゴリ名"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1"
        />
        <ColorPicker value={newColor} onChange={setNewColor} />
        <GlassButton onClick={handleCreate} disabled={creating}>
          <Plus className="h-4 w-4 mr-1" />
          追加
        </GlassButton>
      </div>

      {/* カテゴリ一覧 */}
      {categories.length === 0 ? (
        <p className="text-sm text-white/40 py-4 text-center">
          カテゴリがまだありません
        </p>
      ) : (
        <div className="space-y-2">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5"
            >
              <GripVertical className="h-4 w-4 text-white/20 cursor-grab" />

              {editingId === category.id ? (
                <>
                  <GlassInput
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 h-8 text-sm"
                  />
                  <ColorPicker value={editColor} onChange={setEditColor} />
                  <GlassButton
                    variant="ghost"
                    className="text-xs px-2 py-1"
                    onClick={() => handleUpdate(category.id)}
                  >
                    保存
                  </GlassButton>
                  <GlassButton
                    variant="ghost"
                    className="text-xs px-2 py-1"
                    onClick={() => setEditingId(null)}
                  >
                    取消
                  </GlassButton>
                </>
              ) : (
                <>
                  <div
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: category.color }}
                  />
                  <span
                    className="flex-1 text-sm text-white/70 cursor-pointer hover:text-white/90 transition-colors"
                    onClick={() => startEdit(category)}
                  >
                    {category.name}
                  </span>
                  <button
                    onClick={() => handleDelete(category.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/20 transition-colors"
                    aria-label="カテゴリを削除"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-400" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** プリセットカラーピッカー */
function ColorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 hover:border-white/30 transition-colors"
      >
        <div
          className="h-5 w-5 rounded-full"
          style={{ backgroundColor: value }}
        />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-10 grid grid-cols-4 gap-1.5 p-2 rounded-xl bg-white/10 backdrop-blur-xl border border-white/15">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => {
                onChange(color);
                setOpen(false);
              }}
              className={cn(
                "h-6 w-6 rounded-full border-2 transition-transform hover:scale-110",
                value === color ? "border-white" : "border-transparent"
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
