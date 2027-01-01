import { redirect } from "next/navigation";
import { requireAdmin } from "@/utils/admin/authorization";
import { getCommunityDetailData } from "@/lib/admin/community-data";
import { getCommunityPermissionFlags } from "@/lib/admin/community-types";
import { CommunityDetail } from "@/components/admin/community/community-detail";

export default async function AdminCommunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const permissions = getCommunityPermissionFlags(admin.permissions);

  if (!permissions.canView) {
    redirect("/admin/login?error=access_denied");
  }

  const { id } = await params;
  const data = await getCommunityDetailData(admin, id);

  return <CommunityDetail data={data} permissions={permissions} />;
}
