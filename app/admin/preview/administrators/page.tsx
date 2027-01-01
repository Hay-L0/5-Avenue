import { notFound } from "next/navigation";
import { getAdministratorsPageData } from "@/lib/admin/administrators-data";
import { getAdministratorsPermissionFlags } from "@/lib/admin/administrators-types";
import { AdministratorsWorkspace } from "@/components/admin/administrators/administrators-workspace";

export const dynamic = "force-dynamic";

export default async function AdminPreviewAdministratorsPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const data = await getAdministratorsPageData(null, { preview: true });
  const permissions = getAdministratorsPermissionFlags([], []);

  return (
    <AdministratorsWorkspace
      data={data}
      permissions={permissions}
      isPreviewMode={true}
    />
  );
}
