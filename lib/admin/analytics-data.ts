import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { hasAdminPermission } from "@/lib/admin/navigation";

export type AnalyticsRange = "7d" | "30d" | "90d";

export function parseAnalyticsRange(raw: string | undefined): AnalyticsRange {
  if (raw === "7d" || raw === "30d" || raw === "90d") return raw;
  return "30d";
}

function getRangeDays(range: AnalyticsRange): number {
  if (range === "7d") return 7;
  if (range === "90d") return 90;
  return 30;
}

export type TrendPoint = {
  date: string;
  label: string;
  count: number;
};

export type BreakdownEntry = {
  label: string;
  count: number;
};

export type AnalyticsPageData = {
  state: "live" | "unconfigured" | "restricted" | "unavailable";
  isPreviewMode: boolean;
  range: AnalyticsRange;
  rangeStartIso: string;
  rangeEndIso: string;
  totals: {
    contentTotal: number | null;
    contentPublished: number | null;
    submissionsTotal: number | null;
    submissionsInRange: number | null;
    adminsTotal: number | null;
    adminsActive: number | null;
    adminsInactive: number | null;
    notificationsTotal: number | null;
    notificationsDelivered: number | null;
    notificationsFailed: number | null;
  };
  submissionTrend: TrendPoint[];
  submissionsByType: BreakdownEntry[];
  submissionsByStatus: BreakdownEntry[];
  notificationTrend: TrendPoint[];
  contentTableAvailable: boolean;
  submissionsTableAvailable: boolean;
  notificationsTableAvailable: boolean;
  recentAuditCount: number | null;
  message: string;
};

const EMPTY_TOTALS: AnalyticsPageData["totals"] = {
  contentTotal: null,
  contentPublished: null,
  submissionsTotal: null,
  submissionsInRange: null,
  adminsTotal: null,
  adminsActive: null,
  adminsInactive: null,
  notificationsTotal: null,
  notificationsDelivered: null,
  notificationsFailed: null,
};

function buildDateBuckets(range: AnalyticsRange, end: Date): {
  buckets: Map<string, TrendPoint>;
  start: Date;
} {
  const days = getRangeDays(range);
  const start = new Date(end);
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  const buckets = new Map<string, TrendPoint>();
  const fmt = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });

  for (let i = 0; i < days; i += 1) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, {
      date: key,
      label: fmt.format(d),
      count: 0,
    });
  }

  return { buckets, start };
}

