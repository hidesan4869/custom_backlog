"use client";

import { forwardRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface GlassModalProps {
  /** モーダルの表示状態 */
  open: boolean;
  /** 表示状態の変更ハンドラ */
  onOpenChange: (open: boolean) => void;
  /** モーダルのタイトル */
  title: string;
  /** モーダルの説明文 */
  description?: string;
  /** モーダルのコンテンツ */
  children: React.ReactNode;
  /** フッター要素 */
  footer?: React.ReactNode;
  /** カスタムクラス */
  className?: string;
}

/** Liquid Glass スタイルのモーダル */
export const GlassModal = forwardRef<HTMLDivElement, GlassModalProps>(
  ({ open, onOpenChange, title, description, children, footer, className }, ref) => {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          ref={ref}
          className={cn(
            "glass-modal border-white/20 bg-white/15 backdrop-blur-2xl",
            "sm:max-w-lg",
            className
          )}
        >
          <DialogHeader>
            <DialogTitle className="text-white">{title}</DialogTitle>
            {description && (
              <DialogDescription className="text-white/60">
                {description}
              </DialogDescription>
            )}
          </DialogHeader>
          <div className="py-4">{children}</div>
          {footer && <DialogFooter>{footer}</DialogFooter>}
        </DialogContent>
      </Dialog>
    );
  }
);

GlassModal.displayName = "GlassModal";
