"use client";

import { forwardRef } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { cardEnter, cardEnterTransition } from "@/lib/animations";

type GlassCardVariant = "default" | "hover" | "interactive";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  /** カードのバリアント */
  variant?: GlassCardVariant;
  /** 出現アニメーションを有効にする */
  animated?: boolean;
}

const variantClasses: Record<GlassCardVariant, string> = {
  default: "glass-card",
  hover: "glass-card-hover",
  interactive: "glass-card-hover cursor-pointer",
};

/** Liquid Glass スタイルのカードコンポーネント */
export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ variant = "default", animated = true, className, children, ...props }, ref) => {
    if (!animated) {
      return (
        <motion.div
          ref={ref}
          className={cn(variantClasses[variant], className)}
          {...props}
        >
          {children}
        </motion.div>
      );
    }

    return (
      <motion.div
        ref={ref}
        variants={cardEnter}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={cardEnterTransition}
        className={cn(variantClasses[variant], className)}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

GlassCard.displayName = "GlassCard";
