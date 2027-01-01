import { NextRequest, NextResponse } from "next/server";
import { getAdminContext } from "@/utils/admin/authorization";
import { hasAdminPermission } from "@/lib/admin/navigation";
import {
  getAnalyticsPageData,
  parseAnalyticsRange,
} from "@/lib/admin/analytics-data";

function csvCell(value: string | number | null): string {
  const str = value === null ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(request: NextRequest) {
  const admin = await getAdminContext();
  if (!admin) {
    return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  }

  if (!hasAdminPermission(admin.permissions, "analytics.view")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const range = parseAnalyticsRange(
    request.nextUrl.searchParams.get("range") ?? undefined
  );
  const data = await getAnalyticsPageData(admin, range);

  const lines: string[] = [
    ["Metric", "Value", "Range"].map(csvCell).join(","),
    ["Content Total", data.totals.contentTotal, range].map(csvCell).join(","),
    ["Content Published", data.totals.contentPublished, range].map(csvCell).join(","),
    ["Submissions Total", data.totals.submissionsTotal, "all_time"].map(csvCell).join(","),
    ["Submissions In Range", data.totals.submissionsInRange, range].map(csvCell).join(","),
    ["Admins Active", data.totals.adminsActive, "current"].map(csvCell).join(","),
    ["Admins Inactive", data.totals.adminsInactive, "current"].map(csvCell).join(","),
    ["Notifications Delivered", data.totals.notificationsDelivered, range].map(csvCell).join(","),
    ["Notifications Failed", data.totals.notificationsFailed, range].map(csvCell).join(","),
    ["Audit Events In Range", data.recentAuditCount, range].map(csvCell).join(","),
  ];

  if (data.submissionTrend.length > 0) {
    lines.push("");
    lines.push(["Date", "Submissions", "Range"].map(csvCell).join(","));
    for (const pt of data.submissionTrend) {
      lines.push([pt.date, pt.count, range].map(csvCell).join(","));
    }
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="5th-avenue-analytics-${range}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
