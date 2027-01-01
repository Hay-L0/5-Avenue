import { notFound } from "next/navigation";
import { getContentLibraryData } from "@/lib/admin/content-data";
import { getContentPermissionFlags } from "@/lib/admin/content-types";
import { ContentLibrary } from "@/components/admin/content/content-library";

export const dynamic = "force-dynamic";

export default async function AdminPreviewContentPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const data = await getContentLibraryData(null, { preview: true });
  const permissions = getContentPermissionFlags([]);

  return (
    <ContentLibrary
      data={data}
      permissions={permissions}
      isPreviewMode={true}
    />
  );
}
