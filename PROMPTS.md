# 機能単位の実装プロンプト集

以下のプロンプトはClaude Codeに順番に投入して使用します。
各プロンプトは独立して実行可能ですが、Phase順に進めることを推奨します。

---

## Phase 1: プロジェクト初期セットアップ

### Prompt 1-0: Supabaseローカル開発環境セットアップ

```
Supabase CLIを使ったローカル開発環境をセットアップしてください。

【前提】
- Docker Desktopがインストール済み・起動済みであること
- Node.js 20+ がインストール済みであること

【手順】
1. Supabase CLIをdevDependencyとしてインストール
   pnpm add -D supabase

2. Supabase初期化
   npx supabase init
   → supabase/ フォルダが作成される

3. supabase/config.toml を確認し、必要に応じて以下を調整:
   - [auth] のsite_url = "http://localhost3010"
   - [auth] のadditional_redirect_urls = ["http://localhost3010"]
   - [auth.external.google] enabled = true（Google OAuth用、後で設定）
   - [auth.external.github] enabled = true（GitHub OAuth用、後で設定）

4. ローカルSupabase起動
   npx supabase start
   → API URL, DB URL, Studio URL, anon key, service_role key が表示される

5. .env.local ファイルを作成（CLAUDE.mdの環境変数セクション参照）
   - NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
   - NEXT_PUBLIC_SUPABASE_ANON_KEY=（表示されたanon key）
   - DATABASE_URL=postgresql://postgres:postgres@localhost:54322/postgres

6. 動作確認
   - http://localhost:54323 でSupabase Studioが開くことを確認
   - http://localhost:54324 でMailpitが開くことを確認

【package.jsonにスクリプト追加】
  "scripts": {
    "supabase:start": "npx supabase start",
    "supabase:stop": "npx supabase stop",
    "supabase:reset": "npx supabase db reset",
    "supabase:status": "npx supabase status",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio"
  }

【.gitignore に追加】
.env.local
.env.production.local
```

### Prompt 1-1: Next.js プロジェクト作成と基本設定

```
Next.jsプロジェクトを作成し、基本設定を行ってください。

【要件】
- Next.js 16 (App Router) + TypeScript (strict mode)
- TailwindCSS v4
- ESLint + Prettier設定
- パッケージマネージャはpnpm

【インストールするパッケージ】
- shadcn/ui (npx shadcn@latest init)
- framer-motion
- @tanstack/react-query
- zustand
- react-hook-form + zod + @hookform/resolvers
- drizzle-orm + postgres (postgres-jsドライバー)
- drizzle-zod (スキーマからZodバリデーション自動生成)
- drizzle-kit (devDependency: マイグレーション・スタジオ)
- @supabase/supabase-js + @supabase/ssr (認証・Realtime用のみ)
- lucide-react
- date-fns

【設定ファイル】
- tsconfig.json: strict mode, パスエイリアス @/ → src/
- .env.local テンプレート:
    NEXT_PUBLIC_SUPABASE_URL=
    NEXT_PUBLIC_SUPABASE_ANON_KEY=
    DATABASE_URL= (Supabase Connection Pooler URI)
- drizzle.config.ts: CLAUDE.mdのDrizzle設定を参照
- CLAUDE.md を読み込み、ディレクトリ構造をそのまま作成してください

【初期shadcnコンポーネント】
button, card, dialog, dropdown-menu, input, label, select, separator, 
sheet, skeleton, tabs, toast, tooltip, avatar, badge, command, popover
```

### Prompt 1-2: Liquid Glass テーマとグローバルスタイル

