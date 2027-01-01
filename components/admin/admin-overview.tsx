"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { IconArrowUpRight, IconClock, IconLock, IconLogin, IconNote } from "@/components/icons";

import type { AdminOverviewData } from "@/lib/admin/overview-data";
import {
  formatRoleLabel,
  hasAdminPermission,
  managementShortcuts,
} from "@/lib/admin/navigation";

type AdminOverviewProps = {
  roles?: string[];
  permissions?: string[];
  data: AdminOverviewData;
};

function formatTimestamp(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function AdminOverview({
  roles = [],
  permissions = [],
  data,
}: AdminOverviewProps) {
  const shouldReduceMotion = useReducedMotion();
  const hasSession = roles.length > 0;
  const hasFullAccess = permissions.includes("*");

  const reveal = (delay = 0) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.34,
      delay: shouldReduceMotion ? 0 : delay,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  });

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* A. Editorial Welcome Masthead */}
      <motion.section
        {...reveal(0)}
        aria-labelledby="overview-heading"
        className="border-b border-[#101010]/15 pb-7 sm:pb-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#52524E]">
              <span>Campus media operations</span>
              <span aria-hidden="true" className="text-[#101010]/30">
                ·
              </span>
              <span className="font-[family-name:var(--font-admin-mono)] tabular-nums">
                {data.generatedDateLabel}
              </span>
            </p>

            <h2
              id="overview-heading"
              className="mt-3 text-balance font-[family-name:var(--font-admin-display)] text-[clamp(2rem,3.6vw,3.15rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#101010]"
            >
              Operations Desk
            </h2>

            <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.6] text-[#52524E]">
              Coordinate digital programming, incoming submissions, student
              participation, and administrator access for The 5th Avenue from
              one central workspace.
            </p>

            {data.isPreviewMode && (
              <p className="mt-3 text-xs leading-relaxed text-[#52524E]">
                <strong className="font-semibold text-[#101010]">
                  UI preview mode
                </strong>
                <span aria-hidden="true" className="mx-1.5 text-[#101010]/30">
                  ·
                </span>
                No live Supabase session detected. Metrics and activity reflect
                empty awaiting-integration states rather than sample data.
              </p>
            )}
          </div>

          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-end lg:flex-col lg:items-end">
            {/* Restrained editorial broadcast-bar SVG motif */}
            <svg
              aria-hidden="true"
              width="124"
              height="36"
              viewBox="0 0 124 36"
              className="hidden shrink-0 lg:block"
              fill="none"
            >
              <rect x="0" y="20" width="8" height="16" fill="#101010" />
              <rect x="14" y="10" width="8" height="26" fill="#101010" />
              <rect x="28" y="0" width="8" height="36" fill="#FFD400" />
              <rect x="42" y="14" width="8" height="22" fill="#101010" />
              <rect x="56" y="6" width="8" height="30" fill="#101010" />
              <rect x="70" y="18" width="8" height="18" fill="#101010" opacity="0.35" />
              <rect x="84" y="12" width="8" height="24" fill="#FFD400" />
              <rect x="98" y="22" width="8" height="14" fill="#101010" opacity="0.22" />
              <rect x="112" y="26" width="12" height="10" fill="#101010" />
            </svg>

            <div className="flex flex-wrap items-center gap-3">
              {hasSession ? (
                <Link
                  href="/"
                  className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm bg-[#101010] px-5 py-2.5 text-xs font-semibold tracking-[0.04em] text-white transition-colors duration-150 hover:bg-[#FFD400] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] sm:min-h-10"
                >
                  <span>View public site</span>
                  <IconArrowUpRight size={16} className="shrink-0" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/admin/login"
                    className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm bg-[#FFD400] px-5 py-2.5 text-xs font-bold tracking-[0.03em] text-[#101010] transition-colors duration-150 hover:bg-[#101010] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] sm:min-h-10"
                  >
                    <IconLogin size={16} className="shrink-0" />
                    <span>Admin sign in</span>
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm border border-[#101010]/20 bg-white px-5 py-2.5 text-xs font-semibold tracking-[0.03em] text-[#101010] transition-colors duration-150 hover:border-[#101010] hover:bg-[#101010] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] sm:min-h-10"
                  >
                    <span>Public site</span>
                    <IconArrowUpRight size={16} className="shrink-0" />
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* B. Operational Summary */}
      <motion.section
        {...reveal(0.06)}
        aria-labelledby="summary-heading"
        className="space-y-4"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3
            id="summary-heading"
            className="font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010]"
          >
            Operational Summary
          </h3>
          <p className="text-xs text-[#52524E]">
            Live database counts where supported; unavailable sources shown explicitly
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 sm:grid-cols-2 xl:grid-cols-4">
          {data.metrics.map((metric) => {
            const isLive = metric.state === "live" && metric.value !== null;

            return (
              <article
                key={metric.id}
                className="flex min-h-[148px] flex-col justify-between bg-white p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-xs font-semibold text-[#52524E]">
                    {metric.label}
                  </h4>
                  <span
                    className={`shrink-0 whitespace-nowrap font-[family-name:var(--font-admin-mono)] text-[10px] font-medium ${
                      isLive ? "text-[#101010]" : "text-[#52524E]/80"
                    }`}
                  >
                    {metric.sourceLabel}
                  </span>
                </div>

                <div className="mt-5">
                  <p
                    className={`font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tracking-tight tabular-nums sm:text-[2.5rem] ${
                      isLive ? "text-[#101010]" : "text-[#101010]/30"
                    }`}
                  >
                    {isLive ? metric.value!.toLocaleString("en-GB") : "—"}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#52524E]">
                    {metric.note}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </motion.section>

      {/* C. Management Shortcuts */}
      <motion.section
        {...reveal(0.12)}
        aria-labelledby="shortcuts-heading"
        className="space-y-4"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3
            id="shortcuts-heading"
            className="font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010]"
          >
            Management Shortcuts
          </h3>
          <p className="text-xs text-[#52524E]">
            Active and planned platform modules mapped to existing role permissions
          </p>
        </div>

        <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 md:grid-cols-2 xl:grid-cols-3">
          {managementShortcuts.map((shortcut) => {
            const Icon = shortcut.icon;
            const authorized = hasSession
              ? hasAdminPermission(permissions, shortcut.requiredPermission) ||
                (shortcut.id === "inbox" &&
                  (hasAdminPermission(permissions, "submissions.moderate") ||
                    hasAdminPermission(permissions, "submissions.manage"))) ||
                (shortcut.id === "participation" &&
                  hasAdminPermission(permissions, "submissions.manage")) ||
                (shortcut.id === "community" &&
                  (hasAdminPermission(permissions, "submissions.view") ||
                    hasAdminPermission(permissions, "submissions.manage"))) ||
                (shortcut.id === "administrators" &&
                  (hasAdminPermission(permissions, "admins.manage") ||
                    hasAdminPermission(permissions, "admins.invite")))
              : false;

            const accessLabel = !hasSession
              ? "Sign in required"
              : authorized
              ? "Authorized"
              : "Role restricted";

            const targetHref =
              data.isPreviewMode && shortcut.href.startsWith("/admin")
                ? shortcut.href.replace(/^\/admin(?=\/|$)/, "/admin/preview")
                : shortcut.href;

            const cardContent = (
              <>
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-[#52524E]">
                      <span className="font-[family-name:var(--font-admin-mono)] font-medium text-[#101010] tabular-nums">
                        {shortcut.index}.
                      </span>
                      <span aria-hidden="true" className="text-[#101010]/25">
                        ·
                      </span>
                      <span className="truncate font-medium">
                        {accessLabel}
                      </span>
                    </div>

                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-[#F4F4F0] text-[#101010] transition-colors duration-150 group-hover:bg-[#FFD400]">
                      <Icon size={17} />
                    </span>
                  </div>

                  <h4 className="mt-4 font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010]">
                    {shortcut.title}
                  </h4>

                  <p className="mt-2 text-[13.5px] leading-[1.55] text-[#52524E]">
                    {shortcut.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#101010]/10 pt-3.5 text-[11px] text-[#52524E]">
                  <span className="truncate font-[family-name:var(--font-admin-mono)]">
                    {shortcut.destinationNote}
                  </span>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-medium ${
                      shortcut.implemented
                        ? "text-[#101010]"
                        : "text-[#101010]/65"
                    }`}
                  >
                    {shortcut.implemented ? (<><span>Open module</span><IconArrowUpRight size={14} className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></>) : (<><IconClock size={14} /><span>Planned</span></>)}
                  </span>
                </div>
              </>
            );

            if (shortcut.implemented) {
              return (
                <Link
                  key={shortcut.id}
                  href={targetHref}
                  className="group flex min-h-[188px] flex-col justify-between bg-white p-5 transition-colors duration-150 hover:bg-[#FAF9F3] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FFD400] sm:p-6"
                >
                  {cardContent}
                </Link>
              );
            }

            return (
              <article
                key={shortcut.id}
                className="group flex min-h-[188px] flex-col justify-between bg-white p-5 transition-colors duration-150 hover:bg-[#FAF9F3] sm:p-6"
              >
                {cardContent}
              </article>
            );
          })}
        </div>
      </motion.section>

      {/* D. Activity & Operational Attention */}
      <motion.section
        {...reveal(0.18)}
        aria-label="Activity and operational attention"
        className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-12 xl:gap-8"
      >
        {/* Recent Administrative Activity */}
        <div className="flex flex-col border border-[#101010]/12 bg-white xl:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#101010]/10 px-5 py-4 sm:px-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010]">
              Recent Administrative Activity
            </h3>
            <span className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E]">
              public.admin_audit_logs
            </span>
          </div>

          <div className="flex-1">
            {data.activityState === "live" && data.recentActivity.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[460px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#101010]/10 bg-[#F4F4F0]/60 text-[11px] font-semibold text-[#52524E]">
                      <th className="px-5 py-2.5 sm:px-6">Action</th>
                      <th className="px-4 py-2.5">Entity</th>
                      <th className="px-5 py-2.5 text-right sm:px-6">Recorded</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#101010]/10">
                    {data.recentActivity.map((entry) => (
                      <tr
                        key={entry.id}
                        className="transition-colors hover:bg-[#FAF9F3]"
                      >
                        <td className="px-5 py-3 font-medium text-[#101010] sm:px-6">
                          {entry.action.replaceAll("_", " ")}
                        </td>
                        <td className="px-4 py-3 font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E]">
                          {entry.entityType}
                        </td>
                        <td className="px-5 py-3 text-right font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E] tabular-nums sm:px-6">
                          {formatTimestamp(entry.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex h-full min-h-[220px] flex-col items-start justify-center px-5 py-10 sm:px-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-[#F4F4F0] text-[#101010]">
                  {data.activityState === "restricted" ? <IconLock size={18} /> : <IconNote size={18} />}
                </span>

                <h4 className="mt-4 text-sm font-bold text-[#101010]">
                  {data.activityState === "live"
                    ? "No administrative activity recorded yet"
                    : data.activityState === "restricted"
                    ? "Audit log restricted by role"
                    : data.activityState === "unavailable"
                    ? "Audit log currently unavailable"
                    : "Awaiting live audit log connection"}
                </h4>

                <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-[#52524E]">
                  {data.activityState === "live"
                    ? "Role changes, invitations, and platform actions will appear here automatically as administrators use the portal."
                    : data.activityState === "restricted"
                    ? "Your assigned role does not include the audit.view permission required to inspect administrative logs."
                    : data.activityState === "unavailable"
                    ? "The audit log query did not return data. Verify database connectivity and permissions."
                    : "Connect Supabase environment variables and sign in with an account holding audit.view to view real administrative history."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Operational Readiness & Session Access */}
        <div className="flex flex-col border border-[#101010]/12 bg-white xl:col-span-5">
          {/* Attention / Integration Readiness */}
          <div className="border-b border-[#101010]/10 px-5 py-4 sm:px-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010]">
              Operational Attention
            </h3>
          </div>

          <ul className="divide-y divide-[#101010]/10">
            {data.modules.map((mod) => (
              <li
                key={mod.id}
                className="flex items-start justify-between gap-4 px-5 py-3.5 sm:px-6"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-[#101010]">
                    {mod.label}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#52524E]">
                    {mod.detail}
                  </p>
                </div>
                <span
                  className={`shrink-0 whitespace-nowrap pt-0.5 font-[family-name:var(--font-admin-mono)] text-[11px] font-medium ${
                    mod.ready ? "text-[#101010]" : "text-[#52524E]"
                  }`}
                >
                  {mod.stateLabel}
                </span>
              </li>
            ))}
          </ul>

          {/* Session Access Summary */}
          <div className="mt-auto border-t border-[#101010]/10 bg-[#F4F4F0]/65 px-5 py-4 sm:px-6">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-xs font-semibold text-[#101010]">
                Session Access
              </p>
              {!hasSession && (
                <Link
                  href="/admin/login"
                  className="whitespace-nowrap text-xs font-semibold text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4 hover:decoration-[#101010]"
                >
                  Go to sign in
                </Link>
              )}
            </div>

            {hasSession ? (
              <div className="mt-2 space-y-1 text-xs text-[#52524E]">
                <p>
                  Roles:{" "}
                  <span className="font-medium text-[#101010]">
                    {roles.map(formatRoleLabel).join(" · ")}
                  </span>
                </p>
                <p className="font-[family-name:var(--font-admin-mono)] text-[11px] tabular-nums">
                  {hasFullAccess
                    ? "Permissions: Full platform access (*)"
                    : `Permissions: ${permissions.length} assigned`}
                </p>
              </div>
            ) : (
              <p className="mt-1.5 text-xs leading-relaxed text-[#52524E]">
                No authenticated administrator session is active. Sign in via
                the admin portal to load role-scoped metrics and activity.
              </p>
            )}
          </div>
        </div>
      </motion.section>
    </div>
  );
}
