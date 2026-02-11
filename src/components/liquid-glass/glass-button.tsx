"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type GlassButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** ボタンのバリアント */
  variant?: GlassButtonVariant;
}

const variantClasses: Record<GlassButtonVariant, string> = {
  primary: cn(
    "bg-gradient-to-r from-blue-500/80 to-indigo-500/80",
    "backdrop-blur-md border border-white/20",
    "text-white rounded-xl px-4 py-2",
    "transition-all duration-200",
    "hover:from-blue-500/90 hover:to-indigo-500/90",
    "hover:shadow-lg hover:shadow-blue-500/25",
    "disabled:opacity-50 disabled:cursor-not-allowed"
  ),
  secondary: cn(
    "bg-white/10 backdrop-blur-md border border-white/20",
    "text-white rounded-xl px-4 py-2",
    "transition-all duration-200",
    "hover:bg-white/15",
    "disabled:opacity-50 disabled:cursor-not-allowed"
  ),
  ghost: cn(
    "bg-transparent border border-transparent",
    "text-white/70 rounded-xl px-4 py-2",
    "transition-all duration-200",
    "hover:bg-white/10 hover:text-white",
    "disabled:opacity-50 disabled:cursor-not-allowed"
  ),
  danger: cn(
    "bg-gradient-to-r from-red-500/80 to-rose-500/80",
    "backdrop-blur-md border border-white/20",
    "text-white rounded-xl px-4 py-2",
    "transition-all duration-200",
    "hover:from-red-500/90 hover:to-rose-500/90",
    "hover:shadow-lg hover:shadow-red-500/25",
    "disabled:opacity-50 disabled:cursor-not-allowed"
  ),
};

/** Liquid Glass スタイルのボタン */
export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ variant = "primary", className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(variantClasses[variant], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

GlassButton.displayName = "GlassButton";
