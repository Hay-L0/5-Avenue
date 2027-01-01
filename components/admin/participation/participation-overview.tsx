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
  IconDatabase as Database,
  IconLock as Lock,
  IconRefresh as RefreshCw,
  IconSearch as Search,
  IconUsers as Users,
} from "@/components/icons";

import {
  PARTICIPATION_STATUS_META,
  PARTICIPATION_STATUS_ORDER,
  PARTICIPATION_TRACK_META,
  type ParticipationListData,
  type ParticipationPermissionFlags,
  type ParticipationStatus,
  type ParticipationTrack,
} from "@/lib/admin/participation-types";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";
import {
  ParticipationStatusLabel,
  ParticipationTrackLabel,
} from "@/components/admin/participation/participation-status";

type ParticipationOverviewProps = {
  data: ParticipationListData;
  permissions: ParticipationPermissionFlags;
  isPreviewMode?: boolean;
};

type SortKey = "newest" | "oldest" | "name";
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

export function ParticipationOverview({
  data,
  permissions,
  isPreviewMode = false,
}: ParticipationOverviewProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [query, setQuery] = useState("");
  const [trackFilter, setTrackFilter] = useState<"all" | ParticipationTrack>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ParticipationStatus>("all");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [page, setPage] = useState(1);

  const isLive = data.state === "live";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = data.applications.filter((app) => {
      if (trackFilter !== "all" && app.track !== trackFilter) return false;
      if (statusFilter !== "all" && app.status !== statusFilter) return false;
      if (!q) return true;
      return (
        app.applicantName.toLowerCase().includes(q) ||
        (app.applicantEmail ?? "").toLowerCase().includes(q) ||
        app.summary.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") {
        return a.applicantName.localeCompare(b.applicantName);
      }
      const at = new Date(a.createdAt).getTime();
      const bt = new Date(b.createdAt).getTime();
      return sortBy === "oldest" ? at - bt : bt - at;
    });
  }, [data.applications, query, trackFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const recentlyReceived = data.applications.slice(0, 4);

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
      label: "Total applications",
      value: data.counts.total,
      note: isLive
        ? `${data.counts.both ?? 0} applied for both tracks`
        : "Awaiting live recruitment records",
    },
    {
      id: "on_camera",
      label: "On-camera",
      value: data.counts.onCamera,
      note: "Hosts, debaters, and on-air talent",
    },
    {
      id: "production",
      label: "Production team",
      value: data.counts.productionTeam,
      note: "Camera, audio, editing, and crew",
    },
    {
      id: "awaiting",
      label: "Awaiting review",
      value: data.counts.awaitingReview,
      note: "Pending initial reviewer triage",
    },
  ];

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Masthead */}
      <motion.section
        {...reveal(0)}
        aria-labelledby="participation-heading"
        className="border-b border-[#101010]/15 pb-7 sm:pb-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#52524E]">
              <span>Student recruitment</span>
              <span aria-hidden="true" className="text-[#101010]/30">
                ·
              </span>
              <span className="font-[family-name:var(--font-admin-mono)]">
                public.submissions (type = &apos;participation&apos;)
              </span>
            </p>

            <h2
              id="participation-heading"
              className="mt-3 text-balance font-[family-name:var(--font-admin-display)] text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#101010]"
            >
              Student Participation
            </h2>

            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-[#52524E]">
              Review student applications for on-camera roles, production crew
              positions, or both opportunities. Kept separate from general
              community submissions.
            </p>

            {isPreviewMode && (
              <p className="mt-3 text-xs leading-relaxed text-[#52524E]">
                <strong className="font-semibold text-[#101010]">
                  UI preview mode
                </strong>
                <span aria-hidden="true" className="mx-1.5 text-[#101010]/30">
                  ·
                </span>
                No live Supabase session connected. Statistics and application
                rows show honest awaiting-integration states rather than mock
                student records.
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
        aria-label="Participation summary"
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
        aria-label="Filter applications"
        className="space-y-3"
      >
        <div
          role="tablist"
          aria-label="Filter by participation track"
          className="flex gap-1.5 overflow-x-auto pb-1"
        >
          {(
            [
              { id: "all", label: "All tracks" },
              { id: "on_camera", label: "On-camera" },
              { id: "production_team", label: "Production team" },
              { id: "both", label: "Both tracks" },
            ] as const
          ).map((tab) => {
            const active = trackFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTrackFilter(tab.id);
                  setPage(1);
                }}
                className={`inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-sm border px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#101010] bg-[#101010] text-white"
                    : "border-[#101010]/15 bg-white text-[#52524E] hover:border-[#101010] hover:text-[#101010]"
                }`}
              >
                {tab.label}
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
              placeholder="Search applicant name or email..."
              aria-label="Search applications"
              className="h-10 w-full rounded-sm border border-[#101010]/18 bg-[#F4F4F0]/55 pl-10 pr-3 text-sm text-[#101010] outline-none placeholder:text-[#52524E]/75 focus:border-[#101010] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as "all" | ParticipationStatus);
                setPage(1);
              }}
              aria-label="Filter by application status"
              className="h-10 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
            >
              <option value="all">All statuses</option>
              {PARTICIPATION_STATUS_ORDER.map((status) => (
                <option key={status} value={status}>
                  {PARTICIPATION_STATUS_META[status].label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort applications"
              className="h-10 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Applicant name (A–Z)</option>
            </select>
          </div>
        </div>
      </motion.section>

      {/* Applications List */}
      <motion.section {...reveal(0.1)} aria-label="Applications list">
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
                ? "Participation access restricted"
                : data.state === "awaiting_schema"
                ? "Submissions table not yet available"
                : data.state === "unavailable"
                ? "Unable to load student applications"
                : "No live participation records connected"
            }
            description={data.message}
            secondaryNote={`Required permission: submissions.view or submissions.manage · Public recruitment form: not yet present in app/(site). Outbound notifications — Email: ${
              data.emailProviderConfigured ? "configured" : "not configured"
            } · WhatsApp: ${
              data.whatsappProviderConfigured ? "configured" : "not configured"
            }.`}
          />
        ) : paginated.length === 0 ? (
          <ContentEmptyState
            icon={Users}
            title="No applications match this filter"
            description="Adjust your search, track, or status filters, or wait for students to submit participation applications."
          />
        ) : (
          <div className="space-y-4">
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto border border-[#101010]/12 bg-white lg:block">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#101010]/10 bg-[#F4F4F0]/65 text-[11px] font-semibold text-[#52524E]">
                    <th className="px-5 py-3">Applicant</th>
                    <th className="px-4 py-3">Application track</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Reviewer</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#101010]/10">
                  {paginated.map((app) => (
                    <tr
                      key={app.id}
                      className="transition-colors hover:bg-[#FAF9F3]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#101010]">
                          {app.applicantName}
                        </p>
                        <p className="mt-0.5 text-xs text-[#52524E]">
                          {app.applicantEmail ?? "Email not provided"}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-[#101010]">
                        <ParticipationTrackLabel track={app.track} />
                      </td>
                      <td className="px-4 py-4 font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E] tabular-nums">
                        {formatShortDate(app.createdAt)}
                      </td>
                      <td className="px-4 py-4">
                        <ParticipationStatusLabel status={app.status} />
                      </td>
                      <td className="px-4 py-4 text-xs text-[#52524E]">
                        {app.assignedReviewerLabel ?? "Unassigned"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/participation/${app.id}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-sm border border-[#101010]/20 bg-white px-3 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#FFD400]"
                        >
                          <span>Review</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Stacked Cards */}
            <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 md:grid-cols-2 lg:hidden">
              {paginated.map((app) => (
                <Link
                  key={app.id}
                  href={`/admin/participation/${app.id}`}
                  className="group flex flex-col justify-between bg-white p-5 transition-colors hover:bg-[#FAF9F3] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FFD400]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <ParticipationStatusLabel status={app.status} />
                      <span className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E] tabular-nums">
                        {formatShortDate(app.createdAt)}
                      </span>
                    </div>

                    <h3 className="mt-3 font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
                      {app.applicantName}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[#52524E]">
                      {app.applicantEmail ?? "Email not provided"}
                    </p>

                    <p className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-[#52524E]">
                      <span className="font-medium text-[#101010]">
                        {PARTICIPATION_TRACK_META[app.track].shortLabel}
                      </span>
                      <span aria-hidden="true" className="text-[#101010]/25">
                        ·
                      </span>
                      <span>
                        {app.assignedReviewerLabel ?? "Unassigned"}
                      </span>
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#101010]/10 pt-3 text-xs font-semibold text-[#101010]">
                    <span>Open application</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border border-[#101010]/12 bg-white px-4 py-3 text-xs">
                <p className="font-[family-name:var(--font-admin-mono)] text-[#52524E] tabular-nums">
                  Page {currentPage} of {totalPages} · {filtered.length} applications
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

      {/* Recently Received & Readiness */}
      <motion.section
        {...reveal(0.14)}
        aria-label="Recently received and readiness"
        className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:gap-8"
      >
        <div className="border border-[#101010]/12 bg-white xl:col-span-7">
          <div className="border-b border-[#101010]/10 px-5 py-4 sm:px-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold tracking-tight text-[#101010]">
              Recently Received
            </h3>
          </div>

          {isLive && recentlyReceived.length > 0 ? (
            <ul className="divide-y divide-[#101010]/10">
              {recentlyReceived.map((app) => (
                <li key={app.id}>
                  <Link
                    href={`/admin/participation/${app.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#FAF9F3] sm:px-6"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#101010]">
                        {app.applicantName}
                      </p>
                      <p className="text-xs text-[#52524E]">
                        {PARTICIPATION_TRACK_META[app.track].label}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <ParticipationStatusLabel status={app.status} />
                      <span className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E] tabular-nums">
                        {formatShortDate(app.createdAt)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-8 text-sm text-[#52524E] sm:px-6">
              {isLive
                ? "No participation applications have been received yet."
                : "Recent student applications will appear here once Supabase is connected and submissions arrive."}
            </div>
          )}
        </div>

        <div className="border border-[#101010]/12 bg-white xl:col-span-5">
          <div className="border-b border-[#101010]/10 px-5 py-4 sm:px-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold tracking-tight text-[#101010]">
              Access &amp; Provider Status
            </h3>
          </div>
          <ul className="divide-y divide-[#101010]/10 text-xs">
            <li className="flex items-start justify-between gap-4 px-5 py-3.5 sm:px-6">
              <span className="font-semibold text-[#101010]">Review permission</span>
              <span className="font-[family-name:var(--font-admin-mono)] text-[#52524E]">
                {isPreviewMode
                  ? "Preview"
                  : permissions.canManage
                  ? "Manage enabled"
                  : "Read-only"}
              </span>
            </li>
            <li className="flex items-start justify-between gap-4 px-5 py-3.5 sm:px-6">
              <span className="font-semibold text-[#101010]">Email decisions</span>
              <span className="font-[family-name:var(--font-admin-mono)] text-[#52524E]">
                {data.emailProviderConfigured ? "Configured" : "Not configured"}
              </span>
            </li>
            <li className="flex items-start justify-between gap-4 px-5 py-3.5 sm:px-6">
              <span className="font-semibold text-[#101010]">WhatsApp updates</span>
              <span className="font-[family-name:var(--font-admin-mono)] text-[#52524E]">
                {data.whatsappProviderConfigured ? "Configured" : "Not configured"}
              </span>
            </li>
            <li className="px-5 py-3.5 text-[#52524E] sm:px-6">
              Community contributions are managed separately under{" "}
              <Link
                href={isPreviewMode ? "/admin/preview/community" : "/admin/community"}
                className="font-semibold text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4"
              >
                Community Management
              </Link>
              .
            </li>
          </ul>
        </div>
      </motion.section>
    </div>
  );
}
