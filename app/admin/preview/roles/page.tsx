import { notFound } from "next/navigation";
import { getRolesPageData } from "@/lib/admin/roles-data";
import { getRolesPermissionFlags } from "@/lib/admin/roles-types";
import { RolesWorkspace } from "@/components/admin/roles/roles-workspace";

export const dynamic = "force-dynamic";

export default async function AdminPreviewRolesPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const data = await getRolesPageData(null, { preview: true });
  const permissions = getRolesPermissionFlags([], []);

  return (
    <RolesWorkspace
      data={data}
      permissions={permissions}
      isPreviewMode={true}
    />
  );
}
