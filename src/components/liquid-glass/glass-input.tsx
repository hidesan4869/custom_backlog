"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** エラー状態 */
  error?: boolean;
  /** エラーメッセージ */
  errorMessage?: string;
}

/** Liquid Glass スタイルの入力フィールド */
export const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ error, errorMessage, className, ...props }, ref) => {
    return (
      <div className="w-full">
        <input
          ref={ref}
          className={cn(
            "glass-input w-full",
            error && "border-red-400/50 focus:border-red-400/70 focus:ring-red-400/20",
            className
          )}
          {...props}
        />
        {error && errorMessage && (
          <p className="mt-1.5 text-xs text-red-400">{errorMessage}</p>
        )}
      </div>
    );
  }
);

GlassInput.displayName = "GlassInput";
