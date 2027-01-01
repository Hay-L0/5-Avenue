"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createScope, createTimeline, onScroll, stagger, type Scope } from "animejs";
import { prefersReducedMotion } from "@/components/motion/motion-config";

export type SectionRevealVariant =
  | "curtain"
  | "iris"
  | "blinds"
  | "lens-wipe"
  | "curtain-vertical";

export type SectionRevealStageProps = {
  children: ReactNode;
  variant: SectionRevealVariant;
  /** Primary shutter color matching the visual transition seam. */
  shutterColor?: string;
  /** Accent edge hairline color (defaults to 5th Avenue yellow). */
  accentColor?: string;
  /** Viewport Y threshold where the reveal finishes (0..100%). Lower stretches the animation further. */
  finishAt?: string;
  /** Anime.js v5 scroll damping (0..1). Lower values glide more slowly with cinematic momentum. */
  sync?: number;
  className?: string;
};

const BLIND_COUNT = 6;
const IRIS_BLADES = 8;

function getDefaultFinishAt(variant: SectionRevealVariant): string {
  switch (variant) {
    case "iris":
      return "14%";
    case "blinds":
      return "18%";
    case "curtain-vertical":
      return "26%";
    default:
      return "16%";
  }
}

/**
 * Scroll-linked cinematic section-entry transition powered by Anime.js v5 `onScroll`.
 * Progressive-enhancement safe: overlays stay `pointer-events-none opacity-0` without JS
 * or when `prefers-reduced-motion: reduce` is enabled.
 */
