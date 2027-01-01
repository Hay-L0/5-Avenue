"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { animate, createScope, stagger, svg } from "animejs";

import { AVENUE_SPRING, prefersReducedMotion } from "@/components/motion/motion-config";

export function HeroSignalViewfinder({ className = "" }: { className?: string }) {
  const [hovered, setHovered] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const shouldReduceMotion = useReducedMotion();

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: px * 10, y: py * 10 });
  };

  return (
    <button
      type="button"
      onClick={() => setEngaged((v) => !v)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setTilt({ x: 0, y: 0 });
      }}
      onPointerMove={handlePointerMove}
      aria-pressed={engaged}
      aria-label="Toggle interactive 5th Avenue broadcast viewfinder"
      className={`group relative mx-auto flex h-28 w-28 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD400] ${className}`}
    >
      <motion.svg
        viewBox="0 0 120 120"
        fill="none"
        className="h-full w-full overflow-visible"
        animate={
          shouldReduceMotion
            ? undefined
            : {
                x: tilt.x,
                y: tilt.y,
                scale: engaged ? 1.08 : hovered ? 1.04 : 1,
                rotate: engaged ? 45 : hovered ? 12 : 0,
              }
        }
        transition={AVENUE_SPRING}
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="54" stroke={engaged ? "#FFD400" : "rgba(255,255,255,0.22)"} strokeWidth="1.5" strokeDasharray="6 6" />
        <circle cx="60" cy="60" r="40" stroke={hovered || engaged ? "#FFD400" : "rgba(255,255,255,0.4)"} strokeWidth="1.5" />
        <path d="M22 40V22H40M80 22H98V40M98 80V98H80M40 98H22V80" stroke="#FFD400" strokeWidth="2.5" strokeLinecap="square" />
        {[
          { x: 43, h: engaged ? 30 : 14 },
          { x: 52, h: engaged ? 42 : hovered ? 28 : 22 },
          { x: 61, h: engaged ? 26 : 34 },
          { x: 70, h: engaged ? 38 : hovered ? 20 : 16 },
        ].map((bar, idx) => (
          <motion.rect
            key={idx}
            x={bar.x}
            y={60 - bar.h / 2}
            width="5"
            height={bar.h}
            rx="1"
            fill={engaged ? "#FFFFFF" : "#FFD400"}
            animate={shouldReduceMotion ? undefined : { height: bar.h, y: 60 - bar.h / 2 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </motion.svg>
    </button>
  );
}

export function CampusStoryCompass({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || prefersReducedMotion()) return;

    let started = false;
    let scopeRef: ReturnType<typeof createScope> | null = null;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || started) return;
        started = true;
        io.disconnect();

        scopeRef = createScope({ root: el }).add(() => {
          animate(svg.createDrawable(".compass-draw"), {
            draw: ["0 0", "0 1"],
            ease: "inOutQuart",
            duration: 1200,
            delay: stagger(140),
          });
          animate(".compass-core", {
            scale: [0.6, 1],
            opacity: [0, 1],
            duration: 700,
            delay: 480,
            ease: "outBack(1.6)",
          });
        });
      },
      { threshold: 0.35 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      scopeRef?.revert();
    };
  }, []);

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <svg viewBox="0 0 180 180" fill="none" className="h-full w-full">
        <circle cx="90" cy="90" r="76" stroke="#101010" strokeOpacity="0.16" strokeWidth="1.5" className="compass-draw" />
        <circle cx="90" cy="90" r="54" stroke="#101010" strokeWidth="1.5" strokeDasharray="5 5" className="compass-draw" />
        <path d="M90 12V168M12 90H168" stroke="#101010" strokeOpacity="0.22" strokeWidth="1.25" className="compass-draw" />
        <path d="M42 138L90 90L138 42" stroke="#FFD400" strokeWidth="3.5" strokeLinecap="square" className="compass-draw" />
        <rect x="78" y="78" width="24" height="24" fill="#101010" transform="rotate(45 90 90)" className="compass-core" style={{ transformOrigin: "90px 90px" }} />
        <circle cx="90" cy="90" r="4.5" fill="#FFD400" className="compass-core" />
        <circle cx="138" cy="42" r="6" fill="#FFD400" className="compass-core" />
      </svg>
    </div>
  );
}

