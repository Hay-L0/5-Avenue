"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  IconWarning as AlertCircle,
  IconChevronLeft as ChevronLeft,
  IconChevronRight as ChevronRight,
  IconDatabase as Database,
  IconLock as Lock,
  IconCommunity as MessageSquare,
  IconRefresh as RefreshCw,
  IconSearch as Search,
} from "@/components/icons";

import {
  COMMUNITY_CATEGORY_META,
  COMMUNITY_CATEGORY_ORDER,
  COMMUNITY_STATUS_META,
  COMMUNITY_STATUS_ORDER,
  type CommunityCategory,
  type CommunityListData,
  type CommunityPermissionFlags,
  type CommunityStatus,
} from "@/lib/admin/community-types";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";
import { CommunityCard } from "@/components/admin/community/community-card";
import {
  CommunityStatusLabel,
  CommunityStatusLegend,
} from "@/components/admin/community/community-status";

type CommunityOverviewProps = {
  data: CommunityListData;
  permissions: CommunityPermissionFlags;
  isPreviewMode?: boolean;
};

type SortKey = "newest" | "oldest" | "title";
const PAGE_SIZE = 12;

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

export function CommunityOverview({
  data,
  permissions,
  isPreviewMode = false,
}: CommunityOverviewProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | CommunityCategory>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | CommunityStatus>("all");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [page, setPage] = useState(1);

  const isLive = data.state === "live";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = data.contributions.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) return false;
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.contributorName.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      }
      const at = new Date(a.createdAt).getTime();
      const bt = new Date(b.createdAt).getTime();
      return sortBy === "oldest" ? at - bt : bt - at;
    });
  }, [data.contributions, query, categoryFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const recentlySubmitted = data.contributions.slice(0, 4);

  const reveal = (delay = 0) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.3,
      delay: shouldReduceMotion ? 0 : delay,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  });

  const summaryItems = [
    {
      id: "total",
      label: "Total contributions",
      value: data.counts.total,
      note: "Community opinions, ideas, and stories",
    },
    {
      id: "pending",
      label: "Pending review",
      value: data.counts.pendingReview,
      note: "Awaiting initial moderator triage",
    },
    {
      id: "approved",
      label: "Approved",
      value: data.counts.approved,
      note: "Cleared for editorial follow-up",
    },
    {
      id: "rejected_archived",
      label: "Rejected or archived",
      value: data.counts.rejectedOrArchived,
      note: "Closed outside the active queue",
    },
  ];

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Masthead */}
      <motion.section
        {...reveal(0)}
        aria-labelledby="community-heading"
        className="border-b border-[#101010]/15 pb-7 sm:pb-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#52524E]">
              <span>Editorial moderation</span>
              <span aria-hidden="true" className="text-[#101010]/30">
                ·
              </span>
              <span className="font-[family-name:var(--font-admin-mono)]">
                public.submissions (type = &apos;community&apos;)
              </span>
            </p>

            <h2
              id="community-heading"
              className="mt-3 text-balance font-[family-name:var(--font-admin-display)] text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#101010]"
            >
              Community Management
            </h2>

            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-[#52524E]">
              Read, moderate, and curate student opinions, discussion topics,
              show suggestions, stories, and feedback separately from recruitment
              applications.
            </p>

            {isPreviewMode && (
              <p className="mt-3 text-xs leading-relaxed text-[#52524E]">
                <strong className="font-semibold text-[#101010]">
                  UI preview mode
                </strong>
                <span aria-hidden="true" className="mx-1.5 text-[#101010]/30">
                  ·
                </span>
                No live Supabase session connected. Counts and contributions show
                honest awaiting-integration states rather than fabricated posts.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm border border-[#101010]/20 bg-white px-4 py-2 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#101010] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] sm:min-h-10"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Summary Strip */}
      <motion.section
        {...reveal(0.05)}
        aria-label="Community contribution summary"
        className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summaryItems.map((item) => {
          const hasValue = isLive && item.value !== null;
          return (
            <article
              key={item.id}
              className="flex min-h-[136px] flex-col justify-between bg-white p-5 sm:p-6"
            >
              <p className="text-xs font-semibold text-[#52524E]">
                {item.label}
              </p>
              <div className="mt-4">
                <p
                  className={`font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tracking-tight tabular-nums sm:text-[2.35rem] ${
                    hasValue ? "text-[#101010]" : "text-[#101010]/30"
                  }`}
                >
                  {hasValue ? item.value!.toLocaleString("en-GB") : "—"}
                </p>
                <p className="mt-2.5 text-xs text-[#52524E]">{item.note}</p>
              </div>
            </article>
          );
        })}
      </motion.section>

      {/* Filter & Search Rail */}
      <motion.section
        {...reveal(0.08)}
        aria-label="Filter community contributions"
        className="space-y-3"
      >
        <div
          role="tablist"
          aria-label="Filter by moderation status"
          className="flex gap-1.5 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === "all"}
            onClick={() => {
              setStatusFilter("all");
              setPage(1);
            }}
            className={`inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-sm border px-3.5 text-xs font-semibold transition-colors ${
              statusFilter === "all"
                ? "border-[#101010] bg-[#101010] text-white"
                : "border-[#101010]/15 bg-white text-[#52524E] hover:border-[#101010] hover:text-[#101010]"
            }`}
          >
            All contributions
          </button>

          {COMMUNITY_STATUS_ORDER.map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
                className={`inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-sm border px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#FFD400] bg-[#FFD400] text-[#101010]"
                    : "border-[#101010]/15 bg-white text-[#52524E] hover:border-[#101010] hover:text-[#101010]"
                }`}
              >
                {COMMUNITY_STATUS_META[status].label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 border border-[#101010]/12 bg-white p-3.5 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52524E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search titles, contributors, or text..."
              aria-label="Search community contributions"
              className="h-10 w-full rounded-sm border border-[#101010]/18 bg-[#F4F4F0]/55 pl-10 pr-3 text-sm text-[#101010] outline-none placeholder:text-[#52524E]/75 focus:border-[#101010] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value as "all" | CommunityCategory);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="h-10 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
            >
              <option value="all">All categories</option>
              {COMMUNITY_CATEGORY_ORDER.map((cat) => (
                <option key={cat} value={cat}>
                  {COMMUNITY_CATEGORY_META[cat].label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort contributions"
              className="h-10 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>
      </motion.section>

      {/* Contribution Grid */}
      <motion.section {...reveal(0.1)} aria-label="Community contributions">
        {!isLive ? (
          <ContentEmptyState
            icon={
              data.state === "restricted"
                ? Lock
                : data.state === "unavailable"
                ? AlertCircle
                : Database
            }
            eyebrow={
              data.state === "awaiting_schema"
                ? "Schema required · public.submissions"
                : data.state === "restricted"
                ? "Permission required"
                : data.state === "unavailable"
                ? "Query unavailable"
                : "Backend not connected"
            }
            title={
              data.state === "restricted"
                ? "Community moderation access restricted"
                : data.state === "awaiting_schema"
                ? "Submissions table not yet available"
                : data.state === "unavailable"
                ? "Unable to load community contributions"
                : "No live community submissions connected"
            }
            description={data.message}
            secondaryNote={`Required permission: submissions.moderate, submissions.view, or submissions.manage · Public contribution form: not yet present in app/(site). Moderation mode: ${
              isPreviewMode
                ? "preview"
                : permissions.canModerate
                ? "moderator actions enabled"
                : "read-only"
            }.`}
          />
        ) : paginated.length === 0 ? (
          <ContentEmptyState
            icon={MessageSquare}
            title="No contributions match this filter"
            description="Adjust your search, category, or status filters, or wait for new campus submissions to arrive."
          />
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 md:grid-cols-2 xl:grid-cols-3">
              {paginated.map((item) => (
                <CommunityCard key={item.id} item={item} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border border-[#101010]/12 bg-white px-4 py-3 text-xs">
                <p className="font-[family-name:var(--font-admin-mono)] text-[#52524E] tabular-nums">
                  Page {currentPage} of {totalPages} · {filtered.length}{" "}
                  contributions
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex h-9 items-center gap-1 rounded-sm border border-[#101010]/20 px-3 font-semibold text-[#101010] hover:border-[#101010] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex h-9 items-center gap-1 rounded-sm border border-[#101010]/20 px-3 font-semibold text-[#101010] hover:border-[#101010] disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.section>

      {/* Recently Submitted & Status Reference */}
      <motion.section
        {...reveal(0.14)}
        aria-label="Recently submitted and moderation guide"
        className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:gap-8"
      >
        <div className="border border-[#101010]/12 bg-white xl:col-span-5">
          <div className="border-b border-[#101010]/10 px-5 py-4 sm:px-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold tracking-tight text-[#101010]">
              Recently Submitted
            </h3>
          </div>
          {isLive && recentlySubmitted.length > 0 ? (
            <ul className="divide-y divide-[#101010]/10">
              {recentlySubmitted.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/admin/community/${item.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 transition-colors hover:bg-[#FAF9F3] sm:px-6"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#101010]">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#52524E]">
                        {item.contributorName}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <CommunityStatusLabel status={item.status} />
                      <span className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E] tabular-nums">
                        {formatShortDate(item.createdAt)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-8 text-sm text-[#52524E] sm:px-6">
              {isLive
                ? "No community contributions have been received yet."
                : "Recent student contributions will appear here once Supabase is connected."}
            </div>
          )}
        </div>

        <div className="border border-[#101010]/12 bg-white p-5 sm:p-6 xl:col-span-7">
          <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold tracking-tight text-[#101010]">
            Moderation Status Guide
          </h3>
          <p className="mt-1 text-xs text-[#52524E]">
            Statuses map onto existing public.submissions values where supported.
          </p>
          <div className="mt-5">
            <CommunityStatusLegend />
          </div>
          <p className="mt-5 border-t border-[#101010]/10 pt-3.5 text-xs text-[#52524E]">
            Looking for recruitment applications? Visit{" "}
            <Link
              href={isPreviewMode ? "/admin/preview/participation" : "/admin/participation"}
              className="font-semibold text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4"
            >
              Student Participation
            </Link>
            .
          </p>
        </div>
      </motion.section>
    </div>
  );
}
