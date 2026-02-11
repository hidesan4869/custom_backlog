"use client";

import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";
import { sidebarSlide, sidebarSlideTransition } from "@/lib/animations";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

interface GlassSidebarProps {
  children: React.ReactNode;
  className?: string;
}

/** Liquid Glass スタイルのサイドバー */
export function GlassSidebar({ children, className }: GlassSidebarProps) {
  const { sidebarOpen, toggleSidebar } = useUIStore();

  return (
    <>
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside
            variants={sidebarSlide}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={sidebarSlideTransition}
            className={cn(
              "glass-sidebar fixed left-0 top-0 z-40 h-screen w-[280px] flex flex-col",
              className
            )}
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <h1 className="text-lg font-semibold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                TaskFlow
              </h1>
              <button
                onClick={toggleSidebar}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                aria-label="サイドバーを閉じる"
              >
                <PanelLeftClose className="h-4 w-4 text-white/60" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {children}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* 折りたたみ時のトグルボタン */}
      {!sidebarOpen && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={toggleSidebar}
          className="fixed left-4 top-4 z-40 p-2 rounded-xl glass-card hover:bg-white/15 transition-colors"
          aria-label="サイドバーを開く"
        >
          <PanelLeftOpen className="h-5 w-5 text-white/60" />
        </motion.button>
      )}
    </>
  );
}
