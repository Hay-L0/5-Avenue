import { requireAdminPermission } from "@/utils/admin/authorization";
import { getNotificationsPageData } from "@/lib/admin/notifications-data";
import { NotificationsWorkspace } from "@/components/admin/notifications/notifications-workspace";

export default async function AdminNotificationsPage() {
  const admin = await requireAdminPermission("notifications.view");
  const data = await getNotificationsPageData(admin);

  return <NotificationsWorkspace data={data} />;
}
