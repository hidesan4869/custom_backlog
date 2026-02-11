# CLAUDE.md - タスク管理ツール開発プロンプト

## プロジェクト概要

Backlogライクなタスク管理ツールのMVP開発。個人・小規模チーム（2〜10名）向け。
UIは全面的にLiquid Glassスタイル（半透明・ぼかし・グラデーション）を採用する。

## 技術スタック

| レイヤー | 技術 |
|---------|------|
| フレームワーク | Next.js 16 (App Router) |
| 言語 | TypeScript (strict mode) |
| UIコンポーネント | shadcn/ui |
| スタイリング | TailwindCSS v4 + Liquid Glass カスタムテーマ |
| アニメーション | Framer Motion |
| リッチテキスト | tiptap (マークダウン対応) |
| カンバン D&D | dnd-kit |
| ORM | Drizzle ORM (drizzle-orm + drizzle-kit) |
| 状態管理 | TanStack Query (サーバー状態) + Zustand (クライアント状態) |
| フォーム | React Hook Form + Zod (drizzle-zodで自動生成) |
| バックエンド | Supabase (PostgreSQL + Auth + Storage + Realtime) |
| DB接続 | postgres (postgres-js ドライバー) |
| テスト | Vitest + Playwright |
| ホスティング | Vercel |

## ディレクトリ構造

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # 認証関連ページ (ログイン/サインアップ)
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/              # 認証後のメインレイアウト
│   │   ├── projects/             # プロジェクト一覧・詳細
│   │   │   ├── page.tsx
│   │   │   └── [projectId]/
│   │   │       ├── page.tsx          # ダッシュボード
│   │   │       ├── board/page.tsx    # カンバンボード
│   │   │       ├── gantt/page.tsx    # ガントチャート
│   │   │       ├── tasks/page.tsx    # タスク一覧
│   │   │       ├── tasks/[taskId]/page.tsx  # タスク詳細
│   │   │       └── settings/page.tsx # プロジェクト設定
│   │   ├── settings/page.tsx     # ユーザー設定
│   │   └── layout.tsx            # サイドバー付きレイアウト
│   ├── layout.tsx                # ルートレイアウト
│   └── globals.css
├── components/
│   ├── ui/                       # shadcn/ui ベースコンポーネント
│   ├── liquid-glass/             # Liquid Glass カスタムコンポーネント
│   │   ├── glass-card.tsx
│   │   ├── glass-sidebar.tsx
│   │   ├── glass-modal.tsx
│   │   ├── glass-navbar.tsx
│   │   └── glass-button.tsx
│   ├── task/                     # タスク関連コンポーネント
│   │   ├── task-card.tsx
│   │   ├── task-form.tsx
│   │   ├── task-detail.tsx
│   │   └── task-filters.tsx
│   ├── board/                    # カンバンボード
│   │   ├── kanban-board.tsx
│   │   ├── kanban-column.tsx
│   │   └── kanban-card.tsx
│   ├── gantt/                    # ガントチャート
│   │   ├── gantt-chart.tsx
│   │   ├── gantt-bar.tsx
│   │   ├── gantt-timeline.tsx
│   │   └── gantt-row.tsx
│   ├── editor/                   # tiptap エディタ
│   │   ├── tiptap-editor.tsx
│   │   ├── toolbar.tsx
│   │   └── extensions/
│   └── layout/                   # レイアウト共通
│       ├── sidebar.tsx
│       ├── header.tsx
│       └── breadcrumb.tsx
├── db/                           # Drizzle ORM
│   ├── index.ts                  # DBクライアント初期化
│   ├── schema/                   # テーブル定義
│   │   ├── users.ts
│   │   ├── projects.ts
│   │   ├── tasks.ts
│   │   ├── categories.ts
│   │   ├── comments.ts
│   │   ├── activity-logs.ts
│   │   ├── relations.ts          # リレーション定義
│   │   └── index.ts              # 全スキーマ re-export
│   ├── queries/                  # 再利用可能なクエリ
│   │   ├── tasks.ts
│   │   ├── projects.ts
│   │   └── categories.ts
│   ├── mutations/                # Server Actions用ミューテーション
│   │   ├── tasks.ts
│   │   ├── projects.ts
│   │   └── categories.ts
│   └── validations/              # drizzle-zodバリデーションスキーマ
│       ├── tasks.ts
│       └── projects.ts
├── hooks/                        # カスタムフック
│   ├── use-tasks.ts
│   ├── use-projects.ts
│   ├── use-auth.ts
│   └── use-realtime.ts
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # ブラウザ用Supabaseクライアント（Auth/Realtime用）
│   │   ├── server.ts             # サーバー用Supabaseクライアント（Auth用）
│   │   └── middleware.ts         # 認証ミドルウェア
│   ├── utils.ts                  # cn() 等のユーティリティ
│   └── constants.ts              # 定数定義
├── stores/                       # Zustand ストア
│   ├── ui-store.ts               # UI状態 (サイドバー開閉等)
│   └── filter-store.ts           # フィルタ状態
├── types/                        # 型定義（Drizzle推論型を拡張）
│   ├── task.ts
│   ├── project.ts
│   ├── user.ts
│   └── index.ts
├── middleware.ts                  # Next.js ミドルウェア (認証ガード)
drizzle.config.ts                 # Drizzle Kit設定（プロジェクトルート）
supabase/
└── migrations/                   # Drizzle生成マイグレーションファイル
```

## コーディング規約

### 全般
- TypeScript strict mode を厳守。`any` 型は禁止
- 関数コンポーネントのみ使用。`"use client"` は必要な場合のみ付与
- Server Component をデフォルトとし、インタラクティブな部分のみ Client Component にする
- ファイル名はケバブケース（`task-card.tsx`）
- コンポーネント名はパスカルケース（`TaskCard`）
- 型定義は `interface` を優先（`type` は union 型等で使用）
- コメントは日本語で記述

### インポート順序
```typescript
// 1. React / Next.js
import { useState } from "react";
import { useRouter } from "next/navigation";

