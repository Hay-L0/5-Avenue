import { notFound } from "next/navigation";
import {
  getAnalyticsPageData,
  parseAnalyticsRange,
} from "@/lib/admin/analytics-data";
import { AnalyticsWorkspace } from "@/components/admin/analytics/analytics-workspace";

export const dynamic = "force-dynamic";

export default async function AdminPreviewAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const params = await searchParams;
  const range = parseAnalyticsRange(params.range);
  const data = await getAnalyticsPageData(null, range, { preview: true });

  return <AnalyticsWorkspace data={data} />;
}
