import { redirect } from "next/navigation";
import { requireAdmin } from "@/utils/admin/authorization";
import { getParticipationDetailData } from "@/lib/admin/participation-data";
import { getParticipationPermissionFlags } from "@/lib/admin/participation-types";
import { ParticipationDetail } from "@/components/admin/participation/participation-detail";

export default async function AdminParticipationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const permissions = getParticipationPermissionFlags(admin.permissions);

  if (!permissions.canView) {
    redirect("/admin/login?error=access_denied");
  }

  const { id } = await params;
  const data = await getParticipationDetailData(admin, id);

  return <ParticipationDetail data={data} permissions={permissions} />;
}