// 2. 外部ライブラリ
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";

// 3. 内部モジュール（lib, hooks, stores）
import { cn } from "@/lib/utils";
import { useTasks } from "@/hooks/use-tasks";

// 4. コンポーネント
import { GlassCard } from "@/components/liquid-glass/glass-card";

// 5. 型定義
import type { Task } from "@/types/task";
```

### コンポーネントパターン
```typescript
"use client";

import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  className?: string;
  onSelect?: (taskId: string) => void;
}

/** タスクカード - カンバンボード用 */
export function TaskCard({ task, className, onSelect }: TaskCardProps) {
  return (
    <div className={cn("glass-card p-4", className)}>
      {/* 実装 */}
    </div>
  );
}
```

## Liquid Glass デザインシステム

### 基本原則
- **半透明レイヤー**: `bg-white/10` ~ `bg-white/20`（ダークモード: `bg-black/20` ~ `bg-black/30`）
- **ぼかし効果**: `backdrop-blur-md` (12px) ~ `backdrop-blur-xl` (24px)
- **微細ボーダー**: `border border-white/20`
- **シャドウ**: `shadow-xl shadow-black/5`
- **グラデーション背景**: メッシュグラデーション or 動的グラデーション
- **アクセントカラー**: `#1A73E8` → `#6C63FF`（ブルー系グラデーション）

### TailwindCSS カスタムクラス（globals.css に定義）
```css
@layer components {
  /* ベースガラスカード */
  .glass-card {
    @apply bg-white/10 backdrop-blur-xl border border-white/20 
           shadow-xl shadow-black/5 rounded-2xl;
  }

  /* ホバー付きガラスカード */
  .glass-card-hover {
    @apply glass-card transition-all duration-300 
           hover:bg-white/15 hover:shadow-2xl hover:scale-[1.02];
  }

  /* サイドバー用ガラスパネル */
  .glass-sidebar {
    @apply bg-white/5 backdrop-blur-2xl border-r border-white/10 
           shadow-2xl;
  }

  /* ナビゲーションバー */
  .glass-navbar {
    @apply bg-white/10 backdrop-blur-xl border-b border-white/15 
           shadow-lg shadow-black/5;
  }

  /* モーダル/ダイアログ */
  .glass-modal {
    @apply bg-white/15 backdrop-blur-2xl border border-white/20 
           shadow-2xl rounded-3xl;
  }

  /* ボタン - プライマリ */
  .glass-button-primary {
    @apply bg-gradient-to-r from-blue-500/80 to-indigo-500/80 
           backdrop-blur-md border border-white/20 
           text-white rounded-xl px-4 py-2 
           transition-all duration-200 
           hover:from-blue-500/90 hover:to-indigo-500/90 
           hover:shadow-lg hover:shadow-blue-500/25;
  }

  /* 入力フィールド */
  .glass-input {
    @apply bg-white/5 backdrop-blur-md border border-white/15 
           rounded-xl px-4 py-2 text-white placeholder:text-white/40 
           focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20 
           transition-all duration-200;
  }

  /* カンバンカラム */
  .glass-column {
    @apply bg-white/5 backdrop-blur-lg border border-white/10 
           rounded-2xl p-4;
  }

  /* ガントチャートバー */
  .glass-gantt-bar {
    @apply bg-gradient-to-r from-blue-500/60 to-indigo-500/60 
           backdrop-blur-sm border border-white/20 
           rounded-full h-8 transition-all duration-200 
           hover:from-blue-500/80 hover:to-indigo-500/80;
  }

  /* バッジ */
  .glass-badge {
    @apply bg-white/10 backdrop-blur-sm border border-white/15 
           rounded-full px-2.5 py-0.5 text-xs font-medium;
  }

  /* ダークモード調整 */
  .dark .glass-card {
    @apply bg-black/20 border-white/10;
  }
}
```

