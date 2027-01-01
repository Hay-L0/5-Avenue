import { notFound } from "next/navigation";
import { getAuditPageData } from "@/lib/admin/audit-data";
import { AuditWorkspace } from "@/components/admin/audit/audit-workspace";

export const dynamic = "force-dynamic";

export default async function AdminPreviewAuditPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const data = await getAuditPageData(null, { preview: true });

  return <AuditWorkspace data={data} />;
}
