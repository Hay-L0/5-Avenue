import Link from "next/link";
import { IconArrowUpRight as ArrowUpRight } from "@/components/icons";

import {
  COMMUNITY_CATEGORY_META,
  type CommunityRecord,
} from "@/lib/admin/community-types";
import { CommunityStatusLabel } from "@/components/admin/community/community-status";

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function CommunityCard({ item }: { item: CommunityRecord }) {
  return (
    <Link
      href={`/admin/community/${item.id}`}
      className="group flex min-h-[210px] flex-col justify-between bg-white p-5 transition-colors duration-150 hover:bg-[#FAF9F3] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FFD400] sm:p-6"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CommunityStatusLabel status={item.status} />
          <span className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E] tabular-nums">
            {formatShortDate(item.createdAt)}
          </span>
        </div>

        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52524E]">
          {COMMUNITY_CATEGORY_META[item.category].label}
        </p>

        <h3 className="mt-1.5 line-clamp-2 font-[family-name:var(--font-admin-display)] text-lg font-bold leading-snug tracking-tight text-[#101010]">
          {item.title}
        </h3>

        <p className="mt-2 line-clamp-3 text-[13.5px] leading-[1.55] text-[#52524E]">
          {item.preview || "No preview text provided."}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#101010]/10 pt-3.5 text-xs">
        <div className="min-w-0 truncate text-[#52524E]">
          <span className="font-semibold text-[#101010]">
            {item.contributorName}
          </span>
          <span aria-hidden="true" className="mx-1.5 text-[#101010]/25">
            ·
          </span>
          <span>{item.assignedModeratorLabel ?? "Unassigned"}</span>
        </div>

        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-[#101010] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
