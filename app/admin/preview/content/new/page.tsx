import { notFound } from "next/navigation";
import { getContentPermissionFlags } from "@/lib/admin/content-types";
import { ContentComposer } from "@/components/admin/content/content-composer";

export const dynamic = "force-dynamic";

export default function AdminPreviewNewContentPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const permissions = getContentPermissionFlags([]);

  return (
    <ContentComposer
      permissions={permissions}
      backendReady={false}
      isPreviewMode={true}
    />
  );
}
