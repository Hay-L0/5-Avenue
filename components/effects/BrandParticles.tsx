"use client";

import { useEffect, useRef } from "react";

export type ParticleCorner =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type BrandParticlesProps = {
  /** Surface palette: light uses yellow/black/grey/white on white; dark adapts ink to white; yellow adapts for #FFD400 bands. */
  surface?: "light" | "dark" | "yellow";
  /** Particle cluster density. Automatically scaled down further on tablet and mobile. */
  density?: "low" | "medium" | "high";
  /** Which corners hold organic particle clusters. */
  corners?: ParticleCorner[];
  /** Animation speed & drift intensity multiplier (0 = static). */
  intensity?: number;
  /** Deterministic seed so different sections get unique organic arrangements. */
  seed?: number;
  /** Optional wrapper classes. */
  className?: string;
};

type ParticleState = {
  /** Normalized home anchor (0..1). */
  originX: number;
  originY: number;
  /** Pixel offset from anchor. */
  offsetX: number;
  offsetY: number;
  /** Spring displacement caused by cursor/touch interaction. */
  pushX: number;
  pushY: number;
  /** Spring velocity for smooth inertia & return. */
  vx: number;
  vy: number;
  radius: number;
  color: string;
  baseAlpha: number;
  driftX: number;
  driftY: number;
  phase: number;
  speed: number;
  twinkleAmp: number;
  twinkleSpeed: number;
  drawOrder: number;
  /** Tangential swirl direction when pushed by pointer. */
  swirlSign: number;
};

