import { redirect } from "next/navigation";
import { requireAdmin } from "@/utils/admin/authorization";
import { getCommunityListData } from "@/lib/admin/community-data";
import { getCommunityPermissionFlags } from "@/lib/admin/community-types";
import { CommunityOverview } from "@/components/admin/community/community-overview";

export default async function AdminCommunityPage() {
  const admin = await requireAdmin();
  const permissions = getCommunityPermissionFlags(admin.permissions);

  if (!permissions.canView) {
    redirect("/admin/login?error=access_denied");
  }

  const data = await getCommunityListData(admin);

  return <CommunityOverview data={data} permissions={permissions} />;
}
