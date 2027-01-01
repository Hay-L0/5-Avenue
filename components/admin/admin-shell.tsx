"use client";

import { useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";

import { adminFontVariables } from "@/lib/admin/fonts";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PageIntro } from "@/components/motion/page-intro";

type AdminShellProps = {
  children: ReactNode;
  pageTitle?: string;
  roles?: string[];
  permissions?: string[];
  isPreviewMode?: boolean;
  hasSession?: boolean;
};

export function AdminShell({
  children,
  pageTitle = "Overview",
  roles = [],
  permissions = [],
  isPreviewMode = false,
  hasSession = false,
}: AdminShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const hasFullAccess = permissions.includes("*");

  const normalizedPath = pathname.replace(/^\/admin\/preview(?=\/|$)/, "/admin");
  const resolvedPageTitle =
    normalizedPath === "/admin"
      ? "Overview"
      : normalizedPath === "/admin/content/new"
      ? "Create Content"
      : normalizedPath.startsWith("/admin/content/")
      ? "Edit Content"
      : normalizedPath === "/admin/content"
      ? "Content Management"
      : normalizedPath === "/admin/inbox" ||
        normalizedPath.startsWith("/admin/inbox/")
      ? "Avenue Inbox"
      : normalizedPath.startsWith("/admin/participation/")
      ? "Application Review"
      : normalizedPath === "/admin/participation"
      ? "Student Participation"
      : normalizedPath.startsWith("/admin/community/")
      ? "Contribution Review"
      : normalizedPath === "/admin/community"
      ? "Community Management"
      : normalizedPath === "/admin/administrators"
      ? "Administrators"
      : normalizedPath === "/admin/roles"
      ? "Roles & Permissions"
      : normalizedPath === "/admin/notifications"
      ? "Notifications"
      : normalizedPath === "/admin/analytics"
      ? "Analytics & Reporting"
      : normalizedPath === "/admin/audit" ||
        normalizedPath === "/admin/audit-log"
      ? "Audit Log"
      : normalizedPath === "/admin/settings"
      ? "Settings"
      : pageTitle;

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delay={150}>
        {/* -mt-16 offsets the public site's global body padding-top: 64px without touching app/globals.css */}
        <div
          className={`${adminFontVariables} -mt-16 min-h-screen overflow-x-clip bg-[#F4F4F0] font-[family-name:var(--font-admin-body)] text-[#101010] antialiased`}
        >
          {/* Desktop Expanded Sidebar (1024px+) */}
          <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-white/10 lg:block">
            <AdminSidebar
              isPreviewMode={isPreviewMode}
              hasSession={hasSession}
            />
          </aside>

          {/* Tablet Compact Icon Rail (768px - 1023px) */}
          <aside className="fixed inset-y-0 left-0 z-40 hidden w-[72px] border-r border-white/10 md:block lg:hidden">
            <AdminSidebar
              isPreviewMode={isPreviewMode}
              hasSession={hasSession}
              compact
            />
          </aside>

          {/* Mobile Collapsible Drawer (< 768px) */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetContent
              side="left"
              showCloseButton={true}
              className="w-[min(296px,86vw)] border-r border-white/10 bg-[#101010] p-0 text-white sm:max-w-[296px] [&_[data-slot=sheet-close]]:bg-white/10 [&_[data-slot=sheet-close]]:text-white [&_[data-slot=sheet-close]]:hover:bg-[#FFD400] [&_[data-slot=sheet-close]]:hover:text-[#101010]"
            >
              <SheetTitle className="sr-only">
                Administration Navigation
              </SheetTitle>
              <SheetDescription className="sr-only">
                Navigate across The 5th Avenue administrative workspace.
              </SheetDescription>
              <AdminSidebar
                isPreviewMode={isPreviewMode}
                hasSession={hasSession}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </SheetContent>
          </Sheet>

          {/* Main Layout Column */}
          <div className="flex min-h-screen flex-col md:pl-[72px] lg:pl-[264px]">
            <AdminHeader
              pageTitle={resolvedPageTitle}
              roles={roles}
              permissionCount={permissions.length}
              hasFullAccess={hasFullAccess}
              isPreviewMode={isPreviewMode}
              hasSession={hasSession}
              onOpenMobileMenu={() => setMobileMenuOpen(true)}
            />

            <main className="flex-1">
              <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
                <PageIntro variant="admin">{children}</PageIntro>
              </div>
            </main>
          </div>
        </div>
      </TooltipProvider>
    </MotionConfig>
  );
}
