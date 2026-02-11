"use client";

import { cn } from "@/lib/utils";

interface GlassNavbarProps {
  children: React.ReactNode;
  className?: string;
}

/** Liquid Glass スタイルのナビゲーションバー */
export function GlassNavbar({ children, className }: GlassNavbarProps) {
  return (
    <header
      className={cn(
        "glass-navbar sticky top-0 z-30 flex h-14 items-center gap-4 px-6",
        className
      )}
    >
      {children}
    </header>
  );
}
