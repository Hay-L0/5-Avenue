"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  IconWarning as AlertCircle,
  IconArrowUpRight as ArrowUpRight,
  IconChevronLeft as ChevronLeft,
  IconChevronRight as ChevronRight,
  IconVideoPlay as Clapperboard,
  IconDatabase as Database,
  IconGrid as LayoutGrid,
  IconList as List,
  IconLock as Lock,
  IconPlus as Plus,
  IconSearch as Search,
  IconTrash as Trash2,
} from "@/components/icons";

import {
  CONTENT_STATUS_META,
  CONTENT_STATUS_ORDER,
  EDITORIAL_CATEGORY_PRESETS,
  type ContentLibraryData,
  type ContentPermissionFlags,
  type ContentRecord,
  type ContentStatus,
} from "@/lib/admin/content-types";
import { deleteContentAction } from "@/app/admin/content/actions";
import { ContentCard } from "@/components/admin/content/content-card";
import { ContentConfirmDialog } from "@/components/admin/content/content-confirm-dialog";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";
import { ContentStatusIndicator } from "@/components/admin/content/content-status";

type ContentLibraryProps = {
  data: ContentLibraryData;
  permissions: ContentPermissionFlags;
  isPreviewMode?: boolean;
};

type SortKey = "updated_desc" | "published_desc" | "title_asc";

const PAGE_SIZE = 9;

