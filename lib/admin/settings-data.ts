import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { hasAdminPermission } from "@/lib/admin/navigation";
import {
  isEmailProviderConfigured,
  isWhatsappProviderConfigured,
} from "@/lib/admin/inbox-data";

export type SettingsPageData = {
  state: "live" | "unconfigured" | "restricted";
  isPreviewMode: boolean;
  settingsTableAvailable: boolean;
  supabaseUrlConfigured: boolean;
  supabasePublishableConfigured: boolean;
  supabaseServiceConfigured: boolean;
  emailProviderConfigured: boolean;
  whatsappProviderConfigured: boolean;
  savedSettings: {
    platformName: string | null;
    platformDescription: string | null;
    contactEmail: string | null;
  };
  message: string;
};

export async function getSettingsPageData(
  admin: AdminContext | null,
  options?: { preview?: boolean }
): Promise<SettingsPageData> {
  const supabaseUrlConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const supabasePublishableConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
  const supabaseServiceConfigured = Boolean(process.env.SUPABASE_SECRET_KEY);
  const emailProviderConfigured = isEmailProviderConfigured();
  const whatsappProviderConfigured = isWhatsappProviderConfigured();
  const isPreviewMode = Boolean(options?.preview);

  const baseBooleans = {
    supabaseUrlConfigured,
    supabasePublishableConfigured,
    supabaseServiceConfigured,
    emailProviderConfigured,
    whatsappProviderConfigured,
    settingsTableAvailable: false,
    savedSettings: {
      platformName: null,
      platformDescription: null,
      contactEmail: null,
    },
  };

  if (!isSupabaseAdminConfigured() || !admin) {
    return {
      state: "unconfigured",
      isPreviewMode,
      ...baseBooleans,
      message: isPreviewMode
        ? "UI preview mode: connect Supabase and sign in with settings.manage to inspect live configuration state."
        : "Supabase environment variables are not configured.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "settings.manage")) {
    return {
      state: "restricted",
      isPreviewMode,
      ...baseBooleans,
      message: "Your assigned role does not include settings.manage.",
    };
  }

  // Safely probe whether public.platform_settings exists — never fabricate stored values.
  const adminClient = createAdminClient();
  try {
    const { data, error } = await adminClient
      .from("platform_settings")
      .select("platform_name, platform_description, contact_email")
      .limit(1)
      .maybeSingle();

    if (error) {
      return {
        state: "live",
        isPreviewMode,
        ...baseBooleans,
        message:
          "No public.platform_settings table exists in Supabase yet. Configuration below reflects live environment readiness only.",
      };
    }

    return {
      state: "live",
      isPreviewMode,
      ...baseBooleans,
      settingsTableAvailable: true,
      savedSettings: {
        platformName: data?.platform_name ? String(data.platform_name) : null,
        platformDescription: data?.platform_description
          ? String(data.platform_description)
          : null,
        contactEmail: data?.contact_email ? String(data.contact_email) : null,
      },
      message: "Connected to public.platform_settings.",
    };
  } catch {
    return {
      state: "live",
      isPreviewMode,
      ...baseBooleans,
      message: "Unable to verify platform_settings table.",
    };
  }
}
