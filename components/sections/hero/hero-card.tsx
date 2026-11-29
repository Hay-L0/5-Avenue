
"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type HeroCardProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  ariaLabel?: string;
};

export function HeroCard({
  children,
  className = "",
  delay = 0,
  ariaLabel,
}: HeroCardProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      aria-label={ariaLabel}
      className={`h-full min-w-0 overflow-hidden ${className}`}
      initial={
        shouldReduceMotion
          ? false
          : { opacity: 0, y: 24 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.65,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={
        shouldReduceMotion
          ? undefined
          : {
              y: -4,
              transition: { duration: 0.25 },
            }
      }
    >
      {children}
    </motion.article>
  );
}
