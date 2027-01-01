import { notFound } from "next/navigation";
import { getAdminOverviewData } from "@/lib/admin/overview-data";
import { AdminOverview } from "@/components/admin/admin-overview";

export const dynamic = "force-dynamic";

export default async function AdminPreviewPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const overviewData = await getAdminOverviewData(null, { preview: true });

  return <AdminOverview data={overviewData} />;
}
