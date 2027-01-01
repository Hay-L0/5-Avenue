"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createScope, createTimeline, stagger } from "animejs";

import { prefersReducedMotion } from "@/components/motion/motion-config";

export function HeroOpeningChoreography({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const scope = createScope({ root }).add(() => {
      const tl = createTimeline({
        defaults: {
          ease: "outExpo",
          duration: 780,
        },
      });

      tl.add(".hero-display-line", {
        translateY: [28, 0],
        opacity: [0, 1],
        delay: stagger(90),
      }).add(
        ".hero-bento-stage > *",
        {
          translateY: [22, 0],
          scale: [0.97, 1],
          opacity: [0, 1],
          delay: stagger(75),
          duration: 680,
        },
        "-=480"
      );
    });

    return () => {
      scope.revert();
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