export function SectionRevealStage({
  children,
  variant,
  shutterColor = "#101010",
  accentColor = "#FFD400",
  finishAt,
  sync = 0.16,
  className = "",
}: SectionRevealStageProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const leaveContainer = finishAt ?? getDefaultFinishAt(variant);

    let scope: Scope | null = null;

    scope = createScope({ root }).add(() => {
      const overlay = root.querySelector<HTMLElement>("[data-stage-overlay]");

      if (!overlay) return;

      const scrollTrigger = onScroll({
        target: root,
        enter: "bottom top",
        leave: `${leaveContainer} top`,
        sync,
      });

      const tl = createTimeline({
        autoplay: scrollTrigger,
        defaults: {
          ease: "inOutSine",
        },
      });

      if (variant === "curtain") {
        const leftPanel = root.querySelector("[data-curtain-left]");
        const rightPanel = root.querySelector("[data-curtain-right]");
        const seam = root.querySelector("[data-curtain-seam]");

        tl.set(overlay, { opacity: 1 }, 0);
        if (seam) {
          tl.add(
            seam,
            { scaleY: [0.25, 1, 0.2], opacity: [0.8, 1, 0], duration: 760 },
            0
          );
        }
        if (leftPanel) {
          tl.add(
            leftPanel,
            { scaleX: [1, 0], duration: 1120, ease: "inOutCubic" },
            140
          );
        }
        if (rightPanel) {
          tl.add(
            rightPanel,
            { scaleX: [1, 0], duration: 1120, ease: "inOutCubic" },
            140
          );
        }
        tl.add(overlay, { opacity: [1, 0], duration: 220 }, 1180);
      } else if (variant === "iris") {
        const ringOuter = root.querySelector("[data-iris-outer]");
        const ringInner = root.querySelector("[data-iris-inner]");
        const reticle = root.querySelector("[data-iris-reticle]");
        const blades = root.querySelectorAll("[data-iris-blade]");
        const veil = root.querySelector("[data-iris-veil]");

        tl.set(overlay, { opacity: 1 }, 0);
        if (veil) {
          tl.add(
            veil,
            { opacity: [0.95, 0], duration: 1080, ease: "inOutSine" },
            200
          );
        }
        if (ringOuter) {
          tl.add(
            ringOuter,
            {
              rotate: [-110, 40],
              scale: [0.76, 1.5],
              opacity: [1, 0],
              duration: 1240,
              ease: "inOutCubic",
            },
            60
          );
        }
        if (ringInner) {
          tl.add(
            ringInner,
            {
              rotate: [84, -56],
              scale: [0.66, 1.68],
              opacity: [1, 0],
              duration: 1180,
              ease: "inOutCubic",
            },
            120
          );
        }
        if (reticle) {
          tl.add(
            reticle,
            {
              rotate: [-45, 75],
              scale: [0.82, 1.85],
              opacity: [1, 0],
              duration: 1120,
              ease: "inOutSine",
            },
            40
          );
        }
        if (blades.length > 0) {
          tl.add(
            blades,
            {
              rotate: [0, 62],
              scale: [1, 2.45],
              opacity: [0.96, 0],
              duration: 1140,
              delay: stagger(32),
              ease: "inOutCubic",
            },
            100
          );
        }
        tl.add(overlay, { opacity: [1, 0], duration: 220 }, 1180);
      } else if (variant === "blinds") {
        const slats = root.querySelectorAll("[data-blind-slat]");
        const accentEdge = root.querySelector("[data-blind-accent]");

        tl.set(overlay, { opacity: 1 }, 0);
        if (accentEdge) {
          tl.add(
            accentEdge,
            { scaleX: [0, 1], opacity: [1, 0], duration: 1120 },
            60
          );
        }
        if (slats.length > 0) {
          tl.add(
            slats,
            {
              scaleY: [1, 0],
              duration: 920,
              delay: stagger(72),
              ease: "inOutCubic",
            },
            120
          );
        }
        tl.add(overlay, { opacity: [1, 0], duration: 220 }, 1180);
      } else if (variant === "lens-wipe") {
        const panel = root.querySelector("[data-wipe-panel]");
        const mark = root.querySelector("[data-wipe-mark]");

        tl.set(overlay, { opacity: 1 }, 0);
        if (mark) {
          tl.add(
            mark,
            {
              rotate: [-60, 120],
              scale: [0.88, 1.38],
              opacity: [1, 0],
              duration: 1140,
              ease: "inOutCubic",
            },
            60
          );
        }
        if (panel) {
          tl.add(
            panel,
            {
              translateX: ["0%", "112%"],
              duration: 1120,
              ease: "inOutCubic",
            },
            160
          );
        }
        tl.add(overlay, { opacity: [1, 0], duration: 220 }, 1180);
      } else if (variant === "curtain-vertical") {
        const sheet = root.querySelector("[data-vertical-sheet]");

        tl.set(overlay, { opacity: 1 }, 0);
        if (sheet) {
          tl.add(
            sheet,
            { scaleY: [1, 0], duration: 1100, ease: "inOutCubic" },
            140
          );
        }
        tl.add(overlay, { opacity: [1, 0], duration: 220 }, 1180);
      }
    });

    return () => {
      scope?.revert();
    };
  }, [variant, finishAt, sync]);

  return (
    <div ref={rootRef} className={`relative overflow-x-clip ${className}`}>
      {children}

      {/* Scroll-linked shutter / iris overlay (pointer-events-none, progressive-enhancement safe) */}
      <div
        data-stage-overlay
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden opacity-0"
      >
        {variant === "curtain" ? (
          <>
            <div
              data-curtain-left
              className="absolute inset-y-0 left-0 w-1/2 origin-left will-change-transform"
              style={{ backgroundColor: shutterColor }}
            />
            <div
              data-curtain-right
              className="absolute inset-y-0 right-0 w-1/2 origin-right will-change-transform"
              style={{ backgroundColor: shutterColor }}
            />
            <div
              data-curtain-seam
              className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 origin-center will-change-transform"
              style={{ backgroundColor: accentColor }}
            />
          </>
        ) : null}

        {variant === "iris" ? (
          <>
            <div
              data-iris-veil
              className="absolute inset-0"
              style={{ backgroundColor: shutterColor }}
            />
            <div className="absolute inset-x-0 top-0 flex h-[min(90vh,720px)] items-center justify-center">
              <svg
                viewBox="-240 -240 480 480"
                className="h-[145%] w-[145%] max-w-[1400px] overflow-visible"
                fill="none"
              >
                <g data-iris-blades>
                  {Array.from({ length: IRIS_BLADES }).map((_, i) => {
                    const angle = (360 / IRIS_BLADES) * i;
                    return (
                      <g
                        key={i}
                        transform={`rotate(${angle})`}
                      >
                        <path
                          data-iris-blade
                          d="M -20 -42 L 190 -240 L 290 -100 L 42 -20 Z"
                          fill="#181818"
                          stroke={accentColor}
                          strokeOpacity="0.4"
                          strokeWidth="1.2"
                          style={{ transformOrigin: "0px 0px", transformBox: "view-box" }}
                        />
                      </g>
                    );
                  })}
                </g>

                <g data-iris-outer style={{ transformOrigin: "0px 0px", transformBox: "view-box" }}>
                  <circle
                    r="168"
                    stroke={accentColor}
                    strokeWidth="2.2"
                    strokeDasharray="18 12"
                    strokeOpacity="0.85"
                  />
                  <circle
                    r="186"
                    stroke="#FFFFFF"
                    strokeWidth="1"
                    strokeDasharray="2 10"
                    strokeOpacity="0.35"
                  />
                </g>

                <g data-iris-inner style={{ transformOrigin: "0px 0px", transformBox: "view-box" }}>
                  <circle
                    r="116"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    strokeOpacity="0.65"
                  />
                  <circle
                    r="94"
                    stroke={accentColor}
                    strokeWidth="2"
                    strokeDasharray="24 18"
                  />
                </g>

                <g data-iris-reticle style={{ transformOrigin: "0px 0px", transformBox: "view-box" }}>
                  <path
                    d="M -52 -24 V -52 H -24 M 24 -52 H 52 V -24 M 52 24 V 52 H 24 M -24 52 H -52 V 24"
                    stroke={accentColor}
                    strokeWidth="3"
                    strokeLinecap="square"
                  />
                  <path
                    d="M -16 0 H 16 M 0 -16 V 16"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    strokeOpacity="0.8"
                  />
                </g>
              </svg>
            </div>
          </>
        ) : null}

        {variant === "blinds" ? (
          <>
            <div className="flex h-full w-full flex-col">
              {Array.from({ length: BLIND_COUNT }).map((_, i) => (
                <div
                  key={i}
                  data-blind-slat
                  className={`flex-1 will-change-transform ${
                    i % 2 === 0 ? "origin-top" : "origin-bottom"
                  }`}
                  style={{
                    backgroundColor: shutterColor,
                    borderBottom: `1px solid ${accentColor}33`,
                  }}
                />
              ))}
            </div>
            <div
              data-blind-accent
              className="absolute inset-x-0 top-0 h-[3px] origin-left will-change-transform"
              style={{ backgroundColor: accentColor }}
            />
          </>
        ) : null}

        {variant === "lens-wipe" ? (
          <>
            <div
              data-wipe-panel
              className="absolute -inset-x-[12%] inset-y-0 -skew-x-6 border-l-[6px] will-change-transform"
              style={{
                backgroundColor: shutterColor,
                borderLeftColor: accentColor,
              }}
            />
            <div
              data-wipe-mark
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform"
            >
              <svg viewBox="0 0 120 120" width="96" height="96" fill="none">
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  stroke={accentColor}
                  strokeWidth="2.5"
                  strokeDasharray="10 8"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="26"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  strokeOpacity="0.65"
                />
                <path
                  d="M60 4V20M60 100V116M4 60H20M100 60H116"
                  stroke={accentColor}
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </>
        ) : null}

        {variant === "curtain-vertical" ? (
          <div
            data-vertical-sheet
            className="absolute inset-0 origin-bottom border-t-[4px] will-change-transform"
            style={{
              backgroundColor: shutterColor,
              borderTopColor: accentColor,
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
