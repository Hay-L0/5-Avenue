import { notFound } from "next/navigation";
import { getCommunityListData } from "@/lib/admin/community-data";
import { getCommunityPermissionFlags } from "@/lib/admin/community-types";
import { CommunityOverview } from "@/components/admin/community/community-overview";

export const dynamic = "force-dynamic";

export default async function AdminPreviewCommunityPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const data = await getCommunityListData(null, { preview: true });
  const permissions = getCommunityPermissionFlags([]);

  return (
    <CommunityOverview
      data={data}
      permissions={permissions}
      isPreviewMode={true}
    />
  );
}
