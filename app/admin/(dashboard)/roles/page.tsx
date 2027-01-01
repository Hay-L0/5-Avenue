import { redirect } from "next/navigation";
import { requireAdmin } from "@/utils/admin/authorization";
import { getRolesPageData } from "@/lib/admin/roles-data";
import { getRolesPermissionFlags } from "@/lib/admin/roles-types";
import { RolesWorkspace } from "@/components/admin/roles/roles-workspace";

export default async function AdminRolesPage() {
  const admin = await requireAdmin();
  const permissions = getRolesPermissionFlags(admin.roles, admin.permissions);

  if (!permissions.canView) {
    redirect("/admin/login?error=access_denied");
  }

  const data = await getRolesPageData(admin);

  return <RolesWorkspace data={data} permissions={permissions} />;
}
