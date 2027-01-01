import { requireAdminPermission } from "@/utils/admin/authorization";
import { getContentLibraryData } from "@/lib/admin/content-data";
import { getContentPermissionFlags } from "@/lib/admin/content-types";
import { ContentComposer } from "@/components/admin/content/content-composer";

export default async function AdminNewContentPage() {
  const admin = await requireAdminPermission("content.create");
  const library = await getContentLibraryData(admin);
  const permissions = getContentPermissionFlags(admin.permissions);

  return (
    <ContentComposer
      permissions={permissions}
      backendReady={library.state === "live"}
    />
  );
}
