import { requireAdminPermission } from "@/utils/admin/authorization";
import { getAuditPageData } from "@/lib/admin/audit-data";
import { AuditWorkspace } from "@/components/admin/audit/audit-workspace";

export default async function AdminAuditPage() {
  const admin = await requireAdminPermission("audit.view");
  const data = await getAuditPageData(admin);

  return <AuditWorkspace data={data} />;
}
