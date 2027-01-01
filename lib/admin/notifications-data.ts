import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { hasAdminPermission } from "@/lib/admin/navigation";
import {
  isEmailProviderConfigured,
  isWhatsappProviderConfigured,
} from "@/lib/admin/inbox-data";

export type NotificationStatus =
  | "delivered"
  | "pending"
  | "failed"
  | "unknown";

export type NotificationChannel = "email" | "whatsapp" | "unknown";

export type NotificationRecord = {
  id: string;
  submissionId: string | null;
  recipient: string | null;
  channel: NotificationChannel;
  status: NotificationStatus;
  rawStatus: string;
  templateRef: string | null;
  attemptCount: number | null;
  errorMessage: string | null;
  deliveredAt: string | null;
  createdAt: string;
};

export type NotificationsPageData = {
  state: "live" | "unconfigured" | "awaiting_schema" | "restricted" | "unavailable";
  isPreviewMode: boolean;
  emailProviderConfigured: boolean;
  whatsappProviderConfigured: boolean;
  records: NotificationRecord[];
  counts: {
    total: number | null;
    delivered: number | null;
    pending: number | null;
    failed: number | null;
  };
  message: string;
};

const EMPTY_COUNTS = {
  total: null,
  delivered: null,
  pending: null,
  failed: null,
};

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("could not find the table");
}

function normalizeStatus(raw: unknown): NotificationStatus {
  const v = String(raw ?? "").toLowerCase();
  if (v.includes("deliver") || v === "sent" || v === "succeeded" || v === "success") {
    return "delivered";
  }
  if (v.includes("pend") || v.includes("queue") || v === "processing") {
    return "pending";
  }
  if (v.includes("fail") || v.includes("error") || v.includes("bounce")) {
    return "failed";
  }
  return "unknown";
}

function normalizeChannel(raw: unknown): NotificationChannel {
  const v = String(raw ?? "").toLowerCase();
  if (v.includes("email") || v.includes("mail") || v.includes("resend") || v.includes("smtp")) {
    return "email";
  }
  if (v.includes("whatsapp") || v.includes("wa")) {
    return "whatsapp";
  }
  return "unknown";
}

export async function getNotificationsPageData(
  admin: AdminContext | null,
  options?: { preview?: boolean }
): Promise<NotificationsPageData> {
  const supabaseConfigured = isSupabaseAdminConfigured();
  const isPreviewMode = Boolean(options?.preview);
  const emailProviderConfigured = isEmailProviderConfigured();
  const whatsappProviderConfigured = isWhatsappProviderConfigured();

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      isPreviewMode,
      emailProviderConfigured,
      whatsappProviderConfigured,
      records: [],
      counts: EMPTY_COUNTS,
      message: isPreviewMode
        ? "UI preview mode: connect Supabase and sign in with notifications.view to inspect notification_deliveries records."
        : "Supabase environment variables are not configured.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "notifications.view")) {
    return {
      state: "restricted",
      isPreviewMode,
      emailProviderConfigured,
      whatsappProviderConfigured,
      records: [],
      counts: EMPTY_COUNTS,
      message: "Your assigned role does not include notifications.view.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { data: rows, error } = await adminClient
      .from("notification_deliveries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      if (isMissingTableError(error)) {
        return {
          state: "awaiting_schema",
          isPreviewMode,
          emailProviderConfigured,
          whatsappProviderConfigured,
          records: [],
          counts: EMPTY_COUNTS,
          message:
            "The public.notification_deliveries table is not yet available in Supabase.",
        };
      }
      return {
        state: "unavailable",
        isPreviewMode,
        emailProviderConfigured,
        whatsappProviderConfigured,
        records: [],
        counts: EMPTY_COUNTS,
        message: "Notification delivery records could not be retrieved.",
      };
    }

    const records: NotificationRecord[] = Array.isArray(rows)
      ? rows.map((raw) => {
          const r = raw as Record<string, unknown>;
          const rawStatus = String(r.status ?? "unknown");
          return {
            id: String(r.id ?? ""),
            submissionId: r.submission_id ? String(r.submission_id) : null,
            recipient: r.recipient ? String(r.recipient) : null,
            channel: normalizeChannel(r.channel ?? r.provider),
            status: normalizeStatus(rawStatus),
            rawStatus,
            templateRef: r.template_key
              ? String(r.template_key)
              : r.template
              ? String(r.template)
              : null,
            attemptCount:
              typeof r.attempt_count === "number"
                ? r.attempt_count
                : typeof r.attempts === "number"
                ? r.attempts
                : null,
            errorMessage: r.error_message
              ? String(r.error_message)
              : r.failure_reason
              ? String(r.failure_reason)
              : null,
            deliveredAt: r.delivered_at
              ? String(r.delivered_at)
              : r.sent_at
              ? String(r.sent_at)
              : null,
            createdAt: String(r.created_at ?? new Date().toISOString()),
          };
        })
      : [];

    return {
      state: "live",
      isPreviewMode,
      emailProviderConfigured,
      whatsappProviderConfigured,
      records,
      counts: {
        total: records.length,
        delivered: records.filter((r) => r.status === "delivered").length,
        pending: records.filter((r) => r.status === "pending").length,
        failed: records.filter((r) => r.status === "failed").length,
      },
      message: "Loaded from public.notification_deliveries.",
    };
  } catch {
    return {
      state: "unavailable",
      isPreviewMode,
      emailProviderConfigured,
      whatsappProviderConfigured,
      records: [],
      counts: EMPTY_COUNTS,
      message: "An unexpected error occurred while loading notifications.",
    };
  }
}
