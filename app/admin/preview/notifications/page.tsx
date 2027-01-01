import { notFound } from "next/navigation";
import { getNotificationsPageData } from "@/lib/admin/notifications-data";
import { NotificationsWorkspace } from "@/components/admin/notifications/notifications-workspace";

export const dynamic = "force-dynamic";

export default async function AdminPreviewNotificationsPage() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  const data = await getNotificationsPageData(null, { preview: true });

  return <NotificationsWorkspace data={data} />;
}