function formatTableDate(iso: string | null): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function ContentLibrary({
  data,
  permissions,
  isPreviewMode = false,
}: ContentLibraryProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ContentStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortKey>("updated_desc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState<ContentRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const createHref = isPreviewMode
    ? "/admin/preview/content/new"
    : "/admin/content/new";

  const canOpenComposer = isPreviewMode || permissions.canCreate;
  const isBackendLive = data.state === "live";

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = data.items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.authorLabel ?? "").toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "title_asc") return a.title.localeCompare(b.title);
      if (sortBy === "published_desc") {
        const at = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        const bt = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
        return bt - at;
      }
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [data.items, query, statusFilter, categoryFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedItems = filteredItems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasActiveFilters =
    query.trim() !== "" || statusFilter !== "all" || categoryFilter !== "all";

  const resetFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setPage(1);
  };

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionFeedback(null);

    const res = await deleteContentAction(deleteTarget.id);
    setDeleting(false);
    setDeleteTarget(null);

    setActionFeedback({
      kind: res.ok ? "success" : "error",
      text: res.message,
    });

    if (res.ok) {
      router.refresh();
    }
  }

  const reveal = (delay = 0) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.3,
      delay: shouldReduceMotion ? 0 : delay,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  });

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* A. Editorial Header */}
      <motion.section
        {...reveal(0)}
        aria-labelledby="cms-heading"
        className="border-b border-[#101010]/15 pb-7 sm:pb-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#52524E]">
              <span>Publishing desk</span>
              <span aria-hidden="true" className="text-[#101010]/30">
                ·
              </span>
              <span className="font-[family-name:var(--font-admin-mono)]">
                YouTube-backed media
              </span>
            </p>

            <h2
              id="cms-heading"
              className="mt-3 text-balance font-[family-name:var(--font-admin-display)] text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#101010]"
            >
              Content Management
            </h2>

            <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.6] text-[#52524E]">
              Curate campus debates, interviews, game shows, challenges, and
              comedy productions. Videos link directly from YouTube rather than
              being uploaded to platform storage.
            </p>

            {isPreviewMode && (
              <p className="mt-3 text-xs leading-relaxed text-[#52524E]">
                <strong className="font-semibold text-[#101010]">
                  UI preview mode
                </strong>
                <span aria-hidden="true" className="mx-1.5 text-[#101010]/30">
                  ·
                </span>
                Explore the library filters and interactive YouTube composer.
                Database persistence is disabled until Supabase content tables
                are connected.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {canOpenComposer && (
              <Link
                href={createHref}
                className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm bg-[#FFD400] px-5 py-2.5 text-xs font-bold tracking-[0.03em] text-[#101010] transition-colors duration-150 hover:bg-[#101010] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] sm:min-h-10"
              >
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{isPreviewMode ? "Open composer" : "Create content"}</span>
              </Link>
            )}

            <Link
              href="/#latest-drops"
              className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm border border-[#101010]/20 bg-white px-4 py-2.5 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#101010] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] sm:min-h-10"
            >
              <span>Public archive</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </motion.section>

      {actionFeedback && (
        <div
          role="status"
          className={`border px-4 py-3 text-sm ${
            actionFeedback.kind === "success"
              ? "border-[#101010]/20 bg-white text-[#101010]"
              : "border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]"
          }`}
        >
          {actionFeedback.text}
        </div>
      )}

      {/* B. Status Summary Strip */}
      <motion.section
        {...reveal(0.05)}
        aria-labelledby="content-status-summary"
        className="space-y-4"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3
            id="content-status-summary"
            className="font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010]"
          >
            Publishing Overview
          </h3>
          <p className="text-xs text-[#52524E]">
            {isBackendLive
              ? "Live counts from public.content_items"
              : "Counts unavailable until public.content_items is connected"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-px border border-[#101010]/12 bg-[#101010]/12 lg:grid-cols-4">
          {CONTENT_STATUS_ORDER.map((status) => {
            const count = data.statusCounts[status];
            const meta = CONTENT_STATUS_META[status];
            const active = statusFilter === status;

            return (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setStatusFilter((current) =>
                    current === status ? "all" : status
                  );
                  setPage(1);
                }}
                aria-pressed={active}
                className={`flex min-h-[126px] flex-col justify-between p-5 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FFD400] sm:p-6 ${
                  active
                    ? "bg-[#101010] text-white"
                    : "bg-white text-[#101010] hover:bg-[#FAF9F3]"
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <ContentStatusIndicator
                    status={status}
                    tone={active ? "dark" : "light"}
                  />
                  {active && (
                    <span className="font-[family-name:var(--font-admin-mono)] text-[10px] text-[#FFD400]">
                      Filtered
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <p
                    className={`font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums sm:text-4xl ${
                      count === null
                        ? active
                          ? "text-white/40"
                          : "text-[#101010]/30"
                        : ""
                    }`}
                  >
                    {count === null ? "—" : count.toLocaleString("en-GB")}
                  </p>
                  <p
                    className={`mt-2 text-xs leading-snug ${
                      active ? "text-white/70" : "text-[#52524E]"
                    }`}
                  >
                    {meta.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* C. Content Library Toolbar & View */}
      <motion.section
        {...reveal(0.1)}
        aria-labelledby="content-library-heading"
        className="space-y-4"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3
            id="content-library-heading"
            className="font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010]"
          >
            Content Library
          </h3>
          <p className="font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E] tabular-nums">
            {isBackendLive
              ? `${filteredItems.length} item${filteredItems.length === 1 ? "" : "s"}`
              : "Awaiting backend records"}
          </p>
        </div>

        {/* Search, Filter & Sort Controls */}
        <div className="flex flex-col gap-3 border border-[#101010]/12 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52524E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Search titles, summaries, authors..."
              aria-label="Search content"
              className="h-11 w-full rounded-sm border border-[#101010]/18 bg-[#F4F4F0]/55 pl-10 pr-3 text-sm text-[#101010] outline-none placeholder:text-[#52524E]/75 focus:border-[#101010] focus:bg-white sm:h-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="h-11 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010] sm:h-10"
            >
              <option value="all">All categories</option>
              {EDITORIAL_CATEGORY_PRESETS.map((cat) => (
                <option key={cat.slug} value={cat.label}>
                  {cat.label}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as "all" | ContentStatus);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="h-11 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010] sm:h-10"
            >
              <option value="all">All statuses</option>
              {CONTENT_STATUS_ORDER.map((status) => (
                <option key={status} value={status}>
                  {CONTENT_STATUS_META[status].label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortKey)}
              aria-label="Sort content"
              className="h-11 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010] sm:h-10"
            >
              <option value="updated_desc">Recently updated</option>
              <option value="published_desc">Publication date</option>
              <option value="title_asc">Title A–Z</option>
            </select>

            <div
              role="group"
              aria-label="Library view mode"
              className="inline-flex h-11 items-center border border-[#101010]/18 bg-[#F4F4F0] p-0.5 sm:h-10"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                aria-label="Grid view"
                className={`inline-flex h-full items-center px-2.5 transition-colors ${
                  viewMode === "grid"
                    ? "bg-[#101010] text-white"
                    : "text-[#52524E] hover:text-[#101010]"
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                aria-label="List view"
                className={`inline-flex h-full items-center px-2.5 transition-colors ${
                  viewMode === "list"
                    ? "bg-[#101010] text-white"
                    : "text-[#52524E] hover:text-[#101010]"
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-10 px-2 text-xs font-semibold text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4 hover:decoration-[#101010]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Library States */}
        {!isBackendLive ? (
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
                ? "Schema required · public.content_items"
                : data.state === "restricted"
                ? "Permission required · content.view"
                : data.state === "unavailable"
                ? "Query unavailable"
                : "Backend not connected"
            }
            title={
              data.state === "awaiting_schema"
                ? "Content database table not yet created"
                : data.state === "restricted"
                ? "Content library restricted by role"
                : data.state === "unavailable"
                ? "Unable to load content right now"
                : "No live content source connected"
            }
            description={data.message}
            action={
              canOpenComposer && (
                <Link
                  href={createHref}
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm bg-[#FFD400] px-5 py-2.5 text-xs font-bold text-[#101010] transition-colors hover:bg-[#101010] hover:text-white sm:min-h-10"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isPreviewMode
                      ? "Preview content composer"
                      : "Open content composer"}
                  </span>
                </Link>
              )
            }
            secondaryNote="Required backend table: public.content_items (with title, short_description, full_description, category, thumbnail_url, youtube_url, duration, status, published_at, is_featured, created_by_membership_id, updated_at) plus RLS policies using private.has_permission('content.*')."
          />
        ) : pagedItems.length === 0 ? (
          <ContentEmptyState
            icon={Clapperboard}
            title={
              hasActiveFilters
                ? "No content matches these filters"
                : "No content published yet"
            }
            description={
              hasActiveFilters
                ? "Adjust your search term, category, or status filter to view other items."
                : "Start by adding your first campus video production linked from YouTube."
            }
            action={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-10 items-center rounded-sm bg-[#101010] px-4 py-2 text-xs font-semibold text-white hover:bg-[#FFD400] hover:text-[#101010]"
                >
                  Clear filters
                </button>
              ) : (
                canOpenComposer && (
                  <Link
                    href={createHref}
                    className="inline-flex min-h-10 items-center gap-2 rounded-sm bg-[#FFD400] px-5 py-2 text-xs font-bold text-[#101010] hover:bg-[#101010] hover:text-white"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Create first item</span>
                  </Link>
                )
              )
            }
          />
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 md:grid-cols-2 xl:grid-cols-3">
            {pagedItems.map((item) => (
              <ContentCard
                key={item.id}
                item={item}
                permissions={permissions}
                editHref={`/admin/content/${item.id}`}
                onRequestDelete={(target) => setDeleteTarget(target)}
              />
            ))}
          </div>
        ) : (
          <>
            {/* Desktop & Tablet Table */}
            <div className="hidden overflow-x-auto border border-[#101010]/12 bg-white md:block">
              <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#101010]/10 bg-[#F4F4F0]/70 text-[11px] font-semibold text-[#52524E]">
                    <th className="px-5 py-3">Title</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Published</th>
                    <th className="px-4 py-3 text-right">Updated</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#101010]/10">
                  {pagedItems.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-[#FAF9F3]"
                    >
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/admin/content/${item.id}`}
                          className="font-semibold text-[#101010] hover:underline hover:decoration-[#FFD400] hover:decoration-2 hover:underline-offset-4"
                        >
                          {item.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#52524E]">
                        {item.category}
                      </td>
                      <td className="px-4 py-3.5">
                        <ContentStatusIndicator status={item.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E] tabular-nums">
                        {formatTableDate(item.publishedAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E] tabular-nums">
                        {formatTableDate(item.updatedAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/content/${item.id}`}
                            className="text-xs font-semibold text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4"
                          >
                            {permissions.canEdit ? "Edit" : "View"}
                          </Link>
                          {permissions.canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              aria-label={`Delete ${item.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[#52524E] hover:bg-[#991B1B]/10 hover:text-[#991B1B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 md:hidden">
              {pagedItems.map((item) => (
                <ContentCard
                  key={item.id}
                  item={item}
                  permissions={permissions}
                  editHref={`/admin/content/${item.id}`}
                  onRequestDelete={(target) => setDeleteTarget(target)}
                />
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {isBackendLive && totalPages > 1 && (
          <div className="flex items-center justify-between border border-[#101010]/12 bg-white px-4 py-3 text-xs">
            <span className="font-[family-name:var(--font-admin-mono)] text-[#52524E] tabular-nums">
              Page {safePage} of {totalPages}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-[#101010]/15 px-3 font-medium text-[#101010] hover:bg-[#F4F4F0] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-[#101010]/15 px-3 font-medium text-[#101010] hover:bg-[#F4F4F0] disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </motion.section>

      {/* D. Editorial Category Direction (Read-only until backend table exists) */}
      <motion.section
        {...reveal(0.15)}
        aria-labelledby="categories-heading"
        className="space-y-4"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3
            id="categories-heading"
            className="font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010]"
          >
            Content Categories
          </h3>
          <p className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E]">
            Editorial presets · awaiting content_categories table
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 sm:grid-cols-2 lg:grid-cols-3">
          {EDITORIAL_CATEGORY_PRESETS.map((cat, idx) => (
            <div key={cat.slug} className="bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-[family-name:var(--font-admin-display)] text-[15px] font-bold text-[#101010]">
                  {cat.label}
                </h4>
                <span className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E] tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#52524E]">
                {cat.description}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Delete Confirmation Dialog */}
      <ContentConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
        title="Delete content record?"
        description={
          deleteTarget
            ? `Permanently remove "${deleteTarget.title}" from the platform library. This does not delete the original video on YouTube.`
            : ""
        }
        confirmLabel="Delete permanently"
        destructive
        pending={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