### アニメーション（Framer Motion 共通設定）
```typescript
// lib/animations.ts
export const glassAnimations = {
  // カードの出現
  cardEnter: {
    initial: { opacity: 0, y: 20, scale: 0.95 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { duration: 0.3, ease: "easeOut" },
  },

  // モーダルの出現
  modalEnter: {
    initial: { opacity: 0, scale: 0.9, filter: "blur(10px)" },
    animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
    transition: { duration: 0.25, ease: "easeOut" },
  },

  // サイドバーのスライド
  sidebarSlide: {
    initial: { x: -280, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: { duration: 0.3, ease: "easeOut" },
  },

  // ドラッグ中のカード
  dragActive: {
    scale: 1.05,
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
    transition: { duration: 0.2 },
  },

  // リストアイテムのスタガー
  stagger: {
    container: { staggerChildren: 0.05 },
    item: {
      initial: { opacity: 0, y: 10 },
      animate: { opacity: 1, y: 0 },
    },
  },
};
```

### 背景グラデーション
```typescript
// メッシュグラデーション背景コンポーネント
// app/layout.tsx のbodyに適用
const meshGradientStyle = {
  background: `
    radial-gradient(at 20% 20%, rgba(59, 130, 246, 0.15) 0%, transparent 50%),
    radial-gradient(at 80% 20%, rgba(99, 102, 241, 0.12) 0%, transparent 50%),
    radial-gradient(at 50% 80%, rgba(139, 92, 246, 0.1) 0%, transparent 50%),
    radial-gradient(at 0% 100%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
    linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #0d0d1f 100%)
  `,
};
```

## データベース設計（Drizzle ORM）

### Drizzle設定
```typescript
// drizzle.config.ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./supabase/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

```typescript
// src/db/index.ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Supabase Connection Pooler (Transaction mode) → prepare: false
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
export const db = drizzle(client, { schema });
```

### スキーマ定義パターン
```typescript
// src/db/schema/tasks.ts の例
import { pgTable, pgEnum, uuid, text, date, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { users } from "./users";
import { projects } from "./projects";

export const taskStatusEnum = pgEnum("task_status", ["open", "in_progress", "resolved", "closed"]);
export const taskPriorityEnum = pgEnum("task_priority", ["high", "medium", "low"]);

export const tasks = pgTable("tasks", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  parentTaskId: uuid("parent_task_id").references(() => tasks.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: jsonb("description"),  // tiptap JSON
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

// Drizzle推論型（アプリ全体でこれを使用）
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;

// drizzle-zod バリデーション（react-hook-formで使用）
export const insertTaskSchema = createInsertSchema(tasks, {
  title: (schema) => schema.min(1, "タイトルは必須です").max(200),
});
export const selectTaskSchema = createSelectSchema(tasks);
```

### リレーション定義
```typescript
// src/db/schema/relations.ts
import { relations } from "drizzle-orm";

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  project: one(projects, { fields: [tasks.projectId], references: [projects.id] }),
  creator: one(users, { fields: [tasks.createdBy], references: [users.id] }),
  parentTask: one(tasks, { fields: [tasks.parentTaskId], references: [tasks.id] }),
  assignees: many(taskAssignees),
  categories: many(taskCategories),
  comments: many(comments),
  activityLogs: many(activityLogs),
}));
```

### クエリパターン（Relational Query API）
```typescript
// src/db/queries/tasks.ts
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { eq, and, isNull } from "drizzle-orm";

export async function getTasksByProject(projectId: string) {
  return db.query.tasks.findMany({
    where: and(eq(tasks.projectId, projectId), isNull(tasks.deletedAt)),
    with: {
      assignees: { with: { user: true } },
      categories: { with: { category: true } },
      creator: true,
    },
    orderBy: (tasks, { asc }) => [asc(tasks.sortOrder)],
  });
}
```

### Server Actions パターン
```typescript
// src/db/mutations/tasks.ts
"use server";

import { db } from "@/db";
import { tasks, insertTaskSchema } from "@/db/schema";
import { revalidatePath } from "next/cache";

export async function createTaskAction(formData: FormData) {
  const parsed = insertTaskSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.flatten() };

  const task = await db.insert(tasks).values(parsed.data).returning();
  revalidatePath(`/projects/${parsed.data.projectId}`);
  return { data: task[0] };
}
```

### Supabase RLS ポリシー方針
- 全テーブルにRLSを有効化
- `project_members` テーブルを基準に、プロジェクト単位のアクセス制御を実現
- 読み取り: プロジェクトメンバーのみ
- 書き込み: member以上（viewerは読み取り専用）
- 削除: admin のみ
- **重要**: DrizzleはDB直接接続のため、RLSに加えてアプリケーション層でも権限チェックを実装すること

### 主要テーブル
```
users            - Supabase Auth連携
projects         - プロジェクト管理
project_members  - メンバー・ロール管理 (admin/member/viewer)
categories       - カテゴリ管理 (プロジェクト単位)
tasks            - タスク管理 (ステータス: open/in_progress/resolved/closed)
task_assignees   - タスク担当者 (複数アサイン対応)
task_categories  - タスク-カテゴリ紐付け (多対多)
comments         - コメント (tiptap JSON)
activity_logs    - アクティビティログ
```

## ローカル開発環境（Supabase CLI + Docker）

### 前提条件
- Docker Desktop（または互換ランタイム）
- Node.js 20+
- pnpm

### 環境構成図
```
┌─────────────────────────────────────────────────┐
│  ローカルマシン                                    │
│                                                   │
│  ┌──────────────┐    ┌──────────────────────────┐ │
│  │  Next.js      │    │  Docker (supabase start)  │ │
│  │  localhost:3000│───▶│                          │ │
│  │               │    │  PostgreSQL  :54322       │ │
│  │  Drizzle ORM ─┼───▶│  Auth        :54321      │ │
│  │               │    │  Storage     :54321      │ │
│  │  Supabase SDK─┼───▶│  Realtime    :54321      │ │
│  │  (Auth/RT)    │    │  Studio      :54323      │ │
│  └──────────────┘    │  Mailpit     :54324      │ │
│                       └──────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

