"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconArrowUpRight, IconLogin, IconLogout } from "@/components/icons";

import { adminNavigationGroups } from "@/lib/admin/navigation";
import { logoutAction } from "@/app/admin/actions";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type AdminSidebarProps = {
  isPreviewMode?: boolean;
  hasSession?: boolean;
  compact?: boolean;
  onNavigate?: () => void;
};

export function AdminSidebar({
  isPreviewMode = false,
  hasSession = false,
  compact = false,
  onNavigate,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const mapHref = (href: string) => {
    if (!isPreviewMode) return href;
    if (href === "/admin") return "/admin/preview";
    return href.replace(/^\/admin(?=\/|$)/, "/admin/preview");
  };

  const isRouteActive = (href: string) => {
    if (href === "/admin") {
      return pathname === "/admin" || (isPreviewMode && pathname === "/admin/preview");
    }
    const previewHref = href.replace(/^\/admin(?=\/|$)/, "/admin/preview");
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`) ||
      (isPreviewMode &&
        (pathname === previewHref || pathname.startsWith(`${previewHref}/`)))
    );
  };

  return (
    <div className="flex h-full flex-col bg-[#101010] text-white">
      {/* Brand Lockup */}
      <div
        className={`flex h-16 shrink-0 items-center border-b border-white/10 sm:h-[72px] ${
          compact ? "justify-center px-2" : "px-5"
        }`}
      >
        <Link
          href={isPreviewMode ? "/admin/preview" : "/admin"}
          onClick={onNavigate}
          className="group flex min-w-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFD400]"
          aria-label="The 5th Avenue Administration"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 transition-transform duration-200 group-hover:scale-105">
            <Image
              src="/5th-av.png"
              alt="The 5th Avenue logo"
              width={32}
              height={32}
              className="h-full w-full object-contain"
              priority
            />
          </span>

          {!compact && (
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate font-[family-name:var(--font-admin-display)] text-[15px] font-bold tracking-tight text-white">
                5th Avenue
              </span>
              <span className="mt-1 truncate font-[family-name:var(--font-admin-mono)] text-[10px] font-medium tracking-[0.08em] text-[#FFD400]">
                Admin Desk
              </span>
            </span>
          )}
        </Link>
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="Admin navigation"
        className={`flex-1 overflow-y-auto overscroll-contain py-5 ${
          compact ? "space-y-4 px-2" : "space-y-6 px-3.5"
        }`}
      >
        {adminNavigationGroups.map((group) => (
          <div key={group.label}>
            {!compact ? (
              <p className="mb-2 px-3 text-[11px] font-medium tracking-[0.02em] text-white/45">
                {group.label}
              </p>
            ) : (
              <div
                aria-hidden="true"
                className="mx-auto mb-2 h-px w-6 bg-white/10"
              />
            )}

            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.implemented && isRouteActive(item.href);

                if (item.implemented) {
                  const targetHref = mapHref(item.href);

                  const linkNode = (
                    <Link
                      href={targetHref}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`group flex min-h-11 items-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400] sm:min-h-10 ${
                        compact
                          ? "justify-center rounded-sm px-0"
                          : "gap-3 rounded-sm px-3"
                      } ${
                        active
                          ? "bg-[#FFD400] font-semibold text-[#101010]"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon size={17} variant={active ? "Bold" : "Linear"} className={`shrink-0 transition-transform duration-150 ${active ? "text-[#101010]" : "text-white/65 group-hover:text-white"}`} />
                      {!compact && (
                        <span className="truncate whitespace-nowrap text-[13.5px]">
                          {item.label}
                        </span>
                      )}
                    </Link>
                  );

                  return (
                    <li key={item.id}>
                      {compact ? (
                        <Tooltip>
                          <TooltipTrigger render={linkNode} />
                          <TooltipContent
                            side="right"
                            sideOffset={10}
                            className="rounded-sm bg-[#101010] px-2.5 py-1.5 text-xs font-medium text-white ring-1 ring-white/15"
                          >
                            {item.label}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        linkNode
                      )}
                    </li>
                  );
                }

                // Unimplemented route — clearly non-functional and honestly labeled.
                const plannedNode = (
                  <div
                    role="link"
                    aria-disabled="true"
                    tabIndex={0}
                    className={`flex min-h-10 cursor-not-allowed items-center text-white/38 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/30 ${
                      compact
                        ? "justify-center rounded-sm px-0"
                        : "justify-between gap-2 rounded-sm px-3"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Icon size={17} className="shrink-0 text-white/30" />
                      {!compact && (
                        <span className="truncate whitespace-nowrap text-[13.5px]">
                          {item.label}
                        </span>
                      )}
                    </span>

                    {!compact && (
                      <span className="shrink-0 whitespace-nowrap font-[family-name:var(--font-admin-mono)] text-[10px] tracking-[0.02em] text-white/28">
                        Soon
                      </span>
                    )}
                  </div>
                );

                return (
                  <li key={item.id}>
                    {compact ? (
                      <Tooltip>
                        <TooltipTrigger render={plannedNode} />
                        <TooltipContent
                          side="right"
                          sideOffset={10}
                          className="rounded-sm bg-[#101010] px-2.5 py-1.5 text-xs text-white/85 ring-1 ring-white/15"
                        >
                          {item.label} · Coming soon
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      plannedNode
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer Actions */}
      <div
        className={`shrink-0 border-t border-white/10 ${
          compact ? "space-y-2 p-2" : "space-y-1.5 p-3.5"
        }`}
      >
        {compact ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Link
                  href="/"
                  className="flex h-10 w-full items-center justify-center rounded-sm text-white/70 transition-colors hover:bg-white/10 hover:text-[#FFD400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400]"
                  aria-label="View public site"
                >
                  <IconArrowUpRight size={17} />
                </Link>
              }
            />
            <TooltipContent
              side="right"
              sideOffset={10}
              className="rounded-sm bg-[#101010] px-2.5 py-1.5 text-xs text-white ring-1 ring-white/15"
            >
              View public site
            </TooltipContent>
          </Tooltip>
        ) : (
          <Link
            href="/"
            onClick={onNavigate}
            className="flex min-h-10 items-center justify-between rounded-sm px-3 text-[13px] font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400]"
          >
            <span className="whitespace-nowrap">View public site</span>
            <IconArrowUpRight size={16} className="shrink-0 text-[#FFD400]" />
          </Link>
        )}

        {hasSession ? (
          <form action={logoutAction}>
            {compact ? (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="submit"
                      className="flex h-10 w-full items-center justify-center rounded-sm border border-white/15 text-white/80 transition-colors hover:border-[#FFD400] hover:text-[#FFD400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400]"
                      aria-label="Sign out"
                    >
                      <IconLogout size={16} />
                    </button>
                  }
                />
                <TooltipContent
                  side="right"
                  sideOffset={10}
                  className="rounded-sm bg-[#101010] px-2.5 py-1.5 text-xs text-white ring-1 ring-white/15"
                >
                  Sign out
                </TooltipContent>
              </Tooltip>
            ) : (
              <button
                type="submit"
                className="flex min-h-10 w-full items-center justify-between rounded-sm border border-white/15 px-3 text-[13px] font-medium text-white/85 transition-colors hover:border-[#FFD400] hover:text-[#FFD400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400]"
              >
                <span className="whitespace-nowrap">Sign out</span>
                <IconLogout size={16} className="shrink-0" />
              </button>
            )}
          </form>
        ) : (
          compact ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    href="/admin/login"
                    className="flex h-10 w-full items-center justify-center rounded-sm bg-[#FFD400] text-[#101010] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400]"
                    aria-label="Admin sign in"
                  >
                    <IconLogin size={16} />
                  </Link>
                }
              />
              <TooltipContent
                side="right"
                sideOffset={10}
                className="rounded-sm bg-[#101010] px-2.5 py-1.5 text-xs text-white ring-1 ring-white/15"
              >
                Admin sign in
              </TooltipContent>
            </Tooltip>
          ) : (
            <Link
              href="/admin/login"
              onClick={onNavigate}
              className="flex min-h-10 w-full items-center justify-between rounded-sm border border-white/15 px-3 text-[13px] font-medium text-white/85 transition-colors hover:border-[#FFD400] hover:text-[#FFD400] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400]"
            >
              <span className="whitespace-nowrap">Admin sign in</span>
              <IconLogin size={16} className="shrink-0" />
            </Link>
          )
        )}
      </div>
    </div>
  );
}