```
Liquid Glassデザインシステムのグローバルスタイルを実装してください。

【要件】
- CLAUDE.mdに定義されたLiquid Glassカスタムクラスをglobals.cssに実装
- メッシュグラデーション背景をルートレイアウトに適用
- ダークモード対応（デフォルトはダークモード）
- カラーパレット: アクセント #1A73E8 → #6C63FF のグラデーション
- フォント: Inter (英語) + Noto Sans JP (日本語) を next/font で設定

【作成するファイル】
1. src/app/globals.css - 全Liquid Glassクラス定義
2. src/app/layout.tsx - ルートレイアウト（メッシュグラデーション背景、フォント、ThemeProvider）
3. src/components/providers.tsx - TanStack Query Provider, Theme Provider
4. src/lib/animations.ts - Framer Motion共通アニメーション定義（CLAUDE.md参照）

【Liquid Glassの実装ポイント】
- backdrop-filter: blur() による実際のぼかし効果
- bg-white/10 等の半透明背景
- border-white/20 の微細なボーダー
- shadow-xl によるドロップシャドウ
- ホバー時の微細なスケール・シャドウ変化
- prefers-reduced-motion 対応
```

### Prompt 1-3: Liquid Glass 基本コンポーネント

```
Liquid Glassスタイルの基本UIコンポーネントを作成してください。
shadcn/uiを拡張する形で、ガラスモーフィズムのバリアントを追加します。

【作成するコンポーネント】
1. src/components/liquid-glass/glass-card.tsx
   - variant: default | hover | interactive
   - Framer Motionのアニメーション付き
   - className合成対応（cn()使用）

2. src/components/liquid-glass/glass-sidebar.tsx
   - 折りたたみ可能（Zustandで状態管理）
   - アクティブ項目のガラスハイライト
   - Framer Motionスライドアニメーション

3. src/components/liquid-glass/glass-modal.tsx
   - shadcn/uiのDialogを拡張
   - ガラスモーフィズムオーバーレイ
   - 出現時のブラーアニメーション

4. src/components/liquid-glass/glass-navbar.tsx
   - 固定ヘッダー
   - スクロール時にぼかし強度が変化

5. src/components/liquid-glass/glass-button.tsx
   - variant: primary | secondary | ghost | danger
   - グラデーション + ぼかし効果
   - ホバーアニメーション

6. src/components/liquid-glass/glass-input.tsx
   - shadcn/uiのInputを拡張
   - フォーカス時のグロー効果
   - エラー状態のスタイル

すべてのコンポーネントに対してPropsのinterface定義を付けてください。
```

---

## Phase 2: 認証とSupabase基盤

### Prompt 2-1: Supabase認証

```
Supabase Authを使った認証機能を実装してください。

【要件】
1. Supabaseクライアント設定
   - src/lib/supabase/client.ts (ブラウザ用 createBrowserClient)
   - src/lib/supabase/server.ts (サーバー用 createServerClient)
   - src/middleware.ts (認証ミドルウェア: 未認証→/login リダイレクト)

2. 認証ページ（Liquid Glassスタイル）
   - src/app/(auth)/login/page.tsx
     - メール/パスワードログイン
     - Google OAuth ボタン
     - GitHub OAuth ボタン
     - パスワードリセットリンク
     - サインアップへの導線
   - src/app/(auth)/signup/page.tsx
     - メール/パスワードでのアカウント作成
     - react-hook-form + zod バリデーション
   - src/app/(auth)/layout.tsx
     - 中央配置のガラスカード

3. 認証フック
   - src/hooks/use-auth.ts
     - useUser(): 現在のユーザー情報
     - useSignIn(): ログイン
     - useSignUp(): サインアップ
     - useSignOut(): ログアウト

4. ルート保護
   - middleware.tsで /projects/* 以下を認証必須にする
   - (auth) グループは未認証でもアクセス可能

UIはすべてLiquid Glassスタイルで実装してください。
ログインページの背景にはアニメーション付きメッシュグラデーションを適用してください。
```

### Prompt 2-2: Drizzle ORMスキーマ定義