### 初回セットアップ手順
```bash
# 1. Supabase CLIインストール
pnpm add -D supabase

# 2. Supabase初期化（supabase/ フォルダ作成）
npx supabase init

# 3. ローカルSupabase起動（初回はDockerイメージのDLで時間がかかる）
npx supabase start

# 4. 起動後に表示される情報を.env.localに設定
#    API URL:     http://localhost:54321
#    DB URL:      postgresql://postgres:postgres@localhost:54322/postgres
#    Studio URL:  http://localhost:54323
#    anon key:    eyJh......
#    service_role key: eyJh......
```

### 環境変数（.env.local）
```bash
# --- Supabase (ブラウザ用: Auth/Realtime) ---
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh......  # supabase start で表示される値

# --- Drizzle ORM (サーバー用: DB直接接続) ---
DATABASE_URL=postgresql://postgres:postgres@localhost:54322/postgres

# --- 本番環境では以下に差し替え ---
# NEXT_PUBLIC_SUPABASE_URL=https://<project-id>.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=<本番anon key>
# DATABASE_URL=<Supabase Connection Pooler URI (Transaction mode)>
```

### マイグレーション管理（Drizzle Kit単独）
```
スキーマ変更の流れ:

  src/db/schema/*.ts を編集
         │
         ▼
  pnpm drizzle-kit generate   ← マイグレーションSQL生成
         │
         ▼
  supabase/migrations/XXXX_*.sql が生成される
         │
         ▼
  pnpm drizzle-kit migrate    ← ローカルDBに適用
         │
         ▼
  ローカルで動作確認
         │
         ▼
  git commit & push
         │
         ▼
  本番: DATABASE_URLを本番に切り替えて drizzle-kit migrate
```

