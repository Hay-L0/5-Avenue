import { notFound } from "next/navigation";
import { getInboxData } from "@/lib/admin/inbox-data";
import { getInboxPermissionFlags } from "@/lib/admin/inbox-types";
import { InboxWorkspace } from "@/components/admin/inbox/inbox-workspace";

export const dynamic = "force-dynamic";

export default async function AdminPreviewInboxPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const data = await getInboxData(null, { preview: true });
  const permissions = getInboxPermissionFlags([]);

  return (
    <InboxWorkspace
      data={data}
      permissions={permissions}
      isPreviewMode={true}
    />
  );
}
