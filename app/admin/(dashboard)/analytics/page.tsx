import { requireAdminPermission } from "@/utils/admin/authorization";
import {
  getAnalyticsPageData,
  parseAnalyticsRange,
} from "@/lib/admin/analytics-data";
import { AnalyticsWorkspace } from "@/components/admin/analytics/analytics-workspace";

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const admin = await requireAdminPermission("analytics.view");
  const params = await searchParams;
  const range = parseAnalyticsRange(params.range);
  const data = await getAnalyticsPageData(admin, range);

  return <AnalyticsWorkspace data={data} />;
}
