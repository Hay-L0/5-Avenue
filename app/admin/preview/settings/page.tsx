import { notFound } from "next/navigation";
import { getSettingsPageData } from "@/lib/admin/settings-data";
import { SettingsWorkspace } from "@/components/admin/settings/settings-workspace";

export const dynamic = "force-dynamic";

export default async function AdminPreviewSettingsPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const data = await getSettingsPageData(null, { preview: true });

  return <SettingsWorkspace data={data} />;
}