```
Drizzle ORMのスキーマ定義を作成してください。
CLAUDE.mdのデータベース設計とスキーマ定義パターンに従ってください。

【作成するファイル】

1. src/db/index.ts - DBクライアント初期化
   - postgres-jsドライバー使用
   - Supabase Connection Pooler接続（prepare: false）
   - schema全体をimportしてdrizzle()に渡す

2. src/db/schema/users.ts
   - id (UUID, PK, Supabase Auth UIDと連携)
   - email, display_name, avatar_url
   - created_at, updated_at
   - $inferSelect / $inferInsert 型export

3. src/db/schema/projects.ts
   - id, name, description, owner_id (FK→users)
   - created_at, updated_at

4. src/db/schema/project-members.ts
   - id, project_id (FK), user_id (FK)
   - role: pgEnum("project_role", ["admin", "member", "viewer"])
   - joined_at
   - UNIQUE制約: (project_id, user_id)

5. src/db/schema/categories.ts
   - id, project_id (FK), name, color, sort_order, created_at

6. src/db/schema/tasks.ts
   - CLAUDE.mdのスキーマ定義パターンに従う
   - taskStatusEnum, taskPriorityEnum をpgEnumで定義
   - 全フィールド: id, project_id, parent_task_id, title, description(jsonb),
     status, priority, start_date, due_date, created_by, sort_order,
     created_at, updated_at, deleted_at

7. src/db/schema/task-assignees.ts (task_id FK, user_id FK, assigned_at)
8. src/db/schema/task-categories.ts (task_id FK, category_id FK, 複合PK)
9. src/db/schema/comments.ts (id, task_id FK, user_id FK, content JSONB, created_at, updated_at)
10. src/db/schema/activity-logs.ts (id, task_id FK, user_id FK, action TEXT, changes JSONB, created_at)

11. src/db/schema/relations.ts - 全テーブルのリレーション定義
    - CLAUDE.mdのリレーション定義パターンに従う
    - one() / many() で全リレーションを定義

12. src/db/schema/index.ts - 全スキーマのre-export

13. drizzle.config.ts - プロジェクトルートに配置
    - out: "./supabase/migrations"

【バリデーション】
14. src/db/validations/tasks.ts
    - drizzle-zodのcreateInsertSchema / createSelectSchemaを使用
    - タイトル必須、最大200文字等のカスタムバリデーション追加

15. src/db/validations/projects.ts
    - プロジェクト名必須バリデーション

【RLSポリシーとAuthトリガー（手動SQL）】
16. supabase/rls_policies.sql (手動作成、drizzle-kitの管理外)
    - 全テーブルでRLS有効化
    - project_membersを基準にアクセス制御
    - SELECT: プロジェクトメンバーのみ
    - INSERT/UPDATE: member以上
    - DELETE: adminのみ

17. supabase/auth_trigger.sql (手動作成)
    - auth.usersにINSERTされたらpublic.usersに自動INSERT するトリガー

【実行手順（ローカル開発）】
1. スキーマファイル作成後:
   pnpm db:push           # ローカルDBに直接反映（開発中の素早いイテレーション）

2. スキーマが安定したら:
   pnpm db:generate       # マイグレーションSQL生成
   pnpm db:migrate        # ローカルDBにマイグレーション適用

3. RLSポリシーとAuthトリガーはSupabase Studio (localhost:54323) の
   SQL Editorで手動実行、またはsupabase/配下にSQLファイルとして保存

4. 動作確認:
   pnpm db:studio         # Drizzle Studioでテーブル・データ確認
   # or http://localhost:54323 でSupabase Studio確認
```

### Prompt 2-3: Drizzleクエリ・ミューテーション・データアクセス層

