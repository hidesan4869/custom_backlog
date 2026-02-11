import { Header } from "@/components/layout/header";
import { ProjectList } from "@/components/project/project-list";
import type { ProjectWithMembers } from "@/types/project";

export const dynamic = "force-dynamic";

/** プロジェクト一覧ページ */
export default async function ProjectsPage() {
  let projects: ProjectWithMembers[] = [];

  try {
    const { getProjects } = await import("@/db/queries/projects");
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      projects = await getProjects(user.id) as ProjectWithMembers[];
    }
  } catch {
    // DB未接続時は空配列
  }

  return (
    <>
      <Header />
      <div className="p-6">
        <ProjectList projects={projects} />
      </div>
    </>
  );
}