export async function getAnalyticsPageData(
  admin: AdminContext | null,
  range: AnalyticsRange,
  options?: { preview?: boolean }
): Promise<AnalyticsPageData> {
  const now = new Date();
  const { start } = buildDateBuckets(range, now);
  const supabaseConfigured = isSupabaseAdminConfigured();
  const isPreviewMode = Boolean(options?.preview);

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      isPreviewMode,
      range,
      rangeStartIso: start.toISOString(),
      rangeEndIso: now.toISOString(),
      totals: EMPTY_TOTALS,
      submissionTrend: [],
      submissionsByType: [],
      submissionsByStatus: [],
      notificationTrend: [],
      contentTableAvailable: false,
      submissionsTableAvailable: false,
      notificationsTableAvailable: false,
      recentAuditCount: null,
      message: isPreviewMode
        ? "UI preview mode: connect Supabase and sign in with analytics.view to calculate live platform metrics."
        : "Supabase environment variables are not configured.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "analytics.view")) {
    return {
      state: "restricted",
      isPreviewMode,
      range,
      rangeStartIso: start.toISOString(),
      rangeEndIso: now.toISOString(),
      totals: EMPTY_TOTALS,
      submissionTrend: [],
      submissionsByType: [],
      submissionsByStatus: [],
      notificationTrend: [],
      contentTableAvailable: false,
      submissionsTableAvailable: false,
      notificationsTableAvailable: false,
      recentAuditCount: null,
      message: "Your assigned role does not include analytics.view.",
    };
  }

  const adminClient = createAdminClient();
  const rangeStartIso = start.toISOString();

  try {
    const [
      contentTotalRes,
      contentPubRes,
      adminsActiveRes,
      adminsInactiveRes,
      subTotalRes,
      subRangeRes,
      notifRangeRes,
      auditCountRes,
    ] = await Promise.all([
      adminClient.from("content_items").select("id", { count: "exact", head: true }),
      adminClient
        .from("content_items")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
      adminClient
        .from("admin_memberships")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true),
      adminClient
        .from("admin_memberships")
        .select("id", { count: "exact", head: true })
        .eq("is_active", false),
      adminClient.from("submissions").select("id", { count: "exact", head: true }),
      adminClient
        .from("submissions")
        .select("type, status, created_at")
        .gte("created_at", rangeStartIso)
        .limit(5000),
      adminClient
        .from("notification_deliveries")
        .select("status, created_at")
        .gte("created_at", rangeStartIso)
        .limit(5000),
      adminClient
        .from("admin_audit_logs")
        .select("id", { count: "exact", head: true })
        .gte("created_at", rangeStartIso),
    ]);

    const contentTableAvailable = !contentTotalRes.error;
    const submissionsTableAvailable = !subTotalRes.error && !subRangeRes.error;
    const notificationsTableAvailable = !notifRangeRes.error;

    const { buckets: subBuckets } = buildDateBuckets(range, now);
    const { buckets: notifBuckets } = buildDateBuckets(range, now);
    const typeCounts = new Map<string, number>();
    const statusCounts = new Map<string, number>();
    let submissionsInRange = 0;

    if (!subRangeRes.error && Array.isArray(subRangeRes.data)) {
      submissionsInRange = subRangeRes.data.length;
      for (const row of subRangeRes.data as Array<Record<string, unknown>>) {
        const day = String(row.created_at ?? "").slice(0, 10);
        const bucket = subBuckets.get(day);
        if (bucket) bucket.count += 1;

        const t = String(row.type ?? "other");
        typeCounts.set(t, (typeCounts.get(t) ?? 0) + 1);

        const s = String(row.status ?? "unknown");
        statusCounts.set(s, (statusCounts.get(s) ?? 0) + 1);
      }
    }

    let notificationsTotal = 0;
    let notificationsDelivered = 0;
    let notificationsFailed = 0;

    if (!notifRangeRes.error && Array.isArray(notifRangeRes.data)) {
      notificationsTotal = notifRangeRes.data.length;
      for (const row of notifRangeRes.data as Array<Record<string, unknown>>) {
        const day = String(row.created_at ?? "").slice(0, 10);
        const bucket = notifBuckets.get(day);
        if (bucket) bucket.count += 1;

        const st = String(row.status ?? "").toLowerCase();
        if (st.includes("deliver") || st === "sent" || st === "succeeded") {
          notificationsDelivered += 1;
        } else if (st.includes("fail") || st.includes("error")) {
          notificationsFailed += 1;
        }
      }
    }

    const activeCount = !adminsActiveRes.error ? adminsActiveRes.count ?? 0 : null;
    const inactiveCount = !adminsInactiveRes.error ? adminsInactiveRes.count ?? 0 : null;

    return {
      state: "live",
      isPreviewMode,
      range,
      rangeStartIso,
      rangeEndIso: now.toISOString(),
      totals: {
        contentTotal: contentTableAvailable ? contentTotalRes.count ?? 0 : null,
        contentPublished: !contentPubRes.error ? contentPubRes.count ?? 0 : null,
        submissionsTotal: !subTotalRes.error ? subTotalRes.count ?? 0 : null,
        submissionsInRange: submissionsTableAvailable ? submissionsInRange : null,
        adminsTotal:
          activeCount !== null && inactiveCount !== null
            ? activeCount + inactiveCount
            : null,
        adminsActive: activeCount,
        adminsInactive: inactiveCount,
        notificationsTotal: notificationsTableAvailable ? notificationsTotal : null,
        notificationsDelivered: notificationsTableAvailable ? notificationsDelivered : null,
        notificationsFailed: notificationsTableAvailable ? notificationsFailed : null,
      },
      submissionTrend: [...subBuckets.values()],
      submissionsByType: [...typeCounts.entries()]
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count),
      submissionsByStatus: [...statusCounts.entries()]
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count),
      notificationTrend: [...notifBuckets.values()],
      contentTableAvailable,
      submissionsTableAvailable,
      notificationsTableAvailable,
      recentAuditCount:
        !auditCountRes.error && typeof auditCountRes.count === "number"
          ? auditCountRes.count
          : null,
      message: "Live aggregated figures from Supabase.",
    };
  } catch {
    return {
      state: "unavailable",
      isPreviewMode,
      range,
      rangeStartIso,
      rangeEndIso: now.toISOString(),
      totals: EMPTY_TOTALS,
      submissionTrend: [],
      submissionsByType: [],
      submissionsByStatus: [],
      notificationTrend: [],
      contentTableAvailable: false,
      submissionsTableAvailable: false,
      notificationsTableAvailable: false,
      recentAuditCount: null,
      message: "An unexpected error occurred while aggregating analytics.",
    };
  }
}
