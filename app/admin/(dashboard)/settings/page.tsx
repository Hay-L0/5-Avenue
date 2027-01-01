import { requireAdminPermission } from "@/utils/admin/authorization";
import { getSettingsPageData } from "@/lib/admin/settings-data";
import { SettingsWorkspace } from "@/components/admin/settings/settings-workspace";

export default async function AdminSettingsPage() {
  const admin = await requireAdminPermission("settings.manage");
  const data = await getSettingsPageData(admin);

  return <SettingsWorkspace data={data} />;
}
