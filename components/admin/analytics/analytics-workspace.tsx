"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  IconWarning as AlertCircle,
  IconAnalytics as BarChart3,
  IconDatabase as Database,
  IconDownload as Download,
  IconLock as Lock,
} from "@/components/icons";

import type {
  AnalyticsPageData,
  AnalyticsRange,
  BreakdownEntry,
  TrendPoint,
} from "@/lib/admin/analytics-data";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";

type AnalyticsWorkspaceProps = {
  data: AnalyticsPageData;
};

const RANGES: Array<{ id: AnalyticsRange; label: string }> = [
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
  { id: "90d", label: "Last 90 days" },
];

function TrendBarChart({
  title,
  subtitle,
  points,
  barColor,
}: {
  title: string;
  subtitle: string;
  points: TrendPoint[];
  barColor: string;
}) {
  const max = Math.max(1, ...points.map((p) => p.count));
  const total = points.reduce((sum, p) => sum + p.count, 0);

  return (
    <section className="border border-[#101010]/12 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-[#52524E]">{subtitle}</p>
        </div>
        <span className="font-[family-name:var(--font-admin-mono)] text-xs font-medium text-[#101010] tabular-nums">
          Total: {total.toLocaleString("en-GB")}
        </span>
      </div>

      {points.length === 0 || total === 0 ? (
        <div className="mt-6 flex h-36 items-center justify-center border border-dashed border-[#101010]/15 bg-[#F4F4F0]/50 text-xs text-[#52524E]">
          No recorded activity in this date window.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <div className="flex h-40 min-w-[300px] items-end gap-[3px] border-b border-[#101010]/15 pb-1">
            {points.map((pt) => {
              const heightPct = pt.count > 0 ? Math.max(8, (pt.count / max) * 100) : 2;
              return (
                <div
                  key={pt.date}
                  title={`${pt.label}: ${pt.count}`}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end"
                >
                  <div
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: pt.count > 0 ? barColor : "#E5E5E0",
                    }}
                    className="w-full min-w-[4px] transition-opacity group-hover:opacity-80"
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between font-[family-name:var(--font-admin-mono)] text-[10px] text-[#52524E]">
            <span>{points[0]?.label}</span>
            <span>{points[Math.floor(points.length / 2)]?.label}</span>
            <span>{points[points.length - 1]?.label}</span>
          </div>
        </div>
      )}
    </section>
  );
}

function BreakdownList({
  title,
  entries,
}: {
  title: string;
  entries: BreakdownEntry[];
}) {
  const max = Math.max(1, ...entries.map((e) => e.count));

  return (
    <section className="border border-[#101010]/12 bg-white p-5 sm:p-6">
      <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
        {title}
      </h3>

      {entries.length === 0 ? (
        <p className="mt-4 text-xs text-[#52524E]">
          No records available in the selected window.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {entries.map((entry) => (
            <li key={entry.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium capitalize text-[#101010]">
                  {entry.label.replaceAll("_", " ")}
                </span>
                <span className="font-[family-name:var(--font-admin-mono)] text-[#52524E] tabular-nums">
                  {entry.count}
                </span>
              </div>
              <div className="h-2 w-full bg-[#F4F4F0]">
                <div
                  style={{ width: `${Math.max(4, (entry.count / max) * 100)}%` }}
                  className="h-full bg-[#101010]"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AnalyticsWorkspace({ data }: AnalyticsWorkspaceProps) {
  const shouldReduceMotion = useReducedMotion();
  const isLive = data.state === "live";
  const baseHref = data.isPreviewMode ? "/admin/preview/analytics" : "/admin/analytics";

  const deliveryRate =
    data.totals.notificationsTotal && data.totals.notificationsTotal > 0
      ? Math.round(
          ((data.totals.notificationsDelivered ?? 0) /
            data.totals.notificationsTotal) *
            100
        )
      : null;

  const reveal = (delay = 0) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.3,
      delay: shouldReduceMotion ? 0 : delay,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  });

  const kpis = [
    {
      label: "Published content",
      value: data.totals.contentPublished,
      note: data.contentTableAvailable
        ? `${data.totals.contentTotal ?? 0} total items created`
        : "Awaiting public.content_items",
    },
    {
      label: "Student submissions",
      value: data.totals.submissionsInRange,
      note: data.submissionsTableAvailable
        ? `${data.totals.submissionsTotal ?? 0} total all-time`
        : "Awaiting public.submissions",
    },
    {
      label: "Active administrators",
      value: data.totals.adminsActive,
      note:
        data.totals.adminsInactive !== null
          ? `${data.totals.adminsInactive} inactive · ${data.totals.adminsTotal ?? 0} total`
          : "From admin_memberships",
    },
    {
      label: "Notification delivery rate",
      value: deliveryRate,
      suffix: deliveryRate !== null ? "%" : "",
      note: data.notificationsTableAvailable
        ? `${data.totals.notificationsDelivered ?? 0} delivered · ${data.totals.notificationsFailed ?? 0} failed`
        : "Awaiting notification_deliveries",
    },
  ];

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Masthead */}
      <motion.section
        {...reveal(0)}
        aria-labelledby="analytics-heading"
        className="border-b border-[#101010]/15 pb-7 sm:pb-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-[#52524E]">
              <span>Aggregated insights</span>
              <span aria-hidden="true" className="text-[#101010]/30">·</span>
              <span className="font-[family-name:var(--font-admin-mono)]">
                Server-side Supabase reporting
              </span>
            </p>
            <h2
              id="analytics-heading"
              className="mt-3 font-[family-name:var(--font-admin-display)] text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#101010]"
            >
              Analytics &amp; Reporting
            </h2>
            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-[#52524E]">
              Track submissions, administrator activity, publishing volume, and
              notification delivery using only real database records. No private
              student contact information appears in aggregated views.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav aria-label="Date range" className="flex border border-[#101010]/15 bg-white">
              {RANGES.map((r) => (
                <Link
                  key={r.id}
                  href={`${baseHref}?range=${r.id}`}
                  className={`inline-flex min-h-10 items-center px-3 text-xs font-semibold transition-colors ${
                    data.range === r.id
                      ? "bg-[#101010] text-white"
                      : "text-[#52524E] hover:bg-[#F4F4F0] hover:text-[#101010]"
                  }`}
                >
                  {r.label}
                </Link>
              ))}
            </nav>

            {isLive && (
              <a
                href={`/admin/analytics/export?range=${data.range}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-[#FFD400] px-4 text-xs font-bold text-[#101010] hover:bg-[#101010] hover:text-white"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Export CSV</span>
              </a>
            )}
          </div>
        </div>
      </motion.section>

      {/* KPI Strip */}
      <motion.section
        {...reveal(0.05)}
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpis.map((item) => {
          const hasVal = isLive && item.value !== null;
          return (
            <article key={item.label} className="bg-white p-5 sm:p-6">
              <p className="text-xs font-semibold text-[#52524E]">{item.label}</p>
              <p
                className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
                  hasVal ? "text-[#101010]" : "text-[#101010]/30"
                }`}
              >
                {hasVal ? `${item.value!.toLocaleString("en-GB")}${item.suffix ?? ""}` : "—"}
              </p>
              <p className="mt-2 text-xs text-[#52524E]">{item.note}</p>
            </article>
          );
        })}
      </motion.section>

      {!isLive ? (
        <ContentEmptyState
          icon={data.state === "restricted" ? Lock : data.state === "unavailable" ? AlertCircle : Database}
          eyebrow={
            data.state === "restricted" ? "Permission required" : "Backend not connected"
          }
          title={
            data.state === "restricted"
              ? "Analytics access restricted"
              : "No live analytics data connected"
          }
          description={data.message}
          secondaryNote="Required permission: analytics.view · Content view counts and YouTube engagement metrics require a dedicated YouTube Analytics API integration."
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <TrendBarChart
              title="Submissions over time"
              subtitle={`Daily incoming submissions (${data.range})`}
              points={data.submissionTrend}
              barColor="#101010"
            />
            <TrendBarChart
              title="Notification deliveries over time"
              subtitle={`Daily outbound records (${data.range})`}
              points={data.notificationTrend}
              barColor="#FFD400"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <BreakdownList
              title="Submissions by type"
              entries={data.submissionsByType}
            />
            <BreakdownList
              title="Submissions by status"
              entries={data.submissionsByStatus}
            />
          </div>
        </div>
      )}

      {/* Honest Data Source & YouTube Analytics Note */}
      <section className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 text-xs md:grid-cols-2">
        <div className="bg-white p-5">
          <div className="flex items-center gap-2 font-semibold text-[#101010]">
            <BarChart3 className="h-4 w-4" aria-hidden="true" />
            <span>Content &amp; YouTube performance</span>
          </div>
          <p className="mt-2 leading-relaxed text-[#52524E]">
            View counts, watch time, and engagement rates are not stored in the
            database and no YouTube Analytics API integration is configured. No
            view counts or engagement figures are fabricated here.
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="font-semibold text-[#101010]">Recent audit volume</p>
          <p className="mt-2 leading-relaxed text-[#52524E]">
            {isLive && data.recentAuditCount !== null
              ? `${data.recentAuditCount.toLocaleString("en-GB")} administrative actions recorded in public.admin_audit_logs during the last ${data.range}.`
              : "Connect Supabase with audit log tables to track administrative activity volume alongside submissions."}
          </p>
        </div>
      </section>
    </div>
  );
}
