"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

import { AVENUE_EASE, AVENUE_VIEWPORT } from "@/components/motion/motion-config";

type MaskRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "left" | "right";
};

export function MaskReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
}: MaskRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  const hiddenClip =
    direction === "left"
      ? "inset(0 100% 0 0)"
      : direction === "right"
      ? "inset(0 0 0 100%)"
      : "inset(0 0 100% 0)";

  return (
    <motion.div
      className={className}
      initial={
        shouldReduceMotion
          ? false
          : {
              opacity: 0,
              clipPath: hiddenClip,
              y: direction === "up" ? 16 : 0,
            }
      }
      whileInView={{
        opacity: 1,
        clipPath: "inset(0 0 0% 0)",
        y: 0,
      }}
      viewport={AVENUE_VIEWPORT}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.68,
        delay: shouldReduceMotion ? 0 : delay,
        ease: AVENUE_EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

type HairlineDrawProps = {
  className?: string;
  colorClass?: string;
  delay?: number;
};

export function HairlineDraw({
  className = "",
  colorClass = "bg-[#101010]/15",
  delay = 0,
}: HairlineDrawProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      className={`h-px w-full origin-left ${colorClass} ${className}`}
      initial={shouldReduceMotion ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={AVENUE_VIEWPORT}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.72,
        delay: shouldReduceMotion ? 0 : delay,
        ease: AVENUE_EASE,
      }}
    />
  );
}
