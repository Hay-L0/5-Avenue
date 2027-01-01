import { requireAdminPermission } from "@/utils/admin/authorization";
import { getContentLibraryData } from "@/lib/admin/content-data";
import { getContentPermissionFlags } from "@/lib/admin/content-types";
import { ContentLibrary } from "@/components/admin/content/content-library";

export default async function AdminContentPage() {
  const admin = await requireAdminPermission("content.view");
  const data = await getContentLibraryData(admin);
  const permissions = getContentPermissionFlags(admin.permissions);

  return <ContentLibrary data={data} permissions={permissions} />;
}
