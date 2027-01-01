"use client";

import type { ReactNode } from "react";

type SvgatorEmbedProps = {
  src: string;
  alt: string;
  className?: string;
  mode?: "object" | "image";
  fallback?: ReactNode;
};

export function SvgatorEmbed({
  src,
  alt,
  className = "",
  mode = "image",
  fallback,
}: SvgatorEmbedProps) {
  if (mode === "object") {
    return (
      <object data={src} type="image/svg+xml" aria-label={alt} className={className}>
        {fallback ?? null}
      </object>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} loading="lazy" />
  );
}
