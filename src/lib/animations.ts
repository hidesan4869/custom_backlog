import type { Variants, Transition } from "framer-motion";

/** カードの出現アニメーション */
export const cardEnter: Variants = {
  initial: { opacity: 0, y: 20, scale: 0.95 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -10, scale: 0.95 },
};

export const cardEnterTransition: Transition = {
  duration: 0.3,
  ease: "easeOut",
};

/** モーダルの出現アニメーション */
export const modalEnter: Variants = {
  initial: { opacity: 0, scale: 0.9, filter: "blur(10px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, scale: 0.9, filter: "blur(10px)" },
};

export const modalEnterTransition: Transition = {
  duration: 0.25,
  ease: "easeOut",
};

/** サイドバーのスライドアニメーション */
export const sidebarSlide: Variants = {
  initial: { x: -280, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: -280, opacity: 0 },
};

export const sidebarSlideTransition: Transition = {
  duration: 0.3,
  ease: "easeOut",
};

/** ドラッグ中のカードスタイル */
export const dragActive = {
  scale: 1.05,
  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
  transition: { duration: 0.2 },
};

/** リストアイテムのスタガーアニメーション */
export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.05 },
  },
};

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

/** オーバーレイのフェードアニメーション */
export const overlayFade: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};