export function BroadcastSignalWave({ className = "" }: { className?: string }) {
  const [active, setActive] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const heights = [10, 22, 14, 30, 18, 26, 12, 20, 8];

  return (
    <button
      type="button"
      onClick={() => setActive((prev) => !prev)}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      aria-label="Toggle animated broadcast waveform"
      aria-pressed={active}
      className={`inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 transition-colors hover:border-[#FFD400]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] ${className}`}
    >
      <svg viewBox="0 0 84 36" width="56" height="24" fill="none" aria-hidden="true">
        {heights.map((baseH, i) => (
          <motion.rect
            key={i}
            x={i * 9 + 2}
            width="4.5"
            rx="1.5"
            fill={i % 3 === 1 ? "#FFD400" : "#FFFFFF"}
            fillOpacity={i % 3 === 1 ? 1 : 0.72}
            initial={{ height: baseH, y: 18 - baseH / 2 }}
            animate={
              shouldReduceMotion || !active
                ? { height: baseH, y: 18 - baseH / 2 }
                : {
                    height: [baseH, Math.min(34, baseH + 12), Math.max(6, baseH - 6), baseH],
                    y: [18 - baseH / 2, 18 - Math.min(34, baseH + 12) / 2, 18 - Math.max(6, baseH - 6) / 2, 18 - baseH / 2],
                  }
            }
            transition={{
              duration: 0.72 + (i % 3) * 0.12,
              repeat: active && !shouldReduceMotion ? Infinity : 0,
              ease: "easeInOut",
              delay: i * 0.04,
            }}
          />
        ))}
      </svg>
    </button>
  );
}

export function CultureOrbitStamp({ className = "" }: { className?: string }) {
  const [spinBoost, setSpinBoost] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      onClick={() => setSpinBoost((s) => !s)}
      aria-label="Spin culture emblem"
      className={`group inline-flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#101010] sm:h-20 sm:w-20 ${className}`}
    >
      <motion.svg
        viewBox="0 0 100 100"
        fill="none"
        className="h-full w-full"
        animate={shouldReduceMotion ? undefined : { rotate: spinBoost ? 360 : 0 }}
        whileHover={shouldReduceMotion ? undefined : { scale: 1.08, rotate: 45 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="46" stroke="#101010" strokeWidth="1.5" strokeDasharray="4 4" />
        <rect x="26" y="26" width="48" height="48" stroke="#101010" strokeWidth="1.5" />
        <rect x="34" y="34" width="32" height="32" fill="#FFD400" transform="rotate(45 50 50)" style={{ transformOrigin: "50px 50px" }} />
        <circle cx="50" cy="50" r="7" fill="#101010" />
      </motion.svg>
    </button>
  );
}

export function AvenueSignOffMark({ className = "" }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || prefersReducedMotion()) return;

    let done = false;
    let scopeRef: ReturnType<typeof createScope> | null = null;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || done) return;
        done = true;
        io.disconnect();

        scopeRef = createScope({ root: el }).add(() => {
          animate(svg.createDrawable(".signoff-stroke"), {
            draw: ["0 0", "0 1"],
            ease: "outExpo",
            duration: 1100,
            delay: stagger(160),
          });
        });
      },
      { threshold: 0.3 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      scopeRef?.revert();
    };
  }, []);

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <svg viewBox="0 0 120 40" width="120" height="40" fill="none">
        <path d="M4 34H30V20H6V6H30" stroke="#FFD400" strokeWidth="3" strokeLinecap="square" className="signoff-stroke" />
        <path d="M46 34L62 6L78 34M51 24H73" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="square" className="signoff-stroke" />
        <path d="M92 20H116M104 8V32" stroke="#FFD400" strokeWidth="2.5" strokeLinecap="square" className="signoff-stroke" />
      </svg>
    </div>
  );
}

export function NotFoundSignalMark({ className = "" }: { className?: string }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg viewBox="0 0 140 96" width="140" height="96" fill="none" aria-hidden="true" className={className}>
      <rect x="6" y="10" width="128" height="76" rx="6" stroke="#101010" strokeWidth="2.5" />
      <rect x="16" y="20" width="108" height="56" fill="#F4F4F0" stroke="#101010" strokeWidth="1.5" />
      <motion.path
        d="M28 48H46L54 32L66 64L76 40L84 48H112"
        stroke="#FFD400"
        strokeWidth="3.5"
        strokeLinecap="square"
        initial={shouldReduceMotion ? false : { pathLength: 0 }}
        animate={shouldReduceMotion ? undefined : { pathLength: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      />
      <rect x="44" y="88" width="52" height="5" fill="#101010" />
    </svg>
  );
}

export function AdminEmptyIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 56" width="88" height="56" fill="none" aria-hidden="true" className={className}>
      <rect x="4" y="8" width="80" height="40" rx="2" stroke="#101010" strokeOpacity="0.2" strokeWidth="1.5" />
      <rect x="12" y="18" width="22" height="4" fill="#FFD400" />
      <rect x="12" y="26" width="44" height="3" fill="#101010" fillOpacity="0.18" />
      <rect x="12" y="33" width="32" height="3" fill="#101010" fillOpacity="0.12" />
      <circle cx="68" cy="28" r="8" stroke="#101010" strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="68" cy="28" r="2.5" fill="#101010" />
    </svg>
  );
}
