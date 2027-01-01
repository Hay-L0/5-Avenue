"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  IconWarning as AlertCircle,
  IconDatabase as Database,
  IconInbox as Inbox,
  IconLock as Lock,
  IconRefresh as RefreshCw,
  IconSearch as Search,
} from "@/components/icons";

import {
  SUBMISSION_STATUS_META,
  SUBMISSION_STATUS_ORDER,
  SUBMISSION_TYPE_META,
  type InboxData,
  type InboxPermissionFlags,
  type SubmissionStatus,
  type SubmissionType,
} from "@/lib/admin/inbox-types";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";
import { InboxListItem } from "@/components/admin/inbox/inbox-list-item";
import { InboxDetailPanel } from "@/components/admin/inbox/inbox-detail-panel";

type InboxWorkspaceProps = {
  data: InboxData;
  permissions: InboxPermissionFlags;
  isPreviewMode?: boolean;
};

type SortKey = "newest" | "oldest";

export function InboxWorkspace({
  data,
  permissions,
  isPreviewMode = false,
}: InboxWorkspaceProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | SubmissionStatus>(
    "all"
  );
  const [typeFilter, setTypeFilter] = useState<"all" | SubmissionType>("all");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [selectedId, setSelectedId] = useState<string | null>(
    data.submissions[0]?.id ?? null
  );
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  const isBackendLive = data.state === "live";

  const filteredSubmissions = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = data.submissions.filter((sub) => {
      if (statusFilter !== "all" && sub.status !== statusFilter) return false;
      if (typeFilter !== "all" && sub.type !== typeFilter) return false;
      if (!q) return true;
      return (
        sub.senderName.toLowerCase().includes(q) ||
        sub.subject.toLowerCase().includes(q) ||
        sub.message.toLowerCase().includes(q) ||
        (sub.senderEmail ?? "").toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      const at = new Date(a.createdAt).getTime();
      const bt = new Date(b.createdAt).getTime();
      return sortBy === "oldest" ? at - bt : bt - at;
    });
  }, [data.submissions, query, statusFilter, typeFilter, sortBy]);

  const activeSubmission =
    filteredSubmissions.find((s) => s.id === selectedId) ??
    filteredSubmissions[0] ??
    null;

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
    <div className="space-y-6 lg:space-y-8">
      {/* Editorial Header */}
      <motion.section
        {...reveal(0)}
        aria-labelledby="inbox-heading"
        className="border-b border-[#101010]/15 pb-6 sm:pb-7"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#52524E]">
              <span>Communications desk</span>
              <span aria-hidden="true" className="text-[#101010]/30">
                ·
              </span>
              <span className="font-[family-name:var(--font-admin-mono)]">
                {data.scopedToCommunityOnly
                  ? "Community queue"
                  : "Central submissions"}
              </span>
            </p>

            <h2
              id="inbox-heading"
              className="mt-3 text-balance font-[family-name:var(--font-admin-display)] text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#101010]"
            >
              Avenue Inbox
            </h2>

            <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.6] text-[#52524E]">
              Review incoming enquiries, student participation applications,
              community messages, and production requests in one permission-scoped
              workspace.
            </p>

            {isPreviewMode && (
              <p className="mt-3 text-xs leading-relaxed text-[#52524E]">
                <strong className="font-semibold text-[#101010]">
                  UI preview mode
                </strong>
                <span aria-hidden="true" className="mx-1.5 text-[#101010]/30">
                  ·
                </span>
                No live Supabase session connected. Submissions, assignees, and
                provider statuses reflect honest awaiting-integration states.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm border border-[#101010]/20 bg-white px-4 py-2 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#101010] hover:text-white sm:min-h-10"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Filter & Search Rail */}
      <motion.section
        {...reveal(0.05)}
        aria-label="Inbox filters"
        className="space-y-3"
      >
        {/* Status tabs */}
        <div
          role="tablist"
          aria-label="Filter submissions by status"
          className="flex gap-1.5 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === "all"}
            onClick={() => setStatusFilter("all")}
            className={`inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-sm border px-3.5 text-xs font-semibold transition-colors ${
              statusFilter === "all"
                ? "border-[#101010] bg-[#101010] text-white"
                : "border-[#101010]/15 bg-white text-[#52524E] hover:border-[#101010] hover:text-[#101010]"
            }`}
          >
            <span>All</span>
            <span className="font-[family-name:var(--font-admin-mono)] text-[10px] opacity-75 tabular-nums">
              {isBackendLive ? data.submissions.length : "—"}
            </span>
          </button>

          {SUBMISSION_STATUS_ORDER.map((status) => {
            const count = data.statusCounts[status];
            const active = statusFilter === status;

            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(status)}
                className={`inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-sm border px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#FFD400] bg-[#FFD400] text-[#101010]"
                    : "border-[#101010]/15 bg-white text-[#52524E] hover:border-[#101010] hover:text-[#101010]"
                }`}
              >
                <span>{SUBMISSION_STATUS_META[status].label}</span>
                <span className="font-[family-name:var(--font-admin-mono)] text-[10px] opacity-75 tabular-nums">
                  {count === null ? "—" : count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search, type & sort bar */}
        <div className="flex flex-col gap-3 border border-[#101010]/12 bg-white p-3.5 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52524E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search senders, subjects, or messages..."
              aria-label="Search submissions"
              className="h-10 w-full rounded-sm border border-[#101010]/18 bg-[#F4F4F0]/55 pl-10 pr-3 text-sm text-[#101010] outline-none placeholder:text-[#52524E]/75 focus:border-[#101010] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!data.scopedToCommunityOnly && (
              <select
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(e.target.value as "all" | SubmissionType)
                }
                aria-label="Filter by submission type"
                className="h-10 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
              >
                <option value="all">All types</option>
                {(Object.keys(SUBMISSION_TYPE_META) as SubmissionType[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {SUBMISSION_TYPE_META[key].label}
                    </option>
                  )
                )}
              </select>
            )}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort submissions"
              className="h-10 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
      </motion.section>

      {/* Main Workspace */}
      <motion.section {...reveal(0.1)} aria-label="Submissions workspace">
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
                ? "Schema required · public.submissions"
                : data.state === "restricted"
                ? "Permission required"
                : data.state === "unavailable"
                ? "Query unavailable"
                : "Backend not connected"
            }
            title={
              data.state === "restricted"
                ? "Inbox access restricted by role"
                : data.state === "awaiting_schema"
                ? "Submissions table not yet available"
                : data.state === "unavailable"
                ? "Unable to load inbox submissions"
                : "No live submissions source connected"
            }
            description={data.message}
            secondaryNote={`Outbound providers — Email: ${
              data.emailProviderConfigured ? "configured" : "not configured"
            } · WhatsApp: ${
              data.whatsappProviderConfigured ? "configured" : "not configured"
            }. Real submissions, assignment history, internal notes, and delivery status appear here once Supabase and provider keys are connected.`}
          />
        ) : filteredSubmissions.length === 0 ? (
          <ContentEmptyState
            icon={Inbox}
            title="No submissions in this view"
            description="Adjust your search or status filter, or wait for new campus submissions to arrive."
          />
        ) : (
          <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 lg:grid-cols-12">
            {/* Submission List Column */}
            <div
              className={`bg-white lg:col-span-5 ${
                mobileShowDetail ? "hidden lg:block" : "block"
              }`}
            >
              <div className="border-b border-[#101010]/10 bg-[#F4F4F0]/60 px-4 py-2.5 text-[11px] font-medium text-[#52524E] sm:px-5">
                <span className="font-[family-name:var(--font-admin-mono)] tabular-nums">
                  {filteredSubmissions.length}
                </span>{" "}
                submission{filteredSubmissions.length === 1 ? "" : "s"}
              </div>
              <div className="max-h-[720px] divide-y divide-[#101010]/10 overflow-y-auto">
                {filteredSubmissions.map((sub) => (
                  <InboxListItem
                    key={sub.id}
                    item={sub}
                    selected={activeSubmission?.id === sub.id}
                    onSelect={(id) => {
                      setSelectedId(id);
                      setMobileShowDetail(true);
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Detail Panel Column */}
            <div
              className={`bg-white lg:col-span-7 ${
                mobileShowDetail ? "block" : "hidden lg:block"
              }`}
            >
              {activeSubmission ? (
                <InboxDetailPanel
                  submission={activeSubmission}
                  events={data.eventsBySubmissionId[activeSubmission.id] ?? []}
                  deliveries={
                    data.deliveriesBySubmissionId[activeSubmission.id] ?? []
                  }
                  assignees={data.assignees}
                  permissions={permissions}
                  emailProviderConfigured={data.emailProviderConfigured}
                  whatsappProviderConfigured={data.whatsappProviderConfigured}
                  isPreviewMode={isPreviewMode}
                  onBack={() => setMobileShowDetail(false)}
                />
              ) : (
                <div className="flex h-full min-h-[320px] items-center justify-center p-8 text-sm text-[#52524E]">
                  Select a submission to inspect its details.
                </div>
              )}
            </div>
          </div>
        )}
      </motion.section>

      {/* Integration Readiness Footer Note */}
      <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 text-xs sm:grid-cols-2">
        <div className="bg-white px-5 py-4">
          <p className="font-semibold text-[#101010]">Email notifications</p>
          <p className="mt-1 text-[#52524E]">
            {data.emailProviderConfigured
              ? "Provider credentials detected in environment."
              : "Not configured. Outbound email replies are disabled until an email provider is connected."}
          </p>
        </div>
        <div className="bg-white px-5 py-4">
          <p className="font-semibold text-[#101010]">WhatsApp notifications</p>
          <p className="mt-1 text-[#52524E]">
            {data.whatsappProviderConfigured
              ? "Provider credentials detected in environment."
              : "Not configured. Outbound WhatsApp replies are disabled until a WhatsApp Business API provider is connected."}
          </p>
        </div>
      </div>
    </div>
  );
}
