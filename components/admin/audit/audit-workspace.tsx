"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  IconWarning as AlertCircle,
  IconDatabase as Database,
  IconLock as Lock,
  IconRefresh as RefreshCw,
  IconNote as ScrollText,
  IconSearch as Search,
  IconAdmins as ShieldCheck,
} from "@/components/icons";

import type { AuditLogEntry, AuditPageData } from "@/lib/admin/audit-data";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type AuditWorkspaceProps = {
  data: AuditPageData;
};

function formatDateTime(iso: string): string {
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

export function AuditWorkspace({ data }: AuditWorkspaceProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [query, setQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [entityFilter, setEntityFilter] = useState("all");
  const [selected, setSelected] = useState<AuditLogEntry | null>(null);

  const isLive = data.state === "live";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.entries.filter((entry) => {
      if (actionFilter !== "all" && entry.action !== actionFilter) return false;
      if (entityFilter !== "all" && entry.entityType !== entityFilter) return false;
      if (!q) return true;
      return (
        entry.actorLabel.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.entityType.toLowerCase().includes(q) ||
        (entry.entityId ?? "").toLowerCase().includes(q)
      );
    });
  }, [data.entries, query, actionFilter, entityFilter]);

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
      {/* Masthead */}
      <motion.section
        {...reveal(0)}
        aria-labelledby="audit-heading"
        className="border-b border-[#101010]/15 pb-7 sm:pb-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-[#52524E]">
              <span>Immutable history</span>
              <span aria-hidden="true" className="text-[#101010]/30">·</span>
              <span className="font-[family-name:var(--font-admin-mono)]">
                public.admin_audit_logs
              </span>
            </p>
            <h2
              id="audit-heading"
              className="mt-3 font-[family-name:var(--font-admin-display)] text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#101010]"
            >
              Audit Log
            </h2>
            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-[#52524E]">
              Review server-recorded administrative actions, role updates, and
              resource changes. Audit entries are read-only and cannot be edited
              or cleared from the interface.
            </p>
            {data.isPreviewMode && (
              <p className="mt-3 text-xs text-[#52524E]">
                <strong className="font-semibold text-[#101010]">
                  UI preview mode
                </strong>{" "}
                · No live Supabase session connected. Zero synthetic audit entries are displayed.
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

      {/* Summary Bar */}
      <motion.section
        {...reveal(0.05)}
        aria-label="Audit summary"
        className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 sm:grid-cols-3"
      >
        <article className="bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#52524E]">Recorded events</p>
          <p
            className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
              isLive && data.totalCount !== null ? "text-[#101010]" : "text-[#101010]/30"
            }`}
          >
            {isLive && data.totalCount !== null
              ? data.totalCount.toLocaleString("en-GB")
              : "—"}
          </p>
          <p className="mt-2 text-xs text-[#52524E]">Most recent 200 displayed</p>
        </article>

        <article className="bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#52524E]">Action types</p>
          <p
            className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
              isLive ? "text-[#101010]" : "text-[#101010]/30"
            }`}
          >
            {isLive ? data.actionTypes.length : "—"}
          </p>
          <p className="mt-2 text-xs text-[#52524E]">Distinct recorded actions</p>
        </article>

        <article className="bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#52524E]">Retention policy</p>
          <p className="mt-4 flex items-center gap-2 font-[family-name:var(--font-admin-display)] text-lg font-bold text-[#101010]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <span>Read-only</span>
          </p>
          <p className="mt-2 text-xs text-[#52524E]">
            No edit, delete, or clear controls
          </p>
        </article>
      </motion.section>

      {/* Filters */}
      <motion.section {...reveal(0.08)} aria-label="Filter audit records">
        <div className="flex flex-col gap-3 border border-[#101010]/12 bg-white p-3.5 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52524E]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search actor, action, or resource ID..."
              aria-label="Search audit logs"
              className="h-10 w-full rounded-sm border border-[#101010]/18 bg-[#F4F4F0]/55 pl-10 pr-3 text-sm outline-none focus:border-[#101010] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              aria-label="Filter by action"
              className="h-10 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
            >
              <option value="all">All actions</option>
              {data.actionTypes.map((a) => (
                <option key={a} value={a}>
                  {a.replaceAll("_", " ")}
                </option>
              ))}
            </select>

            <select
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
              aria-label="Filter by resource type"
              className="h-10 rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
            >
              <option value="all">All resources</option>
              {data.entityTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
      </motion.section>

      {/* Audit Table / Cards */}
      <motion.section {...reveal(0.1)} aria-label="Audit log entries">
        {!isLive ? (
          <ContentEmptyState
            icon={data.state === "restricted" ? Lock : data.state === "unavailable" ? AlertCircle : Database}
            eyebrow={
              data.state === "awaiting_schema"
                ? "Migration required · 002_dynamic_admin_roles.sql"
                : data.state === "restricted"
                ? "Permission required"
                : "Backend not connected"
            }
            title={
              data.state === "restricted"
                ? "Audit log access restricted"
                : data.state === "awaiting_schema"
                ? "Audit log table not available"
                : "No live audit log source connected"
            }
            description={data.message}
            secondaryNote="Required permission: audit.view · Role creation, role activation/deactivation, and role permission edits write server-verified records directly to public.admin_audit_logs. Submission-specific events live separately in public.submission_events."
          />
        ) : filtered.length === 0 ? (
          <ContentEmptyState
            icon={ScrollText}
            title="No audit events match this view"
            description="Adjust your search or filters, or perform an audited administrative action."
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto border border-[#101010]/12 bg-white lg:block">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#101010]/10 bg-[#F4F4F0]/65 text-[11px] font-semibold text-[#52524E]">
                    <th className="px-5 py-3">Administrator</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Resource</th>
                    <th className="px-4 py-3">Recorded</th>
                    <th className="px-5 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#101010]/10">
                  {filtered.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[#FAF9F3]">
                      <td className="px-5 py-3.5 text-xs font-medium text-[#101010]">
                        {entry.actorLabel}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#101010]">
                        {entry.action.replaceAll("_", " ")}
                      </td>
                      <td className="px-4 py-3.5 font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E]">
                        {entry.entityType}
                        {entry.entityId ? ` · ${entry.entityId.slice(0, 8)}` : ""}
                      </td>
                      <td className="px-4 py-3.5 font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E] tabular-nums">
                        {formatDateTime(entry.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(entry)}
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

            <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 md:grid-cols-2 lg:hidden">
              {filtered.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelected(entry)}
                  className="flex flex-col gap-1.5 bg-white p-5 text-left hover:bg-[#FAF9F3]"
                >
                  <p className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E] tabular-nums">
                    {formatDateTime(entry.createdAt)}
                  </p>
                  <p className="font-semibold text-[#101010]">
                    {entry.action.replaceAll("_", " ")}
                  </p>
                  <p className="text-xs text-[#52524E]">{entry.actorLabel}</p>
                  <p className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E]">
                    {entry.entityType}
                  </p>
                </button>
              ))}
            </div>
          </>
        )}
      </motion.section>

      {/* Event Detail Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-sm border border-[#101010]/15 bg-white p-6 text-[#101010] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-admin-display)] text-lg font-bold">
              {selected?.action.replaceAll("_", " ")}
            </DialogTitle>
            <DialogDescription className="font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E]">
              {selected?.id}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <dl className="mt-2 divide-y divide-[#101010]/10 text-xs">
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Actor</dt>
                <dd className="col-span-2">{selected.actorLabel}</dd>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Resource</dt>
                <dd className="col-span-2 font-[family-name:var(--font-admin-mono)]">
                  {selected.entityType}
                  {selected.entityId ? ` (${selected.entityId})` : ""}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-2 py-2.5">
                <dt className="font-semibold text-[#52524E]">Recorded</dt>
                <dd className="col-span-2 font-[family-name:var(--font-admin-mono)] tabular-nums">
                  {formatDateTime(selected.createdAt)}
                </dd>
              </div>
              {Object.keys(selected.details).length > 0 && (
                <div className="py-3">
                  <dt className="font-semibold text-[#52524E]">Metadata (sanitized)</dt>
                  <dd className="mt-2 space-y-1.5 rounded-sm border border-[#101010]/12 bg-[#F4F4F0]/60 p-3 font-[family-name:var(--font-admin-mono)] text-[11px]">
                    {Object.entries(selected.details).map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4">
                        <span className="text-[#52524E]">{k}</span>
                        <span className="break-all text-right text-[#101010]">{v}</span>
                      </div>
                    ))}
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