/** Deterministic PRNG (Mulberry32) so clusters stay organic and reproducible. */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Approximate Gaussian distribution centered at 0 for natural cloud density. */
function randNormal(rng: () => number): number {
  const u1 = Math.max(0.0001, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function getCornerAnchor(corner: ParticleCorner): {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
} {
  switch (corner) {
    case "top-left":
      return { x: 0.0, y: 0.14, dirX: 1, dirY: 1 };
    case "top-right":
      return { x: 1.0, y: 0.14, dirX: -1, dirY: 1 };
    case "bottom-left":
      return { x: 0.0, y: 0.86, dirX: 1, dirY: -1 };
    case "bottom-right":
      return { x: 1.0, y: 0.86, dirX: -1, dirY: -1 };
  }
}

function pickColor(surface: "light" | "dark" | "yellow", rng: () => number): {
  color: string;
  alpha: number;
  orderBoost: number;
} {
  const roll = rng();
  if (surface === "dark") {
    if (roll < 0.36) return { color: "#FFD400", alpha: 0.94, orderBoost: 1 };
    if (roll < 0.68) return { color: "#FFFFFF", alpha: 0.78, orderBoost: 0 };
    if (roll < 0.9) return { color: "#686862", alpha: 0.58, orderBoost: -1 };
    return { color: "#101010", alpha: 0.92, orderBoost: 2 };
  }

  if (surface === "yellow") {
    if (roll < 0.42) return { color: "#101010", alpha: 0.85, orderBoost: 1 };
    if (roll < 0.74) return { color: "#FFFFFF", alpha: 0.88, orderBoost: 1 };
    if (roll < 0.9) return { color: "#E0BC00", alpha: 0.9, orderBoost: -1 };
    return { color: "#B89A00", alpha: 0.68, orderBoost: -1 };
  }

  // Light editorial palette matching the 5th Avenue reference video:
  // Bold matte yellow & black, subtle light grey, and crisp white overlap dots.
  if (roll < 0.36) return { color: "#FFD400", alpha: 1.0, orderBoost: 1 };
  if (roll < 0.68) return { color: "#101010", alpha: 0.95, orderBoost: 1 };
  if (roll < 0.86) return { color: "#CFCFCA", alpha: 0.84, orderBoost: -1 };
  if (roll < 0.94) return { color: "#E6E6E0", alpha: 0.9, orderBoost: -1 };
  return { color: "#FFFFFF", alpha: 1.0, orderBoost: 2 };
}

function pickRadius(rng: () => number): number {
  const r = rng();
  if (r < 0.38) return 2.1 + rng() * 2.1; // very small speckles
  if (r < 0.72) return 4.6 + rng() * 3.1; // small circles
  if (r < 0.91) return 8.4 + rng() * 5.0; // medium circles
  return 14.5 + rng() * 8.5; // occasional bold anchor circles
}

function generateParticles(
  surface: "light" | "dark" | "yellow",
  density: "low" | "medium" | "high",
  corners: ParticleCorner[],
  seed: number,
  sizeScale: number
): ParticleState[] {
  const rng = createRng(seed);
  // Subtle bump above initial editorial counts without crowding copy or cards.
  const perCornerBase =
    density === "high" ? 30 : density === "medium" ? 21 : 14;
  const countPerCorner = Math.max(7, Math.round(perCornerBase * sizeScale));
  const spreadX = (density === "high" ? 76 : density === "medium" ? 62 : 50) * sizeScale;
  const spreadY = (density === "high" ? 86 : density === "medium" ? 72 : 58) * sizeScale;

  const list: ParticleState[] = [];

  for (const corner of corners) {
    const anchor = getCornerAnchor(corner);

    for (let i = 0; i < countPerCorner; i += 1) {
      const gx = randNormal(rng);
      const gy = randNormal(rng);
      const offsetX =
        anchor.dirX *
        (Math.abs(gx) * spreadX * 0.72 + rng() * 14 * sizeScale - 8 * sizeScale);
      const offsetY = gy * spreadY * 0.82;

      const radius = pickRadius(rng) * (0.68 + 0.22 * sizeScale);
      const { color, alpha, orderBoost } = pickColor(surface, rng);

      list.push({
        originX: anchor.x,
        originY: anchor.y,
        offsetX,
        offsetY,
        pushX: 0,
        pushY: 0,
        vx: 0,
        vy: 0,
        radius,
        color,
        baseAlpha: alpha * 0.9,
        driftX: (9 + rng() * 11) * (radius < 4.5 ? 1.15 : 0.78),
        driftY: (9 + rng() * 12) * (radius < 4.5 ? 1.18 : 0.82),
        phase: rng() * Math.PI * 2,
        speed: 0.42 + rng() * 0.55,
        twinkleAmp: radius < 5 ? 0.22 : 0.1,
        twinkleSpeed: 0.7 + rng() * 0.95,
        drawOrder: orderBoost + (radius > 12 ? 0.2 : 0.5),
        swirlSign: rng() < 0.5 ? 1 : -1,
      });
    }

    // Subtle margin specks just inside the outer edge for organic taper.
    const strayCount = density === "high" ? 4 : density === "medium" ? 3 : 2;
    for (let s = 0; s < strayCount; s += 1) {
      const { color, alpha } = pickColor(surface, rng);
      const r = (2.1 + rng() * 3.8) * (0.72 + 0.2 * sizeScale);
      list.push({
        originX: anchor.x,
        originY: anchor.y,
        offsetX: anchor.dirX * ((78 + rng() * 68) * sizeScale),
        offsetY: (rng() - 0.5) * 150 * sizeScale,
        pushX: 0,
        pushY: 0,
        vx: 0,
        vy: 0,
        radius: r,
        color,
        baseAlpha: Math.max(0.45, alpha * 0.75),
        driftX: 11 + rng() * 12,
        driftY: 11 + rng() * 12,
        phase: rng() * Math.PI * 2,
        speed: 0.45 + rng() * 0.55,
        twinkleAmp: 0.2,
        twinkleSpeed: 0.7 + rng() * 0.9,
        drawOrder: 1.5,
        swirlSign: rng() < 0.5 ? 1 : -1,
      });
    }
  }

  return list.sort((a, b) => a.drawOrder - b.drawOrder);
}

/**
 * Custom 5th Avenue editorial particle background.
 * Features lively floating organic corner clusters + ambient edge dots
 * with responsive cursor (desktop) and touch/finger (mobile) physics.
 * Zero WebGL overhead, zero glow, zero connecting lines, pointer-events-none.
 */
export function BrandParticles({
  surface = "light",
  density = "medium",
  corners = ["top-left", "top-right", "bottom-left", "bottom-right"],
  intensity = 1,
  seed = 501,
  className = "",
}: BrandParticlesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cornersKey = corners.join(",");

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = mediaQuery.matches;
    let rafId: number | null = null;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let lastTimeMs = performance.now();
    let particles: ParticleState[] = [];

    // Pointer tracked globally in viewport coordinates so foreground links stay 100% clickable.
    const pointer = {
      clientX: 0,
      clientY: 0,
      active: false,
      lastMoveMs: 0,
      isTouch: false,
      speedBoost: 1,
    };

    const activeCorners = cornersKey
      .split(",")
      .filter(Boolean) as ParticleCorner[];

    const drawFrame = (nowMs: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTimeMs) / 1000));
      lastTimeMs = nowMs;
      const timeSec = nowMs * 0.001;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const motionScale = reducedMotion || intensity <= 0 ? 0 : intensity;
      const rect = pointer.active ? container.getBoundingClientRect() : null;
      const localPx = rect ? pointer.clientX - rect.left : -9999;
      const localPy = rect ? pointer.clientY - rect.top : -9999;
      const interactRadius = pointer.isTouch ? 110 : 140;
      const interactRadiusSq = interactRadius * interactRadius;
      const pointerFresh =
        pointer.active && nowMs - pointer.lastMoveMs < (pointer.isTouch ? 900 : 1600);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        // Continuous organic Lissajous floating drift so particles are visibly alive.
        const dx =
          motionScale > 0
            ? Math.sin(timeSec * p.speed + p.phase) * p.driftX * motionScale +
              Math.sin(timeSec * p.speed * 0.43 + p.phase * 2.1) *
                (p.driftX * 0.35) *
                motionScale
            : 0;
        const dy =
          motionScale > 0
            ? Math.cos(timeSec * p.speed * 0.88 + p.phase * 1.25) *
                p.driftY *
                motionScale +
              Math.cos(timeSec * p.speed * 0.39 + p.phase * 1.7) *
                (p.driftY * 0.35) *
                motionScale
            : 0;

        const homeX = p.originX * width + p.offsetX + dx;
        const homeY = p.originY * height + p.offsetY + dy;

        let radiusBoost = 1;

        // Cursor / finger repulsion + gentle orbital swirl.
        if (motionScale > 0) {
          if (pointerFresh && rect) {
            const curX = homeX + p.pushX;
            const curY = homeY + p.pushY;
            const toX = curX - localPx;
            const toY = curY - localPy;
            const distSq = toX * toX + toY * toY;

            if (distSq < interactRadiusSq && distSq > 0.001) {
              const dist = Math.sqrt(distSq);
              const falloff = 1 - dist / interactRadius;
              const eased = falloff * falloff;
              const nx = toX / dist;
              const ny = toY / dist;
              // Repel radially + swirl tangentially so clusters dance smoothly around the pointer.
              const force = eased * 780 * Math.min(2.2, pointer.speedBoost) * dt;
              p.vx += nx * force + -ny * p.swirlSign * force * 0.45;
              p.vy += ny * force + nx * p.swirlSign * force * 0.45;
              radiusBoost = 1 + eased * 0.35;
            }
          }

          // Smooth spring return back to floating home position + viscous damping.
          const springK = 3.2;
          const damping = Math.exp(-3.6 * dt);
          p.vx += -p.pushX * springK * dt;
          p.vy += -p.pushY * springK * dt;
          p.vx *= damping;
          p.vy *= damping;
          p.pushX += p.vx * dt;
          p.pushY += p.vy * dt;

          // Clamp extreme displacement so particles stay anchored to their section.
          const pushMagSq = p.pushX * p.pushX + p.pushY * p.pushY;
          const maxPush = 92;
          if (pushMagSq > maxPush * maxPush) {
            const s = maxPush / Math.sqrt(pushMagSq);
            p.pushX *= s;
            p.pushY *= s;
          }
        }

        const x = homeX + p.pushX;
        const y = homeY + p.pushY;

        const twinkle =
          motionScale > 0
            ? 1 -
              p.twinkleAmp *
                0.5 *
                (1 + Math.sin(timeSec * p.twinkleSpeed + p.phase * 2.1))
            : 1;

        ctx.globalAlpha = Math.max(0.28, Math.min(1, p.baseAlpha * twinkle));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, y, p.radius * radiusBoost, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const rebuildSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      const sizeScale = width < 640 ? 0.52 : width < 1024 ? 0.72 : 1.0;
      particles = generateParticles(
        surface,
        density,
        activeCorners,
        seed,
        sizeScale
      );
      lastTimeMs = performance.now();
      drawFrame(lastTimeMs);
    };

    const startLoop = () => {
      if (rafId !== null || reducedMotion || intensity <= 0 || !isVisible) return;
      lastTimeMs = performance.now();
      const tick = (now: number) => {
        if (!isVisible || reducedMotion) {
          rafId = null;
          return;
        }
        drawFrame(now);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const updatePointer = (x: number, y: number, isTouch: boolean) => {
      const now = performance.now();
      if (pointer.active && now > pointer.lastMoveMs) {
        const dt = Math.max(8, now - pointer.lastMoveMs);
        const speed = Math.hypot(x - pointer.clientX, y - pointer.clientY) / dt;
        pointer.speedBoost = Math.min(2.2, 1 + speed * 0.9);
      } else {
        pointer.speedBoost = 1.25;
      }
      pointer.clientX = x;
      pointer.clientY = y;
      pointer.isTouch = isTouch;
      pointer.active = true;
      pointer.lastMoveMs = now;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY, e.pointerType === "touch");
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY, e.pointerType === "touch");
      pointer.speedBoost = 1.9;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      updatePointer(touch.clientX, touch.clientY, true);
      pointer.speedBoost = 1.85;
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      updatePointer(touch.clientX, touch.clientY, true);
    };

    const onTouchEnd = () => {
      // Let particles linger briefly then spring gracefully back.
      pointer.lastMoveMs = performance.now() - 400;
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopLoop();
        drawFrame(performance.now());
      } else {
        startLoop();
      }
    };

    rebuildSize();
    startLoop();

    const resizeObserver = new ResizeObserver(() => {
      rebuildSize();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: "160px" }
    );
    intersectionObserver.observe(container);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    mediaQuery.addEventListener("change", onMotionChange);

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      mediaQuery.removeEventListener("change", onMotionChange);
    };
  }, [surface, density, cornersKey, intensity, seed]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
