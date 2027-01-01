import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { formatRoleLabel } from "@/lib/admin/navigation";
import {
  getInboxPermissionFlags,
  type AssigneeOption,
  type InboxData,
  type NotificationDeliveryRecord,
  type SubmissionEventRecord,
  type SubmissionRecord,
  type SubmissionStatus,
  type SubmissionType,
} from "@/lib/admin/inbox-types";

const EMPTY_COUNTS: Record<SubmissionStatus, number | null> = {
  unread: null,
  new: null,
  in_progress: null,
  awaiting_response: null,
  resolved: null,
  archived: null,
};

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("could not find the table");
}

function normalizeStatus(raw: unknown): SubmissionStatus {
  const value = String(raw ?? "new").toLowerCase().replaceAll(" ", "_");
  if (
    value === "new" ||
    value === "unread" ||
    value === "in_progress" ||
    value === "awaiting_response" ||
    value === "resolved" ||
    value === "archived"
  ) {
    return value;
  }
  if (value === "open" || value === "pending") return "new";
  if (value === "closed") return "resolved";
  return "new";
}

function normalizeType(raw: unknown): SubmissionType {
  const value = String(raw ?? "general").toLowerCase();
  if (value.includes("particip")) return "participation";
  if (value.includes("communit")) return "community";
  if (value.includes("product")) return "production";
  if (value.includes("general") || value.includes("enquir") || value.includes("contact")) {
    return "general";
  }
  return "other";
}

function extractStringMetadata(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (v !== null && v !== undefined && typeof v !== "object") {
      result[k] = String(v);
    }
  }
  return result;
}

function mapEventType(raw: unknown): SubmissionEventRecord["eventType"] {
  const value = String(raw ?? "").toLowerCase();
  if (value.includes("status")) return "status_change";
  if (value.includes("assign")) return "assignment";
  if (value.includes("note")) return "internal_note";
  if (value.includes("response") || value.includes("reply")) return "response";
  if (value.includes("notif") || value.includes("email") || value.includes("whatsapp")) {
    return "notification";
  }
  return "created";
}

function mapChannel(raw: unknown): NotificationDeliveryRecord["channel"] {
  const value = String(raw ?? "").toLowerCase();
  if (value.includes("email")) return "email";
  if (value.includes("whatsapp")) return "whatsapp";
  return "unknown";
}

export function isEmailProviderConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY || process.env.SMTP_HOST);
}

export function isWhatsappProviderConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_API_TOKEN || process.env.TWILIO_WHATSAPP_FROM
  );
}

