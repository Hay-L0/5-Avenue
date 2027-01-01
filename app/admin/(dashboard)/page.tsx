import { requireAdmin } from "@/utils/admin/authorization";
import { getAdminOverviewData } from "@/lib/admin/overview-data";
import { AdminOverview } from "@/components/admin/admin-overview";

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  const overviewData = await getAdminOverviewData(admin);

  return (
    <AdminOverview
      roles={admin.roles}
      permissions={admin.permissions}
      data={overviewData}
    />
  );
}
