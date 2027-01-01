export const AVENUE_EASE = [0.16, 1, 0.3, 1] as const;
export const AVENUE_EASE_SNAPPY = [0.22, 1, 0.36, 1] as const;

export const AVENUE_SPRING = {
  type: "spring" as const,
  stiffness: 320,
  damping: 30,
  mass: 0.9,
};

export const AVENUE_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
