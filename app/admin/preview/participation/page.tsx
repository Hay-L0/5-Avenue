import { notFound } from "next/navigation";
import { getParticipationListData } from "@/lib/admin/participation-data";
import { getParticipationPermissionFlags } from "@/lib/admin/participation-types";
import { ParticipationOverview } from "@/components/admin/participation/participation-overview";

export const dynamic = "force-dynamic";

export default async function AdminPreviewParticipationPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const data = await getParticipationListData(null, { preview: true });
  const permissions = getParticipationPermissionFlags([]);

  return (
    <ParticipationOverview
      data={data}
      permissions={permissions}
      isPreviewMode={true}
    />
  );
}
