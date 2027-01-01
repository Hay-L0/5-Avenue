"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

type RiveObjectProps = {
  src: string;
  stateMachines?: string;
  className?: string;
  label: string;
  fallback: ReactNode;
  /** Set to true only once the .riv asset exists at `src` to avoid 404 HEAD requests. */
  available?: boolean;
};

type RiveModule = typeof import("@rive-app/react-canvas");

function RiveCanvasInner({
  RiveMod,
  src,
  stateMachines,
  label,
}: {
  RiveMod: RiveModule;
  src: string;
  stateMachines?: string;
  label: string;
}) {
  const { RiveComponent } = RiveMod.useRive({
    src,
    stateMachines,
    autoplay: true,
    layout: new RiveMod.Layout({
      fit: RiveMod.Fit.Contain,
      alignment: RiveMod.Alignment.Center,
    }),
  });

  return <RiveComponent className="h-full w-full" aria-label={label} role="img" />;
}

export function RiveObject({
  src,
  stateMachines,
  className = "",
  label,
  fallback,
  available = false,
}: RiveObjectProps) {
  const shouldReduceMotion = useReducedMotion();
  const hostRef = useRef<HTMLDivElement>(null);
  const [riveMod, setRiveMod] = useState<RiveModule | null>(null);
  const [assetReady, setAssetReady] = useState(false);

  useEffect(() => {
    if (!available || shouldReduceMotion || !hostRef.current) return;
    let cancelled = false;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();

        void (async () => {
          try {
            const head = await fetch(src, { method: "HEAD" });
            if (!head.ok || cancelled) return;
            const mod = await import("@rive-app/react-canvas");
            if (cancelled) return;
            setRiveMod(mod);
            setAssetReady(true);
          } catch {
            // Silently retain interactive fallback if asset is absent or offline.
          }
        })();
      },
      { rootMargin: "200px" }
    );

    io.observe(hostRef.current);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [src, shouldReduceMotion, available]);

  return (
    <div ref={hostRef} className={className}>
      {assetReady && riveMod ? (
        <RiveCanvasInner
          RiveMod={riveMod}
          src={src}
          stateMachines={stateMachines}
          label={label}
        />
      ) : (
        fallback
      )}
    </div>
  );
}
