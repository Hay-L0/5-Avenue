import { requireAdmin } from "@/utils/admin/authorization";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const admin = await requireAdmin();

  return (
    <AdminShell
      pageTitle="Overview"
      roles={admin.roles}
      permissions={admin.permissions}
      hasSession={true}
    >
      {children}
    </AdminShell>
  );
}
