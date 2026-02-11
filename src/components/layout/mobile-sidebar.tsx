"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SidebarContent } from "@/components/layout/sidebar-content";
import type { ProjectWithMembers } from "@/types/project";

interface MobileSidebarProps {
  projects: ProjectWithMembers[];
}

/** モバイル用サイドバー（Sheet表示） */
export function MobileSidebar({ projects }: MobileSidebarProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      {/* ハンバーガーメニュー */}
      <button
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-50 p-2 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 hover:bg-white/15 transition-colors"
        aria-label="メニューを開く"
      >
        <Menu className="h-5 w-5 text-white/70" />
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="w-[280px] p-0 bg-white/5 backdrop-blur-2xl border-r border-white/10"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>ナビゲーション</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col h-full">
            <div className="p-4 border-b border-white/10">
              <h1 className="text-lg font-semibold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                TaskFlow
              </h1>
            </div>
            <div className="flex-1 flex flex-col overflow-y-auto p-4">
              <SidebarContent
                projects={projects}
                onNavigate={() => setOpen(false)}
              />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
