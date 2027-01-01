"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type HeroCardProps = {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
};

export function HeroCard({
  children,
  className = "",
  ariaLabel,
}: HeroCardProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      aria-label={ariaLabel}
      className={`h-full min-w-0 overflow-hidden ${className}`}
      whileHover={
        shouldReduceMotion
          ? undefined
          : {
              y: -4,
              transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] },
            }
      }
    >
      {children}
    </motion.article>
  );
}
