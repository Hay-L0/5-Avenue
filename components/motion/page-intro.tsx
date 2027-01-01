"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

import { AVENUE_EASE, AVENUE_EASE_SNAPPY } from "@/components/motion/motion-config";

export type PageIntroVariant =
  | "editorial"
  | "media"
  | "community"
  | "minimal"
  | "admin";

type PageIntroProps = {
  children: ReactNode;
  variant?: PageIntroVariant;
  className?: string;
  delay?: number;
};

const variantPresets: Record<
  PageIntroVariant,
  {
    initial: { opacity: number; y?: number; x?: number; scale?: number; clipPath?: string };
    animate: { opacity: number; y?: number; x?: number; scale?: number; clipPath?: string };
    duration: number;
    ease: readonly [number, number, number, number];
  }
> = {
  editorial: {
    initial: { opacity: 0, clipPath: "inset(0 0 100% 0)", y: 18 },
    animate: { opacity: 1, clipPath: "inset(0 0 0% 0)", y: 0 },
    duration: 0.62,
    ease: AVENUE_EASE,
  },
  media: {
    initial: { opacity: 0, scale: 0.96, y: 14 },
    animate: { opacity: 1, scale: 1, y: 0 },
    duration: 0.52,
    ease: AVENUE_EASE_SNAPPY,
  },
  community: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    duration: 0.5,
    ease: AVENUE_EASE,
  },
  minimal: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    duration: 0.4,
    ease: AVENUE_EASE_SNAPPY,
  },
  admin: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    duration: 0.28,
    ease: AVENUE_EASE,
  },
};

export function PageIntro({
  children,
  variant = "editorial",
  className = "",
  delay = 0,
}: PageIntroProps) {
  const shouldReduceMotion = useReducedMotion();
  const preset = variantPresets[variant];

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? false : preset.initial}
      animate={preset.animate}
      transition={{
        duration: shouldReduceMotion ? 0 : preset.duration,
        delay: shouldReduceMotion ? 0 : delay,
        ease: preset.ease,
      }}
    >
      {children}
    </motion.div>
  );
}
