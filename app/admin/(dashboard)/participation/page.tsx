import { redirect } from "next/navigation";
import { requireAdmin } from "@/utils/admin/authorization";
import { getParticipationListData } from "@/lib/admin/participation-data";
import { getParticipationPermissionFlags } from "@/lib/admin/participation-types";
import { ParticipationOverview } from "@/components/admin/participation/participation-overview";

export default async function AdminParticipationPage() {
  const admin = await requireAdmin();
  const permissions = getParticipationPermissionFlags(admin.permissions);

  if (!permissions.canView) {
    redirect("/admin/login?error=access_denied");
  }

  const data = await getParticipationListData(admin);

  return <ParticipationOverview data={data} permissions={permissions} />;
}