```
Drizzle ORMのデータアクセス層を実装してください。
CLAUDE.mdのクエリパターンとServer Actionsパターンに従ってください。

【要件】

1. src/db/queries/ - 再利用可能なクエリ関数（Server Componentから直接呼び出す）

   src/db/queries/projects.ts
   - getProjects(userId): 参加プロジェクト一覧（db.query.projects.findMany + with: members）
   - getProject(projectId): 単一プロジェクト（メンバー含む）
   - getProjectMembers(projectId): メンバー一覧

   src/db/queries/tasks.ts
   - getTasksByProject(projectId, filters?): タスク一覧（フィルタ対応、リレーション含む）
     - filters: { status?, priority?, assigneeId?, categoryId?, search? }
     - with: { assignees→user, categories→category, creator }
     - where: deletedAt IS NULL
   - getTask(taskId): タスク詳細（担当者・カテゴリ・コメント・アクティビティ含む）
   - getTasksForGantt(projectId): ガントチャート用（start_date, due_date必須のタスクのみ）
   - getTasksForBoard(projectId): カンバン用（ステータスでグループ化、sortOrder順）

   src/db/queries/categories.ts
   - getCategoriesByProject(projectId): カテゴリ一覧（sortOrder順）

2. src/db/mutations/ - Server Actions（"use server"）

   src/db/mutations/projects.ts
   - createProjectAction(formData): プロジェクト作成 + 自動でadminメンバー追加
   - updateProjectAction(projectId, formData): プロジェクト更新
   - deleteProjectAction(projectId): プロジェクト削除
   - inviteMemberAction(projectId, email, role): メンバー招待

   src/db/mutations/tasks.ts
   - createTaskAction(formData): タスク作成 + アクティビティログ記録
   - updateTaskAction(taskId, formData): タスク更新 + 変更差分をアクティビティログに記録
   - updateTaskStatusAction(taskId, status): ステータス変更（カンバンD&D用）
   - updateTaskSortAction(taskId, sortOrder, newStatus?): 並び順変更
   - deleteTaskAction(taskId): 論理削除（deletedAtをセット）
   - assignTaskAction(taskId, userIds): 担当者アサイン
   - addCommentAction(taskId, content): コメント追加

   src/db/mutations/categories.ts
   - createCategoryAction, updateCategoryAction, deleteCategoryAction

3. src/types/ - アプリケーション型（Drizzle推論型を拡張）
   - task.ts: Drizzleの$inferSelectをベースに、withで取得するリレーション型を定義
     例: type TaskWithRelations = Task & { assignees: ..., categories: ..., creator: ... }
   - project.ts, user.ts も同様
   - index.ts: 全型をre-export

4. src/hooks/ - TanStack Queryフック（Client Componentから使用）
   - use-projects.ts: useProjects, useProject（Server Actionをラップ）
   - use-tasks.ts: useTasks, useTask, useCreateTask, useUpdateTaskStatus（楽観的更新）
   - use-categories.ts: カテゴリCRUD

【重要な実装ポイント】
- クエリ関数はServer Componentから直接呼び出せるようにasync関数として定義
- Server ActionsはinsertTaskSchema等のdrizzle-zodバリデーションを使用
- ミューテーション後は revalidatePath() でキャッシュを更新
- カンバンD&D用のupdateTaskStatusActionは楽観的更新に対応（TanStack Query側で実装）
- アクティビティログはミューテーション内で自動記録（変更前後のJSONを保存）
```

---

## Phase 3: プロジェクト管理とレイアウト

### Prompt 3-1: ダッシュボードレイアウト

```
認証後のメインレイアウトを実装してください。

【要件】
1. src/app/(dashboard)/layout.tsx
   - 左サイドバー + メインコンテンツ領域
   - GlassSidebar使用
   - レスポンシブ対応（モバイルではシートで表示）

2. src/components/layout/sidebar.tsx
   - プロジェクト一覧（アイコン + プロジェクト名）
   - アクティブプロジェクトのハイライト
   - プロジェクト追加ボタン
   - 下部にユーザーアバター + 設定リンク
   - 折りたたみ対応

3. src/components/layout/header.tsx
   - パンくずリスト
   - ビュー切替タブ（一覧 / カンバン / ガントチャート）
   - 検索バー（glass-input使用）
   - 通知アイコン（将来用のプレースホルダー）

4. src/components/layout/breadcrumb.tsx
   - 現在のルートに応じた動的パンくず

すべてLiquid Glassスタイルで実装してください。
サイドバーは半透明パネルで、背景のメッシュグラデーションが透けて見えるようにしてください。
```

### Prompt 3-2: プロジェクトCRUD

