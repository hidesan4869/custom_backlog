"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

/** パス名からパンくず要素を生成するマッピング */
const BREADCRUMB_LABELS: Record<string, string> = {
  projects: "プロジェクト",
  board: "カンバン",
  gantt: "ガントチャート",
  tasks: "タスク",
  settings: "設定",
};

interface BreadcrumbItem {
  label: string;
  href: string;
  isLast: boolean;
}

/** 現在のルートに応じた動的パンくずリスト */
export function Breadcrumb({ projectName }: { projectName?: string }) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  const items: BreadcrumbItem[] = [];
  let currentPath = "";

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    currentPath += `/${segment}`;
    const isLast = i === segments.length - 1;

    // projectId セグメントはプロジェクト名に置換
    if (i === 1 && segments[0] === "projects" && projectName) {
      items.push({ label: projectName, href: currentPath, isLast });
      continue;
    }

    // taskIdセグメントはスキップ（タスク詳細のパンくずは別途対応）
    if (segments[i - 1] === "tasks" && !BREADCRUMB_LABELS[segment]) {
      continue;
    }

    const label = BREADCRUMB_LABELS[segment];
    if (label) {
      items.push({ label, href: currentPath, isLast });
    }
  }

  return (
    <nav aria-label="パンくず" className="flex items-center gap-1 text-sm">
      <Link
        href="/projects"
        className="text-white/40 hover:text-white/70 transition-colors"
      >
        <Home className="h-3.5 w-3.5" />
      </Link>
      {items.map((item) => (
        <div key={item.href} className="flex items-center gap-1">
          <ChevronRight className="h-3 w-3 text-white/30" />
          {item.isLast ? (
            <span className="text-white/70 font-medium">{item.label}</span>
          ) : (
            <Link
              href={item.href}
              className={cn(
                "text-white/40 hover:text-white/70 transition-colors"
              )}
            >
              {item.label}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}
