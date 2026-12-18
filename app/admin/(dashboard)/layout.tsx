
import Link from "next/link";

import { requireAdmin } from "@/utils/admin/authorization";
import { logoutAction } from "@/app/admin/actions";

const navigation = [
  {
    label: "Workspace",
    items: [
      { name: "Overview", href: "/admin" },
      { name: "Content", href: "/admin/content" },
      { name: "Shows & Episodes", href: "/admin/shows" },
    ],
  },
  {
    label: "Community",
    items: [
      { name: "Avenue Inbox", href: "/admin/inbox" },
      { name: "Participation", href: "/admin/participation" },
      { name: "Community", href: "/admin/community" },
    ],
  },
  {
    label: "Administration",
    items: [
      { name: "Administrators", href: "/admin/administrators" },
      { name: "Roles & Permissions", href: "/admin/roles" },
      { name: "Notifications", href: "/admin/notifications" },
    ],
  },
  {
    label: "Insights & System",
    items: [
      { name: "Analytics", href: "/admin/analytics" },
      { name: "Audit Log", href: "/admin/audit-log" },
      { name: "Settings", href: "/admin/settings" },
    ],
  },
];

export default async function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-[#101010]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-[#101010] text-white lg:flex">
        <div className="flex h-20 items-center border-b border-white/10 px-6">
          <Link href="/admin" className="text-xl font-black tracking-tight">
            5TH AVENUE
            <span className="ml-2 text-[#FFD400]">ADMIN</span>
          </Link>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
          {navigation.map((section) => (
            <div key={section.label}>
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
                {section.label}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                      item.href === "/admin"
                        ? "bg-[#FFD400] text-[#101010]"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="mb-3 px-2 text-xs text-white/50">
            Signed in as administrator
          </p>

          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full rounded-md border border-white/15 px-3 py-2.5 text-left text-sm font-semibold transition-colors hover:border-[#FFD400] hover:text-[#FFD400]"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between border-b border-black/10 bg-white px-5 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-black/40">
              The 5th Avenue
            </p>
            <h1 className="text-lg font-bold">Administration</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">Administrator</p>
              <p className="text-xs capitalize text-black/50">
                {admin.roles.map((role) => role.replaceAll("_", " ")).join(" · ")}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFD400] text-sm font-black">
              A
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-5rem)] p-5 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
