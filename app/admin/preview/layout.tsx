import { notFound } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default function AdminPreviewLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Strictly disable the UI preview route whenever Supabase auth is configured
  // so it can never be exposed alongside a live production deployment.
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    notFound();
  }

  return (
    <AdminShell pageTitle="Overview" isPreviewMode={true} hasSession={false}>
      {children}
    </AdminShell>
  );
}