export async function getInboxData(
  admin: AdminContext | null,
  options?: { preview?: boolean }
): Promise<InboxData> {
  const supabaseConfigured = isSupabaseAdminConfigured();
  const isPreviewMode = Boolean(options?.preview);
  const emailProviderConfigured = isEmailProviderConfigured();
  const whatsappProviderConfigured = isWhatsappProviderConfigured();

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      supabaseConfigured,
      isPreviewMode,
      scopedToCommunityOnly: false,
      emailProviderConfigured,
      whatsappProviderConfigured,
      submissions: [],
      eventsBySubmissionId: {},
      deliveriesBySubmissionId: {},
      assignees: [],
      statusCounts: EMPTY_COUNTS,
      message: isPreviewMode
        ? "UI preview mode: connect Supabase and sign in as an authorised administrator to load live submissions."
        : "Supabase environment variables are not configured.",
    };
  }

  const flags = getInboxPermissionFlags(admin.permissions);
  const canAccess =
    flags.canViewAll || flags.canManage || flags.canModerateCommunity;

  if (!canAccess) {
    return {
      state: "restricted",
      supabaseConfigured,
      isPreviewMode,
      scopedToCommunityOnly: false,
      emailProviderConfigured,
      whatsappProviderConfigured,
      submissions: [],
      eventsBySubmissionId: {},
      deliveriesBySubmissionId: {},
      assignees: [],
      statusCounts: EMPTY_COUNTS,
      message:
        "Your assigned role does not include submissions.view, submissions.manage, or submissions.moderate.",
    };
  }

  // Community moderators intentionally see only community submissions.
  const scopedToCommunityOnly =
    !flags.canViewAll && !flags.canManage && flags.canModerateCommunity;

  const adminClient = createAdminClient();

  try {
    // Load active administrators for assignee options (never expose inactive admins).
    const assignees: AssigneeOption[] = [];
    const assigneeLabelMap = new Map<string, string>();

    try {
      const { data: membershipRows } = await adminClient
        .from("admin_memberships")
        .select(
          `
          id,
          is_active,
          admin_membership_roles (
            admin_roles (
              role_key,
              is_active
            )
          )
        `
        )
        .eq("is_active", true);

      if (Array.isArray(membershipRows)) {
        for (const row of membershipRows as Array<Record<string, unknown>>) {
          const id = String(row.id ?? "");
          if (!id) continue;
          const roleLinks = Array.isArray(row.admin_membership_roles)
            ? (row.admin_membership_roles as Array<Record<string, unknown>>)
            : [];
          const activeRoles = roleLinks
            .map((link) => {
              const role = link.admin_roles as Record<string, unknown> | null;
              if (!role || role.is_active === false) return null;
              return String(role.role_key ?? "");
            })
            .filter((r): r is string => Boolean(r));

          const roleDisplay =
            activeRoles.length > 0
              ? activeRoles.map(formatRoleLabel).join(" · ")
              : "Administrator";

          const shortId = id.slice(0, 8);
          const label = `Admin (${shortId}) — ${roleDisplay}`;
          assignees.push({
            membershipId: id,
            label,
            roles: activeRoles,
          });
          assigneeLabelMap.set(id, label);
        }
      }
    } catch {
      // Leave assignee options empty if query fails; do not fabricate accounts.
    }

    // Load submissions scoped by real RBAC.
    let query = adminClient
      .from("submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (scopedToCommunityOnly) {
      query = query.eq("type", "community");
    }

    const { data: rows, error } = await query;

    if (error) {
      if (isMissingTableError(error)) {
        return {
          state: "awaiting_schema",
          supabaseConfigured,
          isPreviewMode,
          scopedToCommunityOnly,
          emailProviderConfigured,
          whatsappProviderConfigured,
          submissions: [],
          eventsBySubmissionId: {},
          deliveriesBySubmissionId: {},
          assignees,
          statusCounts: EMPTY_COUNTS,
          message:
            "The public.submissions table is not yet available in Supabase.",
        };
      }
      return {
        state: "unavailable",
        supabaseConfigured,
        isPreviewMode,
        scopedToCommunityOnly,
        emailProviderConfigured,
        whatsappProviderConfigured,
        submissions: [],
        eventsBySubmissionId: {},
        deliveriesBySubmissionId: {},
        assignees,
        statusCounts: EMPTY_COUNTS,
        message: "Submissions could not be retrieved from the database.",
      };
    }

    const submissions: SubmissionRecord[] = Array.isArray(rows)
      ? rows.map((raw) => {
          const r = raw as Record<string, unknown>;
          const assignedId = r.assigned_to_membership_id
            ? String(r.assigned_to_membership_id)
            : r.assigned_membership_id
            ? String(r.assigned_membership_id)
            : null;
          const status = normalizeStatus(r.status);
          const isRead =
            typeof r.is_read === "boolean" ? r.is_read : status !== "unread";

          return {
            id: String(r.id ?? ""),
            type: normalizeType(r.type ?? r.category),
            status,
            isRead,
            senderName: String(r.sender_name ?? r.name ?? "Unknown sender"),
            senderEmail: r.sender_email
              ? String(r.sender_email)
              : r.email
              ? String(r.email)
              : null,
            senderPhone: r.sender_phone
              ? String(r.sender_phone)
              : r.phone
              ? String(r.phone)
              : null,
            subject: String(r.subject ?? r.title ?? "Incoming submission"),
            message: String(r.message ?? r.body ?? r.content ?? ""),
            metadata: extractStringMetadata(r.metadata ?? r.details),
            assignedMembershipId: assignedId,
            assignedAdminLabel: assignedId
              ? assigneeLabelMap.get(assignedId) ?? `Admin (${assignedId.slice(0, 8)})`
              : null,
            createdAt: String(r.created_at ?? new Date().toISOString()),
            updatedAt: String(r.updated_at ?? r.created_at ?? new Date().toISOString()),
          };
        })
      : [];

    const statusCounts: Record<SubmissionStatus, number> = {
      unread: 0,
      new: 0,
      in_progress: 0,
      awaiting_response: 0,
      resolved: 0,
      archived: 0,
    };

    for (const sub of submissions) {
      statusCounts[sub.status] += 1;
    }

    const submissionIds = submissions.map((s) => s.id).filter(Boolean);
    const eventsBySubmissionId: Record<string, SubmissionEventRecord[]> = {};
    const deliveriesBySubmissionId: Record<string, NotificationDeliveryRecord[]> = {};

    if (submissionIds.length > 0) {
      // Load submission_events where available.
      try {
        const { data: eventRows } = await adminClient
          .from("submission_events")
          .select("*")
          .in("submission_id", submissionIds)
          .order("created_at", { ascending: false })
          .limit(300);

        if (Array.isArray(eventRows)) {
          for (const raw of eventRows as Array<Record<string, unknown>>) {
            const subId = String(raw.submission_id ?? "");
            if (!subId) continue;
            const actorId = raw.actor_membership_id
              ? String(raw.actor_membership_id)
              : null;
            const eventType = mapEventType(raw.event_type ?? raw.action);
            const record: SubmissionEventRecord = {
              id: String(raw.id ?? ""),
              submissionId: subId,
              eventType,
              actorLabel: actorId
                ? assigneeLabelMap.get(actorId) ?? `Admin (${actorId.slice(0, 8)})`
                : "System",
              summary: String(
                raw.summary ??
                  raw.action ??
                  eventType.replaceAll("_", " ")
              ),
              body: raw.note
                ? String(raw.note)
                : raw.body
                ? String(raw.body)
                : raw.message
                ? String(raw.message)
                : null,
              isInternal:
                typeof raw.is_internal === "boolean"
                  ? raw.is_internal
                  : eventType === "internal_note" ||
                    eventType === "assignment" ||
                    eventType === "status_change",
              createdAt: String(raw.created_at ?? new Date().toISOString()),
            };
            if (!eventsBySubmissionId[subId]) {
              eventsBySubmissionId[subId] = [];
            }
            eventsBySubmissionId[subId].push(record);
          }
        }
      } catch {
        // Leave empty if submission_events query fails.
      }

      // Load notification_deliveries only when permitted.
      if (flags.canViewNotifications) {
        try {
          const { data: deliveryRows } = await adminClient
            .from("notification_deliveries")
            .select("*")
            .in("submission_id", submissionIds)
            .order("created_at", { ascending: false })
            .limit(200);

          if (Array.isArray(deliveryRows)) {
            for (const raw of deliveryRows as Array<Record<string, unknown>>) {
              const subId = String(raw.submission_id ?? "");
              if (!subId) continue;
              const record: NotificationDeliveryRecord = {
                id: String(raw.id ?? ""),
                submissionId: subId,
                channel: mapChannel(raw.channel ?? raw.provider),
                status: String(raw.status ?? "unknown"),
                recipient: raw.recipient ? String(raw.recipient) : null,
                errorMessage: raw.error_message
                  ? String(raw.error_message)
                  : null,
                createdAt: String(raw.created_at ?? new Date().toISOString()),
              };
              if (!deliveriesBySubmissionId[subId]) {
                deliveriesBySubmissionId[subId] = [];
              }
              deliveriesBySubmissionId[subId].push(record);
            }
          }
        } catch {
          // Leave empty if query fails.
        }
      }
    }

    return {
      state: "live",
      supabaseConfigured,
      isPreviewMode,
      scopedToCommunityOnly,
      emailProviderConfigured,
      whatsappProviderConfigured,
      submissions,
      eventsBySubmissionId,
      deliveriesBySubmissionId,
      assignees,
      statusCounts,
      message: scopedToCommunityOnly
        ? "Showing community submissions scoped to your moderator role."
        : "Submissions loaded from public.submissions.",
    };
  } catch {
    return {
      state: "unavailable",
      supabaseConfigured,
      isPreviewMode,
      scopedToCommunityOnly,
      emailProviderConfigured,
      whatsappProviderConfigured,
      submissions: [],
      eventsBySubmissionId: {},
      deliveriesBySubmissionId: {},
      assignees: [],
      statusCounts: EMPTY_COUNTS,
      message: "An unexpected error occurred while loading the inbox.",
    };
  }
}
