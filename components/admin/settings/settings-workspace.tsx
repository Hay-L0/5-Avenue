"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  IconArrowUpRight as ArrowUpRight,
  IconAlerts as Bell,
  IconAudit as FileText,
  IconGlobal as Globe,
  IconLock as Lock,
  IconSettings as Settings,
  IconAdmins as ShieldCheck,
} from "@/components/icons";

import type { SettingsPageData } from "@/lib/admin/settings-data";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";

type SettingsTab = "general" | "website" | "content" | "notifications" | "security";

const TABS: Array<{ id: SettingsTab; label: string; icon: typeof Settings }> = [
  { id: "general", label: "General", icon: Settings },
  { id: "website", label: "Website", icon: Globe },
  { id: "content", label: "Content", icon: FileText },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: ShieldCheck },
];

function ConfigRow({
  label,
  detail,
  configured,
}: {
  label: string;
  detail: string;
  configured: boolean;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 py-4">
      <div className="max-w-lg">
        <p className="text-sm font-semibold text-[#101010]">{label}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-[#52524E]">{detail}</p>
      </div>
      <span
        className={`shrink-0 font-[family-name:var(--font-admin-mono)] text-[11px] font-medium ${
          configured ? "text-[#101010]" : "text-[#52524E]"
        }`}
      >
        {configured ? "Configured" : "Not configured"}
      </span>
    </div>
  );
}

export function SettingsWorkspace({ data }: { data: SettingsPageData }) {
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");

  const reveal = (delay = 0) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.3,
      delay: shouldReduceMotion ? 0 : delay,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  });

  if (data.state === "restricted") {
    return (
      <ContentEmptyState
        icon={Lock}
        eyebrow="Permission required"
        title="Settings access restricted"
        description={data.message}
        secondaryNote="Required permission: settings.manage."
      />
    );
  }

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Masthead */}
      <motion.section
        {...reveal(0)}
        aria-labelledby="settings-heading"
        className="border-b border-[#101010]/15 pb-7 sm:pb-8"
      >
        <p className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-[#52524E]">
          <span>Platform configuration</span>
          <span aria-hidden="true" className="text-[#101010]/30">·</span>
          <span className="font-[family-name:var(--font-admin-mono)]">
            settings.manage
          </span>
        </p>
        <h2
          id="settings-heading"
          className="mt-3 font-[family-name:var(--font-admin-display)] text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#101010]"
        >
          Admin Settings
        </h2>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-[#52524E]">
          Inspect live platform readiness, authentication configuration, and
          channel integrations. No secret keys or unbacked settings are exposed
          or simulated.
        </p>
        {data.isPreviewMode && (
          <p className="mt-3 text-xs text-[#52524E]">
            <strong className="font-semibold text-[#101010]">
              UI preview mode
            </strong>{" "}
            · Showing actual container environment readiness booleans only.
          </p>
        )}
      </motion.section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Responsive Tab Nav */}
        <nav
          aria-label="Settings sections"
          className="flex gap-1 overflow-x-auto pb-1 lg:col-span-3 lg:flex-col lg:overflow-visible"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 text-left text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#101010] text-white"
                    : "border border-[#101010]/12 bg-white text-[#52524E] hover:border-[#101010] hover:text-[#101010] lg:border-transparent lg:bg-transparent"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? "text-[#FFD400]" : ""}`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Panel */}
        <section className="border border-[#101010]/12 bg-white p-6 sm:p-8 lg:col-span-9">
          {activeTab === "general" && (
            <div className="space-y-5">
              <div>
                <h3 className="font-[family-name:var(--font-admin-display)] text-xl font-bold text-[#101010]">
                  General Settings
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#52524E]">
                  {data.settingsTableAvailable
                    ? "Reading saved platform identity values from public.platform_settings."
                    : "Database-backed general settings require adding a public.platform_settings migration. Nothing is simulated or saved locally."}
                </p>
              </div>

              <dl className="divide-y divide-[#101010]/10 border-t border-[#101010]/10 text-sm">
                <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                  <dt className="text-xs font-semibold text-[#52524E]">Platform name</dt>
                  <dd className="text-[#101010] sm:col-span-2">
                    {data.savedSettings.platformName ?? "Awaiting platform_settings table"}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                  <dt className="text-xs font-semibold text-[#52524E]">Description</dt>
                  <dd className="text-[#101010] sm:col-span-2">
                    {data.savedSettings.platformDescription ?? "Awaiting platform_settings table"}
                  </dd>
                </div>
                <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-3">
                  <dt className="text-xs font-semibold text-[#52524E]">Contact email</dt>
                  <dd className="text-[#101010] sm:col-span-2">
                    {data.savedSettings.contactEmail ?? "Awaiting platform_settings table"}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {activeTab === "website" && (
            <div className="space-y-5">
              <div>
                <h3 className="font-[family-name:var(--font-admin-display)] text-xl font-bold text-[#101010]">
                  Website Configuration
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#52524E]">
                  Public homepage headlines, section copy, and maintenance state
                  are currently defined statically in{" "}
                  <span className="font-[family-name:var(--font-admin-mono)]">
                    components/sections/*
                  </span>
                  . Dynamic editing requires a database-backed site settings
                  table and server loader before controls are enabled here.
                </p>
              </div>

              <div className="border-t border-[#101010]/10 pt-5">
                <Link
                  href="/"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#101010]/20 px-4 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#FFD400]"
                >
                  <span>Inspect public website</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}

          {activeTab === "content" && (
            <div className="space-y-5">
              <div>
                <h3 className="font-[family-name:var(--font-admin-display)] text-xl font-bold text-[#101010]">
                  Content Settings
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#52524E]">
                  Video programming uses YouTube embeds only (no video file
                  uploads to Supabase Storage). Manage individual items and
                  publishing states inside Content Management rather than
                  duplicating editors here.
                </p>
              </div>
              <div className="border-t border-[#101010]/10 pt-5">
                <Link
                  href={data.isPreviewMode ? "/admin/preview/content" : "/admin/content"}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-[#FFD400] px-4 text-xs font-bold text-[#101010] hover:bg-[#101010] hover:text-white"
                >
                  <span>Open Content Management</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-4">
              <div>
                <h3 className="font-[family-name:var(--font-admin-display)] text-xl font-bold text-[#101010]">
                  Notification Channels
                </h3>
                <p className="mt-1 text-xs text-[#52524E]">
                  Environment readiness only. Secret values and API keys are
                  never displayed in the browser.
                </p>
              </div>
              <div className="divide-y divide-[#101010]/10 border-t border-[#101010]/10">
                <ConfigRow
                  label="Email provider"
                  detail="Detected via server-side RESEND_API_KEY or SMTP_HOST environment variables."
                  configured={data.emailProviderConfigured}
                />
                <ConfigRow
                  label="WhatsApp Business API"
                  detail="Detected via server-side WHATSAPP_API_TOKEN or TWILIO_WHATSAPP_FROM environment variables."
                  configured={data.whatsappProviderConfigured}
                />
              </div>
              <div className="pt-2">
                <Link
                  href={data.isPreviewMode ? "/admin/preview/notifications" : "/admin/notifications"}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#101010]/20 px-4 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F4F4F0]"
                >
                  <span>View delivery log</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-4">
              <div>
                <h3 className="font-[family-name:var(--font-admin-display)] text-xl font-bold text-[#101010]">
                  Authentication &amp; Security
                </h3>
                <p className="mt-1 text-xs text-[#52524E]">
                  Existing Google OAuth authentication and dynamic RBAC remain
                  unchanged. No credentials or keys are ever rendered client-side.
                </p>
              </div>
              <div className="divide-y divide-[#101010]/10 border-t border-[#101010]/10">
                <ConfigRow
                  label="Supabase project URL"
                  detail="NEXT_PUBLIC_SUPABASE_URL environment presence."
                  configured={data.supabaseUrlConfigured}
                />
                <ConfigRow
                  label="Supabase publishable key"
                  detail="NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY environment presence."
                  configured={data.supabasePublishableConfigured}
                />
                <ConfigRow
                  label="Server-side secret key"
                  detail="SUPABASE_SECRET_KEY (server-only, never sent to client)."
                  configured={data.supabaseServiceConfigured}
                />
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={data.isPreviewMode ? "/admin/preview/roles" : "/admin/roles"}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#101010]/20 px-4 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F4F4F0]"
                >
                  <span>Manage Roles &amp; Permissions</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={data.isPreviewMode ? "/admin/preview/audit" : "/admin/audit"}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#101010]/20 px-4 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F4F4F0]"
                >
                  <span>View Audit Log</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