```
プロジェクトの一覧・作成・設定ページを実装してください。

【要件】
1. src/app/(dashboard)/projects/page.tsx - プロジェクト一覧
   - GlassCardによるグリッド表示
   - 各カードにプロジェクト名、メンバー数、タスク進捗バー
   - 新規作成ボタン（モーダルを開く）
   - Framer Motionのスタガーアニメーションで表示

2. プロジェクト作成モーダル
   - プロジェクト名（必須）
   - 説明（任意）
   - react-hook-form + zod バリデーション
   - GlassModalで表示

3. src/app/(dashboard)/projects/[projectId]/settings/page.tsx
   - プロジェクト名・説明の編集
   - メンバー管理（一覧、招待、ロール変更、削除）
   - カテゴリ管理（CRUD、カラーピッカー、ドラッグで並び替え）
   - 危険ゾーン（プロジェクト削除）

4. src/app/(dashboard)/projects/[projectId]/page.tsx - ダッシュボード
   - ステータス別タスク数のサマリーカード
   - 期限切れタスク一覧
   - 直近のアクティビティログ
   - 担当者別タスク数チャート（シンプルな棒グラフ）

カテゴリのカラーピッカーはプリセットカラー（8色程度）から選択する形式にしてください。
```

---

## Phase 4: タスク管理コア

### Prompt 4-1: タスクCRUDとtiptapエディタ

```
タスクの起票・編集・詳細表示とtiptapエディタを実装してください。

【要件】
1. tiptapエディタ (src/components/editor/)
   - tiptap-editor.tsx: メインエディタコンポーネント
   - toolbar.tsx: ツールバー（Liquid Glassスタイル）
   - 対応する拡張機能:
     - StarterKit (見出し, 太字, 斜体, 取り消し線, コードブロック, 引用, リスト)
     - TaskList (チェックリスト)
     - Link
     - Placeholder
     - Markdown shortcuts (# → H1, ** → 太字 等)
   - Props: content (JSON), onChange, editable, placeholder
   - JSONとHTML両方の出力に対応

2. タスク起票 (src/components/task/task-form.tsx)
   - GlassModalまたはスライドパネル
   - フィールド: タイトル, 説明(tiptap), ステータス, 優先度, 担当者(複数選択), 
     カテゴリ(複数選択), 開始日, 期限日
   - react-hook-form + zod バリデーション
   - 担当者はComboBoxでメンバーから検索選択
   - カテゴリはカラーバッジ付きで表示

3. タスク詳細 (src/app/(dashboard)/projects/[projectId]/tasks/[taskId]/page.tsx)
   - 左側: タスク情報 + tiptapエディタ（インライン編集可能）
   - 右側: メタ情報パネル（ステータス, 優先度, 担当者, カテゴリ, 日付）
   - 下部: コメントセクション
   - 下部: アクティビティログ

4. タスク一覧 (src/app/(dashboard)/projects/[projectId]/tasks/page.tsx)
   - テーブル形式のタスク一覧
   - カラム: タイトル, ステータス, 優先度, 担当者, カテゴリ, 期限日
   - フィルタバー（ステータス, 優先度, 担当者, カテゴリ）
   - ソート対応
   - 行クリックでタスク詳細へ遷移

tiptapのインストール:
pnpm add @tiptap/react @tiptap/starter-kit @tiptap/extension-link 
  @tiptap/extension-task-list @tiptap/extension-task-item 
  @tiptap/extension-placeholder
```

### Prompt 4-2: コメントとアクティビティログ

```
タスクへのコメント機能とアクティビティログを実装してください。

【要件】
1. コメントセクション (src/components/task/task-comments.tsx)
   - コメント一覧（時系列降順）
   - 各コメント: アバター, ユーザー名, 投稿日時, 本文(tiptap JSONレンダリング)
   - コメント入力: tiptapエディタ（簡易版：太字, リスト, コード程度）
   - 投稿ボタン
   - コメント編集・削除（自分のコメントのみ）

2. アクティビティログ (src/components/task/task-activity.tsx)
   - タスクの変更履歴を時系列で表示
   - 表示形式: 「[ユーザー名] が [アクション] を実行 - [日時]」
   - アクション例: タスクを作成, ステータスを「処理中」に変更, 担当者を追加, コメントを投稿
   - 変更内容の差分表示（before → after）

3. アクティビティ自動記録
   - タスクの作成・更新時にactivity_logsテーブルに自動INSERT
   - Supabase Database Functionまたはフック内で実装
   - changes列にJSON形式で変更前後を記録

コメントとアクティビティログはタブで切り替え表示にしてください。
```

