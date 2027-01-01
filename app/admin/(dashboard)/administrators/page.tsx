import { redirect } from "next/navigation";
import { requireAdmin } from "@/utils/admin/authorization";
import { getAdministratorsPageData } from "@/lib/admin/administrators-data";
import { getAdministratorsPermissionFlags } from "@/lib/admin/administrators-types";
import { AdministratorsWorkspace } from "@/components/admin/administrators/administrators-workspace";

export default async function AdminAdministratorsPage() {
  const admin = await requireAdmin();
  const permissions = getAdministratorsPermissionFlags(
    admin.roles,
    admin.permissions
  );

  if (!permissions.canView) {
    redirect("/admin/login?error=access_denied");
  }

  const data = await getAdministratorsPageData(admin);

  return <AdministratorsWorkspace data={data} permissions={permissions} />;
}
