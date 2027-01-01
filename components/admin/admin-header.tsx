"use client";

import Link from "next/link";
import { IconArrowUpRight, IconChevronDown, IconLogin, IconLogout, IconMenu, IconShield } from "@/components/icons";

import { logoutAction } from "@/app/admin/actions";
import { formatRoleLabel } from "@/lib/admin/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type AdminHeaderProps = {
  pageTitle: string;
  breadcrumbSection?: string;
  roles?: string[];
  permissionCount?: number;
  hasFullAccess?: boolean;
  isPreviewMode?: boolean;
  hasSession?: boolean;
  onOpenMobileMenu: () => void;
};

export function AdminHeader({
  pageTitle,
  breadcrumbSection = "The 5th Avenue",
  roles = [],
  permissionCount = 0,
  hasFullAccess = false,
  isPreviewMode = false,
  hasSession = false,
  onOpenMobileMenu,
}: AdminHeaderProps) {
  const formattedRoles =
    roles.length > 0 ? roles.map(formatRoleLabel) : [];

  const primaryRoleLabel =
    formattedRoles.length > 0
      ? formattedRoles.join(" · ")
      : isPreviewMode
      ? "Preview mode"
      : "No session";

  const avatarMonogram =
    formattedRoles.length > 0
      ? formattedRoles[0]
          .split(" ")
          .map((part) => part.charAt(0))
          .slice(0, 2)
          .join("")
          .toUpperCase()
      : "5A";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#101010]/10 bg-white px-4 sm:h-[72px] sm:px-6 lg:px-10">
      {/* Left: Mobile Trigger + Breadcrumb & Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-[#101010]/15 bg-white text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#F4F4F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] md:hidden"
        >
          <IconMenu size={20} />
        </button>

        <div className="min-w-0">
          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1.5 text-[11px] font-medium text-[#52524E] sm:flex"
          >
            <span className="truncate whitespace-nowrap">{breadcrumbSection}</span>
            <span aria-hidden="true" className="text-[#101010]/25">
              /
            </span>
            <span className="truncate whitespace-nowrap text-[#101010]">
              {pageTitle}
            </span>
          </nav>

          <h1 className="truncate font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010] sm:text-xl sm:leading-tight">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right: Account Area (No fake notifications or invented names) */}
      <div className="flex shrink-0 items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Administrator account menu"
            className="group flex min-h-11 items-center gap-3 rounded-sm px-2 py-1 text-left transition-colors hover:bg-[#F4F4F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] sm:min-h-10 sm:px-2.5"
          >
            <div className="hidden min-w-0 text-right sm:block">
              <p className="truncate whitespace-nowrap text-[13px] font-semibold leading-tight text-[#101010]">
                {hasSession ? "Administrator" : "Frontend Preview"}
              </p>
              <p className="mt-0.5 max-w-[200px] truncate whitespace-nowrap text-[11px] text-[#52524E]">
                {primaryRoleLabel}
              </p>
            </div>

            <span
              aria-hidden="true"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-sm font-[family-name:var(--font-admin-display)] text-xs font-extrabold tracking-tight ${
                hasSession
                  ? "bg-[#FFD400] text-[#101010]"
                  : "border border-[#101010]/20 bg-[#F4F4F0] text-[#101010]"
              }`}
            >
              {avatarMonogram}
            </span>

            <IconChevronDown size={16} className="hidden shrink-0 text-[#52524E] transition-transform duration-150 group-data-popup-open:rotate-180 sm:block" />
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-64 rounded-sm border border-[#101010]/12 bg-white p-1.5 text-[#101010] shadow-lg ring-0"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-3 py-2 text-xs text-[#52524E]">
                {hasSession ? (
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5 font-semibold text-[#101010]">
                      <IconShield size={14} />
                      Active session
                    </p>
                    <p className="text-[11px] text-[#52524E]">
                      {primaryRoleLabel}
                    </p>
                    <p className="font-[family-name:var(--font-admin-mono)] text-[10px] text-[#52524E] tabular-nums">
                      {hasFullAccess
                        ? "Unrestricted permissions (*)"
                        : `${permissionCount} assigned permission${
                            permissionCount === 1 ? "" : "s"
                          }`}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="font-semibold text-[#101010]">
                      No active session
                    </p>
                    <p className="text-[11px] leading-relaxed text-[#52524E]">
                      Previewing dashboard shell without live Supabase credentials.
                    </p>
                  </div>
                )}
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="my-1 bg-[#101010]/10" />

            <DropdownMenuItem
              className="min-h-10 cursor-pointer rounded-sm px-3 text-[13px] font-medium text-[#101010] focus:bg-[#F4F4F0] focus:text-[#101010]"
              render={
                <Link href="/" className="flex w-full items-center justify-between">
                  <span>View public site</span>
                  <IconArrowUpRight size={16} className="text-[#52524E]" />
                </Link>
              }
            />

            <DropdownMenuSeparator className="my-1 bg-[#101010]/10" />

            {hasSession ? (
              <form action={logoutAction} className="w-full">
                <button
                  type="submit"
                  className="flex min-h-10 w-full items-center justify-between rounded-sm px-3 text-left text-[13px] font-medium text-[#101010] transition-colors hover:bg-[#FFD400] focus-visible:outline-2 focus-visible:outline-[#FFD400]"
                >
                  <span>Sign out</span>
                  <IconLogout size={16} />
                </button>
              </form>
            ) : (
              <DropdownMenuItem
                className="min-h-10 cursor-pointer rounded-sm px-3 text-[13px] font-semibold text-[#101010] focus:bg-[#FFD400] focus:text-[#101010]"
                render={
                  <Link
                    href="/admin/login"
                    className="flex w-full items-center justify-between"
                  >
                    <span>Admin sign in</span>
                    <IconLogin size={16} />
                  </Link>
                }
              />
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