---

## Phase 5: カンバンボード

### Prompt 5-1: カンバンボード実装

```
ドラッグ&ドロップ対応のカンバンボードを実装してください。

【要件】
1. dnd-kitのインストール
   pnpm add @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities

2. src/app/(dashboard)/projects/[projectId]/board/page.tsx
   - カンバンボードページ（Server Component → Client Componentをラップ）

3. src/components/board/kanban-board.tsx
   - DndContext + SortableContext の設定
   - ステータス別カラム: 未対応 / 処理中 / 処理済み / 完了
   - カラム間のドラッグ&ドロップでステータス自動更新
   - 同一カラム内の並び替えでsort_order更新
   - 楽観的更新（ドロップ即座にUI反映、バックグラウンドでDB更新）
   - フィルタバー（担当者, 優先度, カテゴリ）

4. src/components/board/kanban-column.tsx
   - glass-column スタイル
   - カラムヘッダー: ステータス名 + タスク数バッジ
   - ドロップ可能領域

5. src/components/board/kanban-card.tsx
   - glass-card-hover スタイル
   - タスクタイトル
   - 優先度バッジ（高=赤, 中=黄, 低=青のガラスバッジ）
   - 担当者アバター（複数時は重ねて表示）
   - カテゴリラベル
   - 期限日（期限切れは赤テキスト）
   - クリックでタスク詳細モーダルを開く
   - ドラッグ中: scale(1.05) + shadow増加 のアニメーション

6. ドラッグオーバーレイ
   - DragOverlay使用
   - ドラッグ中のカードはゴースト表示

【パフォーマンス】
- React.memoでカードコンポーネントをメモ化
- 大量タスク時の仮想化は後で対応（まずは動作するものを）
```

---

## Phase 6: ガントチャート

### Prompt 6-1: ガントチャート実装

```
タスクのガントチャートビューを自前実装してください。
外部ライブラリは使わず、CSS Grid + Liquid Glassスタイルで構築します。

【要件】
1. src/app/(dashboard)/projects/[projectId]/gantt/page.tsx
   - ガントチャートページ

2. src/components/gantt/gantt-chart.tsx（メインコンテナ）
   - 左パネル: タスクリスト（タスク名, 担当者）
   - 右パネル: タイムライングリッド
   - 水平スクロール同期
   - 表示スケール切替ボタン: 日 / 週 / 月

3. src/components/gantt/gantt-timeline.tsx（タイムラインヘッダー）
   - 日表示: 日付（1, 2, 3...）+ 曜日
   - 週表示: 週番号
   - 月表示: 月名
   - 今日ライン: 赤い縦線で現在日を表示
   - 土日は背景色を変更

4. src/components/gantt/gantt-row.tsx（タスク行）
   - CSS Gridで日付グリッドに合わせて配置

5. src/components/gantt/gantt-bar.tsx（タスクバー）
   - glass-gantt-bar スタイル
   - 開始日〜期限日の横バー
   - ステータスに応じたグラデーション色変化
   - ホバーでタスク詳細のツールチップ表示
   - (推奨) バーの端をドラッグして期間変更

6. グルーピング
   - 担当者別 / カテゴリ別 のグルーピング表示切替
   - グループヘッダー行（折りたたみ可能）

【計算ロジック】
- 表示期間: 最も早い開始日の1週間前 〜 最も遅い期限日の1週間後
- 1日あたりの幅: 日表示=40px, 週表示=20px, 月表示=8px
- バーの位置: (start_date - 表示開始日) * 日幅
- バーの幅: (due_date - start_date + 1) * 日幅

今日ラインは常に表示し、ページ読み込み時に今日の位置までスクロールしてください。
```

---

## Phase 7: 仕上げ

### Prompt 7-1: 検索とフィルタリング

