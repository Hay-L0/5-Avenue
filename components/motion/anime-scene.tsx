"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createScope, type Scope } from "animejs";

import { prefersReducedMotion } from "@/components/motion/motion-config";

type AnimeSceneProps = {
  children: ReactNode;
  className?: string;
  onSetup: (scope: Scope, root: HTMLElement) => void;
  trigger?: "mount" | "view";
  threshold?: number;
};

/**
 * Lifecycle-safe Anime.js v5 wrapper.
 * Automatically creates a scoped root, skips motion under `prefers-reduced-motion`,
 * and calls `scope.revert()` on unmount.
 */
export function AnimeScene({
  children,
  className = "",
  onSetup,
  trigger = "mount",
  threshold = 0.2,
}: AnimeSceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const setupRef = useRef(onSetup);
  useEffect(() => {
    setupRef.current = onSetup;
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    let scope: Scope | null = null;
    let started = false;

    const run = () => {
      if (started) return;
      started = true;
      scope = createScope({ root }).add((s) => {
        if (s) setupRef.current(s, root);
      });
    };

    if (trigger === "mount") {
      run();
      return () => {
        scope?.revert();
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          observer.disconnect();
          run();
        }
      },
      { threshold }
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      scope?.revert();
    };
  }, [trigger, threshold]);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
