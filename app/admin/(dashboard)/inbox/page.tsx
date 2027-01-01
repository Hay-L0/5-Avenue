import { redirect } from "next/navigation";
import { requireAdmin } from "@/utils/admin/authorization";
import { getInboxData } from "@/lib/admin/inbox-data";
import { getInboxPermissionFlags } from "@/lib/admin/inbox-types";
import { InboxWorkspace } from "@/components/admin/inbox/inbox-workspace";

export default async function AdminInboxPage() {
  const admin = await requireAdmin();
  const permissions = getInboxPermissionFlags(admin.permissions);

  if (
    !permissions.canViewAll &&
    !permissions.canManage &&
    !permissions.canModerateCommunity
  ) {
    redirect("/admin/login?error=access_denied");
  }

  const data = await getInboxData(admin);

  return <InboxWorkspace data={data} permissions={permissions} />;
}