```
全体的な検索機能とフィルタリングを実装してください。

【要件】
1. グローバル検索 (src/components/layout/search-command.tsx)
   - shadcn/ui の Command コンポーネント使用
   - Cmd+K / Ctrl+K でコマンドパレットを開く
   - タスクのタイトル・説明文をSupabase full-text searchで検索
   - 検索結果からタスク詳細へ直接遷移

2. フィルタストア (src/stores/filter-store.ts)
   - Zustandで管理
   - フィルタ項目: ステータス[], 優先度[], 担当者[], カテゴリ[], 期間(from/to)
   - URLクエリパラメータと同期（ブラウザバック対応）

3. フィルタバー (src/components/task/task-filters.tsx)
   - タスク一覧、カンバン、ガントチャートで共通使用
   - Popover + チェックボックスで複数選択
   - アクティブフィルタのバッジ表示
   - クリアボタン

Liquid Glassスタイルのコマンドパレットにしてください。
背景にoverlay + blur効果を適用してください。
```

### Prompt 7-2: レスポンシブ対応とダークモード

```
レスポンシブ対応とダークモードの最終調整を行ってください。

【要件】
1. レスポンシブ対応
   - モバイル (<768px):
     - サイドバーはSheetで表示（ハンバーガーメニュー）
     - カンバンは横スクロール（1カラムずつ表示）
     - ガントチャートは週/月表示のみ
     - タスク詳細はフル画面モーダル
   - タブレット (768px-1024px):
     - サイドバーは折りたたみ（アイコンのみ表示）
   - デスクトップ (>1024px):
     - サイドバー展開表示

2. ダークモード対応
   - next-themesでテーマ切替
   - ダークモード（デフォルト）: 暗いメッシュグラデーション背景
   - ライトモード: 明るいメッシュグラデーション + glass-card は bg-white/60 に調整
   - テーマ切替ボタンをヘッダーに配置

3. アクセシビリティ最終チェック
   - テキストコントラスト比 4.5:1 以上
   - キーボードナビゲーション確認
   - prefers-reduced-motion 対応
   - スクリーンリーダー対応（aria-label等）
```

### Prompt 7-3: リアルタイム同期

```
Supabase Realtimeを使って、カンバンボードのリアルタイム同期を実装してください。

【要件】
1. src/hooks/use-realtime.ts
   - useRealtimeTasks(projectId): tasksテーブルの変更をリアルタイム購読
   - INSERT / UPDATE / DELETE イベントをハンドリング
   - TanStack Queryのキャッシュを自動更新

2. カンバンボードへの適用
   - 他のユーザーがタスクのステータスを変更したら即座にカラム移動
   - 新規タスク追加時にカードが出現アニメーション付きで表示
   - 削除時にフェードアウト

3. 接続状態の表示
   - ヘッダーに接続状態インジケーター（緑: 接続中, 赤: 切断）
   - 再接続時の自動リフェッチ

楽観的更新と Realtime の競合に注意してください。
自分の操作による更新はRealtimeイベントで重複更新しないようにしてください。
```

---

## ユーティリティプロンプト（必要に応じて使用）

### バグ修正依頼テンプレート

```
以下のバグを修正してください。

【現象】
（ここに現象を記述）

【再現手順】
1. 
2. 
3. 

【期待する動作】
（ここに期待する動作を記述）

【関連ファイル】
- 

修正はCLAUDE.mdのコーディング規約に従ってください。
修正内容の説明をコメントで残してください。
```

### 新機能追加テンプレート

```
以下の機能を追加してください。

【機能名】
（ここに機能名を記述）

【要件】
- 
- 
- 

【影響する既存コンポーネント】
- 

【UI要件】
- Liquid Glassスタイルで実装
- CLAUDE.mdのコーディング規約に従う

【テスト】
- ユニットテスト: Vitestで基本的なテストケースを作成
```

### コードレビュー依頼テンプレート

```
以下のファイルをレビューして、改善点を指摘してください。

【レビュー対象】
- （ファイルパスを列挙）

【チェック観点】
- TypeScript型の安全性
- パフォーマンス（不要な再レンダリング, メモ化の漏れ）
- Liquid Glassデザインシステムとの一貫性
- アクセシビリティ
- エラーハンドリング
- CLAUDE.mdのコーディング規約準拠

問題があれば具体的なコード修正案を提示してください。
```