**開発中の素早いイテレーション**（マイグレーションファイル不要の場合）:
```bash
pnpm drizzle-kit push    # スキーマを直接ローカルDBに反映（開発専用）
```

### RLSポリシーとAuth設定
DrizzleはRLSを管理しないため、以下は手動SQLで管理する:
```bash
# RLSポリシーのSQLファイルを手動作成
supabase/migrations/001_rls_policies.sql

# auth.usersトリガー（サインアップ時にusersテーブルに自動INSERT）
supabase/migrations/002_auth_trigger.sql
```
これらは `drizzle-kit generate` で上書きされないよう、ファイル名の命名規則に注意する。

### ローカル開発の日常コマンド
```bash
# Supabaseローカル起動/停止
npx supabase start
npx supabase stop

# ローカルDBリセット（全データ消去 + マイグレーション再適用）
npx supabase db reset

# Supabase Studio（ブラウザでDB閲覧）
# http://localhost:54323

# Drizzle Studio（別のDB閲覧UI）
pnpm drizzle-kit studio

# Mailpit（ローカルメール確認: パスワードリセット等）
# http://localhost:54324
```

### 本番デプロイ時の注意
- `DATABASE_URL` を本番のSupabase Connection Pooler URIに変更
- Connection Pooler の Transaction mode を使用する場合は `prepare: false` が必須
- `drizzle-kit migrate` で本番DBにマイグレーション適用
- RLSポリシーは Supabase ダッシュボード or `supabase db push` で別途適用

## コマンドリファレンス

```bash
# === 開発サーバー ===
pnpm dev                          # Next.js開発サーバー (localhost:3010)

# === Supabase CLI (ローカル環境) ===
npx supabase start                # ローカルSupabase起動
npx supabase stop                 # ローカルSupabase停止
npx supabase stop --no-backup     # 停止 + データ削除
npx supabase db reset             # DB初期化（マイグレーション再適用）
npx supabase status               # ローカル環境の状態確認

# === Drizzle ORM ===
pnpm drizzle-kit generate         # マイグレーションSQL生成（スキーマ変更後）
pnpm drizzle-kit migrate          # マイグレーション実行
pnpm drizzle-kit push             # スキーマ直接反映（開発用、マイグレーション不要）
pnpm drizzle-kit studio           # Drizzle Studio起動（DBブラウザ）

# === shadcn/ui ===
npx shadcn@latest add <component> # コンポーネント追加

# === テスト ===
pnpm test                         # Vitest
pnpm test:e2e                     # Playwright

# === リント・フォーマット ===
pnpm lint
pnpm format
```

## 実装上の注意点

1. **Server Component vs Client Component**
   - データフェッチはServer Componentで行う（`db/queries/` の関数を直接呼び出す）
   - `"use client"` は D&D、フォーム、アニメーション等のインタラクティブ部分のみ
   - Drizzle DBクライアント（`db/index.ts`）はサーバーサイドのみで使用（Server Component, Server Actions, API Routes）
   - Supabaseクライアントは認証（Auth）とリアルタイム（Realtime）のみで使用し、データアクセスはDrizzleに統一

2. **Drizzle ORM のベストプラクティス**
   - スキーマ定義は `db/schema/` に1テーブル1ファイルで管理し、`index.ts` で re-export
   - 型は `$inferSelect` / `$inferInsert` の推論型を使い、手動型定義を最小限にする
   - バリデーションは `drizzle-zod` の `createInsertSchema` でスキーマから自動生成し、react-hook-form と連携
   - リレーショナルクエリは `db.query.*.findMany({ with: {} })` を使い、N+1問題を回避
   - ミューテーションは Server Actions (`"use server"`) で実装し、`revalidatePath` でキャッシュを更新

2. **パフォーマンス**
   - `backdrop-blur` はGPU負荷が高い。不要な要素に乱用しない
   - カンバンボードは仮想化（大量タスク対応）を検討
   - ガントチャートは表示範囲外の要素をアンマウント

3. **アクセシビリティ**
   - Liquid Glassスタイルでもテキストのコントラスト比4.5:1以上を維持
   - D&D操作にはキーボード代替操作を提供
   - `prefers-reduced-motion` でアニメーションを無効化可能にする

4. **リアルタイム**
   - Supabase Realtimeでカンバンボードのリアルタイム同期を実装
   - 楽観的更新（Optimistic Update）でUXを向上
