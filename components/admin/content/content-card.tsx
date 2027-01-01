"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconArrowUpRight as ArrowUpRight,
  IconPlay as Play,
  IconTrash as Trash2,
  IconVideo as Video,
} from "@/components/icons";

import type {
  ContentPermissionFlags,
  ContentRecord,
} from "@/lib/admin/content-types";
import { parseYouTubeUrl } from "@/lib/admin/youtube";
import { ContentStatusIndicator } from "@/components/admin/content/content-status";

type ContentCardProps = {
  item: ContentRecord;
  permissions: ContentPermissionFlags;
  editHref: string;
  onRequestDelete?: (item: ContentRecord) => void;
};

function formatShortDate(iso: string | null): string {
  if (!iso) return "Not scheduled";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function ContentCard({
  item,
  permissions,
  editHref,
  onRequestDelete,
}: ContentCardProps) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const parsedVideo = item.youtubeUrl ? parseYouTubeUrl(item.youtubeUrl) : null;
  const resolvedThumb =
    item.thumbnailUrl || parsedVideo?.thumbnailUrl || null;

  return (
    <article className="group flex h-full flex-col justify-between bg-white transition-colors duration-150 hover:bg-[#FAF9F3]">
      <div>
        {/* Cover / YouTube Thumbnail */}
        <div className="relative aspect-video w-full overflow-hidden border-b border-[#101010]/10 bg-[#1B1B19]">
          {resolvedThumb && !thumbFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolvedThumb}
              alt={item.title}
              referrerPolicy="no-referrer"
              onError={() => setThumbFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-white/40">
              <Video className="h-6 w-6" aria-hidden="true" />
              <span className="font-[family-name:var(--font-admin-mono)] text-[10px]">
                No thumbnail
              </span>
            </div>
          )}

          {parsedVideo && (
            <span
              aria-hidden="true"
              className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 bg-[#101010]/85 px-2 py-1 font-[family-name:var(--font-admin-mono)] text-[10px] font-medium text-[#FFD400]"
            >
              <Play className="h-2.5 w-2.5 fill-current" />
              YouTube
            </span>
          )}

          {item.duration && (
            <span className="absolute bottom-2.5 right-2.5 bg-[#101010]/85 px-2 py-1 font-[family-name:var(--font-admin-mono)] text-[10px] font-medium text-white tabular-nums">
              {item.duration}
            </span>
          )}
        </div>

        {/* Metadata & Title */}
        <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="truncate text-[11px] font-semibold text-[#52524E]">
              {item.category}
              {item.isFeatured && (
                <>
                  <span aria-hidden="true" className="mx-1.5 text-[#101010]/25">
                    ·
                  </span>
                  <span className="text-[#101010]">Featured</span>
                </>
              )}
            </span>

            <ContentStatusIndicator status={item.status} />
          </div>

          <h4 className="mt-2.5 font-[family-name:var(--font-admin-display)] text-base font-bold leading-snug tracking-tight text-[#101010]">
            {item.title}
          </h4>

          {item.shortDescription && (
            <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-[#52524E]">
              {item.shortDescription}
            </p>
          )}

          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#101010]/10 pt-3 text-[11px]">
            <div>
              <dt className="text-[#52524E]">Published</dt>
              <dd className="mt-0.5 font-[family-name:var(--font-admin-mono)] text-[#101010] tabular-nums">
                {formatShortDate(item.publishedAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[#52524E]">Updated</dt>
              <dd className="mt-0.5 font-[family-name:var(--font-admin-mono)] text-[#101010] tabular-nums">
                {formatShortDate(item.updatedAt)}
              </dd>
            </div>
          </dl>

          {item.authorLabel && (
            <p className="mt-2.5 truncate text-[11px] text-[#52524E]">
              By <span className="font-medium text-[#101010]">{item.authorLabel}</span>
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-2 border-t border-[#101010]/10 px-5 py-3">
        <div className="flex items-center gap-3">
          <Link
            href={editHref}
            className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4 hover:decoration-[#101010]"
          >
            <span>{permissions.canEdit ? "Edit & preview" : "View details"}</span>
          </Link>

          {parsedVideo && (
            <a
              href={parsedVideo.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-0.5 text-xs font-medium text-[#52524E] hover:text-[#101010]"
            >
              <span>YouTube</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {permissions.canDelete && onRequestDelete && (
          <button
            type="button"
            onClick={() => onRequestDelete(item)}
            aria-label={`Delete ${item.title}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-[#52524E] transition-colors hover:bg-[#991B1B]/10 hover:text-[#991B1B] focus-visible:outline-2 focus-visible:outline-[#FFD400]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
