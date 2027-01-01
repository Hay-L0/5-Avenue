"use client";

import { useState } from "react";
import {
  IconArrowUpRight as ArrowUpRight,
  IconClock as Clock,
  IconShows as Monitor,
  IconPlay as Play,
  IconSmartphone as Smartphone,
  IconVideo as Video,
} from "@/components/icons";

import { parseYouTubeUrl } from "@/lib/admin/youtube";
import type { ContentStatus } from "@/lib/admin/content-types";
import { ContentStatusIndicator } from "@/components/admin/content/content-status";

type ContentPublicPreviewProps = {
  title: string;
  shortDescription: string;
  category: string;
  thumbnailUrl?: string | null;
  youtubeUrl?: string | null;
  duration?: string | null;
  publishedAt?: string | null;
  isFeatured?: boolean;
  status?: ContentStatus;
};

function formatPreviewDate(raw?: string | null): string {
  if (!raw) return "COMING SOON";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "COMING SOON";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(parsed)
    .toUpperCase();
}

/**
 * Mirrors the public website's LatestDropsSection visual structure
 * (#101010 obsidian desk, #FFD400 accent, aspect-video thumbnail frame,
 * grid placeholder, duration stamp, and metadata line) without modifying
 * the public section component.
 */
export function ContentPublicPreview({
  title,
  shortDescription,
  category,
  thumbnailUrl,
  youtubeUrl,
  duration,
  publishedAt,
  isFeatured = false,
  status = "draft",
}: ContentPublicPreviewProps) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [showPlayer, setShowPlayer] = useState(false);
  const [failedThumbUrl, setFailedThumbUrl] = useState<string | null>(null);

  const parsedVideo = youtubeUrl ? parseYouTubeUrl(youtubeUrl) : null;
  const resolvedThumb =
    (thumbnailUrl && thumbnailUrl.trim()) || parsedVideo?.thumbnailUrl || null;
  const displayThumb =
    resolvedThumb && resolvedThumb !== failedThumbUrl ? resolvedThumb : null;

  const displayTitle =
    title.trim() || "Your production title will appear here.";
  const displayDescription =
    shortDescription.trim() ||
    "Add a short description to preview how visitors see this story on the public content desk.";
  const displayCategory = category.trim() || "General entertainment";
  const displayDuration = duration?.trim() || "00:00";
  const displayDate = formatPreviewDate(publishedAt);

  const mediaFrame = (
    <div
      className={`group/thumbnail relative flex aspect-video w-full items-center justify-center overflow-hidden border border-white/10 bg-[#202020] ${
        isFeatured ? "rounded-xl" : "rounded-lg"
      }`}
    >
      {showPlayer && parsedVideo ? (
        <iframe
          src={parsedVideo.embedUrl}
          title={displayTitle}
          className="h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <>
          {displayThumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayThumb}
              alt={displayTitle}
              referrerPolicy="no-referrer"
              onError={() => setFailedThumbUrl(displayThumb)}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover/thumbnail:scale-[1.03]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-30"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />
          )}

          {displayThumb && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10"
            />
          )}

          <button
            type="button"
            disabled={!parsedVideo}
            onClick={() => {
              if (parsedVideo) setShowPlayer(true);
            }}
            aria-label={
              parsedVideo
                ? "Play YouTube video preview"
                : "Add a valid YouTube URL to enable playback"
            }
            className={`relative z-10 grid place-items-center rounded-full border border-[#FFD400]/50 bg-[#FFD400] text-[#101010] transition-transform duration-200 ${
              parsedVideo
                ? "cursor-pointer hover:scale-105"
                : "cursor-default opacity-90"
            } ${isFeatured ? "h-14 w-14" : "h-12 w-12"}`}
          >
            <Play
              fill="currentColor"
              className={isFeatured ? "ml-0.5 h-5 w-5" : "ml-0.5 h-4 w-4"}
              aria-hidden="true"
            />
          </button>

          {isFeatured && (
            <span className="absolute left-3 top-3 rounded-full bg-[#FFD400] px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.16em] text-[#101010]">
              Featured drop
            </span>
          )}

          <div className="absolute bottom-2.5 left-2.5 flex items-center gap-2">
            <span className="inline-flex items-center rounded bg-black/70 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-white/80">
              <Video className="mr-1 h-3 w-3" aria-hidden="true" />
              {parsedVideo ? "YouTube" : "Video"}
            </span>
          </div>

          <span className="absolute bottom-2.5 right-2.5 rounded bg-black/75 px-2 py-1 font-[family-name:var(--font-admin-mono)] text-[10px] font-semibold tabular-nums text-white">
            {displayDuration}
          </span>
        </>
      )}
    </div>
  );

  return (
    <div className="border border-[#101010]/12 bg-white">
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101010]/10 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#101010]">Public Preview</p>
          <p className="mt-0.5 text-[11px] text-[#52524E]">
            Mirrors Latest Drops on the public website
          </p>
        </div>

        <div
          role="group"
          aria-label="Preview viewport size"
          className="inline-flex items-center border border-[#101010]/15 bg-[#F4F4F0] p-0.5"
        >
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            aria-pressed={viewport === "desktop"}
            className={`inline-flex min-h-8 items-center gap-1.5 px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              viewport === "desktop"
                ? "bg-[#101010] text-white"
                : "text-[#52524E] hover:text-[#101010]"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Desktop</span>
          </button>

          <button
            type="button"
            onClick={() => setViewport("mobile")}
            aria-pressed={viewport === "mobile"}
            className={`inline-flex min-h-8 items-center gap-1.5 px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              viewport === "mobile"
                ? "bg-[#101010] text-white"
                : "text-[#52524E] hover:text-[#101010]"
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Mobile</span>
          </button>
        </div>
      </div>

      {/* Preview Stage (matches public LatestDropsSection #101010 surface) */}
      <div className="bg-[#101010] p-4 text-white sm:p-6">
        <div
          className={`mx-auto transition-[max-width] duration-200 ${
            viewport === "mobile" ? "max-w-[340px]" : "w-full"
          }`}
        >
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
            <span className="font-[family-name:var(--font-admin-mono)] text-[10px] uppercase tracking-[0.16em] text-white/45">
              {viewport === "mobile" ? "Mobile layout · 340px" : "Public content desk"}
            </span>
            <ContentStatusIndicator status={status} tone="dark" />
          </div>

          {isFeatured && viewport === "desktop" ? (
            <div className="grid gap-5 lg:grid-cols-1">
              {mediaFrame}
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] text-white/45">
                  <span className="text-[#FFD400]">{displayCategory}</span>
                  <span aria-hidden="true">·</span>
                  <span>{displayDate}</span>
                </div>

                <h4 className="text-2xl font-black leading-[1.06] tracking-[-0.04em] text-white">
                  {displayTitle}
                </h4>

                <p className="mt-3 text-sm leading-6 text-white/60">
                  {displayDescription}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/15 pt-4 text-[10px] font-semibold uppercase tracking-wider text-white/45">
                  <span>{displayCategory}</span>
                  <span aria-hidden="true">/</span>
                  <span className="tabular-nums">{displayDate}</span>
                  <span aria-hidden="true">/</span>
                  <span className="tabular-nums">{displayDuration}</span>
                </div>
              </div>
            </div>
          ) : (
            <article>
              {mediaFrame}

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="truncate text-[10px] font-bold uppercase tracking-[0.15em] text-[#FFD400]">
                  {displayCategory}
                </span>

                <span className="inline-flex shrink-0 items-center gap-1 font-[family-name:var(--font-admin-mono)] text-[10px] uppercase tracking-wider text-white/45 tabular-nums">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {displayDate}
                </span>
              </div>

              <h4 className="mt-2.5 text-base font-bold leading-snug tracking-tight text-white">
                {displayTitle}
              </h4>

              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/55">
                {displayDescription}
              </p>

              <div className="mt-4 h-px w-full bg-white/15" />
            </article>
          )}

          {parsedVideo && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
              {showPlayer ? (
                <button
                  type="button"
                  onClick={() => setShowPlayer(false)}
                  className="text-white/70 underline underline-offset-4 hover:text-[#FFD400]"
                >
                  Show thumbnail
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPlayer(true)}
                  className="text-white/70 underline underline-offset-4 hover:text-[#FFD400]"
                >
                  Load video player
                </button>
              )}

              <a
                href={parsedVideo.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#FFD400] hover:underline hover:underline-offset-4"
              >
                <span>Open on YouTube</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
