-- ============================================
-- RLS ポリシー定義
-- drizzle-kit の管理外（手動管理）
-- ============================================

-- 全テーブルでRLSを有効化
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_assignees ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- users テーブル
-- ============================================

-- 自分自身のプロフィールは閲覧可能
CREATE POLICY "users_select_own" ON users
  FOR SELECT USING (auth.uid() = id);

-- 同じプロジェクトメンバーは閲覧可能
CREATE POLICY "users_select_project_member" ON users
  FOR SELECT USING (
    id IN (
      SELECT pm.user_id FROM project_members pm
      WHERE pm.project_id IN (
        SELECT pm2.project_id FROM project_members pm2
        WHERE pm2.user_id = auth.uid()
      )
    )
  );

-- 自分のプロフィールのみ更新可能
CREATE POLICY "users_update_own" ON users
  FOR UPDATE USING (auth.uid() = id);

-- ============================================
-- projects テーブル
-- ============================================

-- プロジェクトメンバーのみ閲覧可能
CREATE POLICY "projects_select" ON projects
  FOR SELECT USING (
    id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid()
    )
  );

-- 認証済みユーザーは作成可能
CREATE POLICY "projects_insert" ON projects
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- admin のみ更新可能
CREATE POLICY "projects_update" ON projects
  FOR UPDATE USING (
    id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- admin のみ削除可能
CREATE POLICY "projects_delete" ON projects
  FOR DELETE USING (
    id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- project_members テーブル
-- ============================================

CREATE POLICY "project_members_select" ON project_members
  FOR SELECT USING (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "project_members_insert" ON project_members
  FOR INSERT WITH CHECK (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "project_members_delete" ON project_members
  FOR DELETE USING (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- tasks テーブル
-- ============================================

CREATE POLICY "tasks_select" ON tasks
  FOR SELECT USING (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "tasks_insert" ON tasks
  FOR INSERT WITH CHECK (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid() AND role IN ('admin', 'member')
    )
  );

CREATE POLICY "tasks_update" ON tasks
  FOR UPDATE USING (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid() AND role IN ('admin', 'member')
    )
  );

CREATE POLICY "tasks_delete" ON tasks
  FOR DELETE USING (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- categories テーブル
-- ============================================

CREATE POLICY "categories_select" ON categories
  FOR SELECT USING (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "categories_insert" ON categories
  FOR INSERT WITH CHECK (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid() AND role IN ('admin', 'member')
    )
  );

CREATE POLICY "categories_update" ON categories
  FOR UPDATE USING (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid() AND role IN ('admin', 'member')
    )
  );

CREATE POLICY "categories_delete" ON categories
  FOR DELETE USING (
    project_id IN (
      SELECT project_id FROM project_members
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- task_assignees, task_categories, comments, activity_logs
-- （タスクと同じプロジェクトメンバーシップで制御）
-- ============================================

CREATE POLICY "task_assignees_select" ON task_assignees
  FOR SELECT USING (
    task_id IN (SELECT id FROM tasks WHERE project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid()
    ))
  );

CREATE POLICY "task_assignees_insert" ON task_assignees
  FOR INSERT WITH CHECK (
    task_id IN (SELECT id FROM tasks WHERE project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid() AND role IN ('admin', 'member')
    ))
  );

CREATE POLICY "task_assignees_delete" ON task_assignees
  FOR DELETE USING (
    task_id IN (SELECT id FROM tasks WHERE project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid() AND role IN ('admin', 'member')
    ))
  );

CREATE POLICY "task_categories_select" ON task_categories
  FOR SELECT USING (
    task_id IN (SELECT id FROM tasks WHERE project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid()
    ))
  );

CREATE POLICY "task_categories_insert" ON task_categories
  FOR INSERT WITH CHECK (
    task_id IN (SELECT id FROM tasks WHERE project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid() AND role IN ('admin', 'member')
    ))
  );

CREATE POLICY "task_categories_delete" ON task_categories
  FOR DELETE USING (
    task_id IN (SELECT id FROM tasks WHERE project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid() AND role IN ('admin', 'member')
    ))
  );

CREATE POLICY "comments_select" ON comments
  FOR SELECT USING (
    task_id IN (SELECT id FROM tasks WHERE project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid()
    ))
  );

CREATE POLICY "comments_insert" ON comments
  FOR INSERT WITH CHECK (
    task_id IN (SELECT id FROM tasks WHERE project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid() AND role IN ('admin', 'member')
    ))
  );

CREATE POLICY "comments_update" ON comments
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "comments_delete" ON comments
  FOR DELETE USING (user_id = auth.uid());

CREATE POLICY "activity_logs_select" ON activity_logs
  FOR SELECT USING (
    task_id IN (SELECT id FROM tasks WHERE project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid()
    ))
  );

CREATE POLICY "activity_logs_insert" ON activity_logs
  FOR INSERT WITH CHECK (
    task_id IN (SELECT id FROM tasks WHERE project_id IN (
      SELECT project_id FROM project_members WHERE user_id = auth.uid() AND role IN ('admin', 'member')
    ))
  );
