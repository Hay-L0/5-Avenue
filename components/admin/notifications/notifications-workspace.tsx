"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  IconWarning as AlertCircle,
  IconAlerts as Bell,
  IconDatabase as Database,
  IconLock as Lock,
  IconRefresh as RefreshCw,
  IconSearch as Search,
} from "@/components/icons";

import type {
  NotificationChannel,
  NotificationRecord,
  NotificationsPageData,
  NotificationStatus,
} from "@/lib/admin/notifications-data";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type NotificationsWorkspaceProps = {
  data: NotificationsPageData;
};

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function StatusLabel({ status }: { status: NotificationStatus }) {
  const cls =
    status === "delivered"
      ? "text-[#101010]"
      : status === "pending"
      ? "text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4"
      : status === "failed"
      ? "text-[#991B1B]"
      : "text-[#52524E]";
  const label =
    status === "delivered"
      ? "Delivered"
      : status === "pending"
      ? "Pending"
      : status === "failed"
      ? "Failed"
      : "Unknown";

  return (
    <span className={`font-[family-name:var(--font-admin-mono)] text-[11px] font-medium ${cls}`}>
      {label}
    </span>
  );
}

export function NotificationsWorkspace({ data }: NotificationsWorkspaceProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | NotificationStatus>("all");
  const [channelFilter, setChannelFilter] = useState<"all" | NotificationChannel>("all");
  const [selected, setSelected] = useState<NotificationRecord | null>(null);

  const isLive = data.state === "live";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.records.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (channelFilter !== "all" && r.channel !== channelFilter) return false;
      if (!q) return true;
      return (
        (r.recipient ?? "").toLowerCase().includes(q) ||
        (r.submissionId ?? "").toLowerCase().includes(q) ||
        (r.errorMessage ?? "").toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q)
      );
    });
  }, [data.records, query, statusFilter, channelFilter]);

  const reveal = (delay = 0) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.3,
      delay: shouldReduceMotion ? 0 : delay,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  });

  const summary = [
    { id: "total", label: "Total deliveries", value: data.counts.total, note: "From notification_deliveries" },
    { id: "delivered", label: "Delivered", value: data.counts.delivered, note: "Confirmed successful deliveries" },
    { id: "pending", label: "Pending", value: data.counts.pending, note: "Queued or awaiting confirmation" },
    { id: "failed", label: "Failed", value: data.counts.failed, note: "Review failure reasons below" },
  ];

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Masthead */}
      <motion.section
        {...reveal(0)}
        aria-labelledby="notifications-heading"
        className="border-b border-[#101010]/15 pb-7 sm:pb-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-[#52524E]">
              <span>Delivery records</span>
              <span aria-hidden="true" className="text-[#101010]/30">·</span>
              <span className="font-[family-name:var(--font-admin-mono)]">
                public.notification_deliveries
              </span>
            </p>
            <h2
              id="notifications-heading"
              className="mt-3 font-[family-name:var(--font-admin-display)] text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#101010]"
            >
              Notifications
            </h2>
            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-[#52524E]">
              Inspect outbound notification delivery history, monitor failures,
              and verify channel readiness. Failed deliveries never delete or
              alter original student submissions.
            </p>
            {data.isPreviewMode && (
              <p className="mt-3 text-xs text-[#52524E]">
                <strong className="font-semibold text-[#101010]">
                  UI preview mode
                </strong>{" "}
                · No live Supabase session connected. Zero sample deliveries are shown.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-[#101010]/20 bg-white px-4 py-2 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#101010] hover:text-white sm:min-h-10"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      </motion.section>

      {/* Summary Strip */}
      <motion.section
        {...reveal(0.05)}
        aria-label="Notification summary"
        className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 sm:grid-cols-2 xl:grid-cols-4"
      >
        {summary.map((item) => (
          <article key={item.id} className="bg-white p-5 sm:p-6">
            <p className="text-xs font-semibold text-[#52524E]">{item.label}</p>
            <p
              className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
                isLive && item.value !== null ? "text-[#101010]" : "text-[#101010]/30"
              }`}
            >
              {isLive && item.value !== null ? item.value.toLocaleString("en-GB") : "—"}
            </p>
            <p className="mt-2 text-xs text-[#52524E]">{item.note}</p>
          </article>
        ))}
      </motion.section>

      {/* Filters */}
      <motion.section {...reveal(0.08)} aria-label="Filter notifications" className="space-y-3">
        <div role="tablist" aria-label="Filter by delivery status" className="flex gap-1.5 overflow-x-auto pb-1">
          {(
            [
              { id: "all", label: "All" },
              { id: "delivered", label: "Delivered" },
              { id: "pending", label: "Pending" },
              { id: "failed", label: "Failed" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-sm border px-3.5 text-xs font-semibold transition-colors ${
                statusFilter === tab.id
                  ? "border-[#101010] bg-[#101010] text-white"
                  : "border-[#101010]/15 bg-white text-[#52524E] hover:border-[#101010] hover:text-[#101010]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 border border-[#101010]/12 bg-white p-3.5 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52524E]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search recipient, submission ID, or error..."
              aria-label="Search notifications"
              className="h-10 w-full rounded-sm border border-[#101010]/18 bg-[#F4F4F0]/55 pl-10 pr-3 text-sm outline-none focus:border-[#101010] focus:bg-white"
            />
          </div>

          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value as "all" | NotificationChannel)}
            aria-label="Filter by channel"
            className="h-10 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
          >
            <option value="all">All channels</option>
            <option value="email">Email</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="unknown">Other / Unknown</option>
          </select>
        </div>
      </motion.section>

      {/* Delivery Records */}
      <motion.section {...reveal(0.1)} aria-label="Notification delivery records">
        {!isLive ? (
          <ContentEmptyState
            icon={data.state === "restricted" ? Lock : data.state === "unavailable" ? AlertCircle : Database}
            eyebrow={
              data.state === "awaiting_schema"
                ? "Schema required · public.notification_deliveries"
                : data.state === "restricted"
                ? "Permission required"
                : "Backend not connected"
            }
            title={
              data.state === "restricted"
                ? "Notification access restricted"
                : data.state === "awaiting_schema"
                ? "Delivery log table not available"
                : "No live delivery records connected"
            }
            description={data.message}
            secondaryNote={`Email provider: ${
              data.emailProviderConfigured ? "configured" : "not configured"
            } · WhatsApp provider: ${
              data.whatsappProviderConfigured ? "configured" : "not configured"
            } · Retry handler: awaiting backend integration.`}
          />
        ) : filtered.length === 0 ? (
          <ContentEmptyState
            icon={Bell}
            title="No delivery records in this view"
            description="No notification deliveries match your current filters."
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto border border-[#101010]/12 bg-white lg:block">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#101010]/10 bg-[#F4F4F0]/65 text-[11px] font-semibold text-[#52524E]">
                    <th className="px-5 py-3">Recipient / Ref</th>
                    <th className="px-4 py-3">Channel</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Delivered</th>
                    <th className="px-5 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#101010]/10">
                  {filtered.map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#FAF9F3]">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#101010]">
                          {rec.recipient ?? "Recipient unspecified"}
                        </p>
                        {rec.submissionId && (
                          <p className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E]">
                            Sub · {rec.submissionId.slice(0, 10)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs capitalize text-[#101010]">
                        {rec.channel}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusLabel status={rec.status} />
                      </td>
                      <td className="px-4 py-3.5 font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E] tabular-nums">
                        {formatDateTime(rec.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E] tabular-nums">
                        {formatDateTime(rec.deliveredAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(rec)}
                          className="inline-flex h-8 items-center rounded-sm border border-[#101010]/20 px-3 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#FFD400]"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Cards */}
            <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 md:grid-cols-2 lg:hidden">
              {filtered.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setSelected(rec)}
                  className="flex flex-col gap-2 bg-white p-5 text-left hover:bg-[#FAF9F3]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <StatusLabel status={rec.status} />
                    <span className="text-xs capitalize text-[#52524E]">{rec.channel}</span>
                  </div>
                  <p className="font-semibold text-[#101010]">
                    {rec.recipient ?? "Recipient unspecified"}
                  </p>
                  {rec.errorMessage && (
                    <p className="line-clamp-2 text-xs text-[#991B1B]">{rec.errorMessage}</p>
                  )}
                  <p className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E] tabular-nums">
                    {formatDateTime(rec.createdAt)}
                  </p>
                </button>
              ))}
            </div>
          </>
        )}
      </motion.section>

      {/* Channel Readiness & Retry Limitation Notice */}
      <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 text-xs sm:grid-cols-3">
        <div className="bg-white p-5">
          <p className="font-semibold text-[#101010]">Email channel</p>
          <p className="mt-1 text-[#52524E]">
            {data.emailProviderConfigured
              ? "Environment credentials detected."
              : "Not configured. Outbound email delivery requires a provider key (e.g. RESEND_API_KEY)."}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="font-semibold text-[#101010]">WhatsApp channel</p>
          <p className="mt-1 text-[#52524E]">
            {data.whatsappProviderConfigured
              ? "Environment credentials detected."
              : "Not configured. Requires WhatsApp Business API credentials."}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="font-semibold text-[#101010]">Retry handling</p>
          <p className="mt-1 text-[#52524E]">
            No idempotent server-side retry queue exists yet. Failed records are
            kept for inspection without adding a non-functional retry button.
          </p>
        </div>
      </div>

      {/* Detail Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-sm border border-[#101010]/15 bg-white p-6 text-[#101010] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-admin-display)] text-lg font-bold">
              Notification delivery details
            </DialogTitle>
            <DialogDescription className="font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E]">
              {selected?.id}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <dl className="mt-2 divide-y divide-[#101010]/10 text-xs">
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Status</dt>
                <dd className="col-span-2"><StatusLabel status={selected.status} /></dd>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Channel</dt>
                <dd className="col-span-2 capitalize">{selected.channel}</dd>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Recipient</dt>
                <dd className="col-span-2 break-all">{selected.recipient ?? "—"}</dd>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Submission</dt>
                <dd className="col-span-2 font-[family-name:var(--font-admin-mono)]">
                  {selected.submissionId ?? "—"}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Template</dt>
                <dd className="col-span-2 font-[family-name:var(--font-admin-mono)]">
                  {selected.templateRef ?? "—"}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Attempts</dt>
                <dd className="col-span-2 font-[family-name:var(--font-admin-mono)] tabular-nums">
                  {selected.attemptCount ?? "Not recorded"}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Created</dt>
                <dd className="col-span-2 font-[family-name:var(--font-admin-mono)] tabular-nums">
                  {formatDateTime(selected.createdAt)}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Delivered</dt>
                <dd className="col-span-2 font-[family-name:var(--font-admin-mono)] tabular-nums">
                  {formatDateTime(selected.deliveredAt)}
                </dd>
              </div>
              {selected.errorMessage && (
                <div className="py-3">
                  <dt className="font-semibold text-[#991B1B]">Failure reason</dt>
                  <dd className="mt-1 whitespace-pre-wrap rounded-sm border border-[#991B1B]/25 bg-[#FEF2F2] p-3 text-[#7F1D1D]">
                    {selected.errorMessage}
                  </dd>
                </div>
              )}
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
