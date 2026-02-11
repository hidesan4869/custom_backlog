import { SidebarWrapper } from "@/components/layout/sidebar-wrapper";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";

export const dynamic = "force-dynamic";

/** ダッシュボードレイアウト - サイドバー + メインコンテンツ */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // DB未接続時はプロジェクト空配列でレンダリング
  let projects: Awaited<ReturnType<typeof import("@/db/queries/projects").getProjects>> = [];

  try {
    const { getProjects } = await import("@/db/queries/projects");
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      projects = await getProjects(user.id);
    }
  } catch {
    // DB未接続時は空配列のまま
  }

  return (
    <div className="flex min-h-screen">
      {/* デスクトップサイドバー */}
      <div className="hidden lg:block">
        <SidebarWrapper projects={projects} />
      </div>

      {/* モバイルサイドバー（Sheet） */}
      <MobileSidebar projects={projects} />

      {/* メインコンテンツ */}
      <main className="flex-1 lg:ml-[280px] flex flex-col min-h-screen">
        {children}
      </main>
    </div>
  );
}
