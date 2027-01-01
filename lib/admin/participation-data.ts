import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { formatRoleLabel } from "@/lib/admin/navigation";
import {
  isEmailProviderConfigured,
  isWhatsappProviderConfigured,
} from "@/lib/admin/inbox-data";
import type {
  AssigneeOption,
  NotificationDeliveryRecord,
  SubmissionEventRecord,
} from "@/lib/admin/inbox-types";
import {
  getParticipationPermissionFlags,
  type ParticipationDetailData,
  type ParticipationListData,
  type ParticipationRecord,
  type ParticipationStatus,
  type ParticipationSummaryCounts,
  type ParticipationTrack,
} from "@/lib/admin/participation-types";

const EMPTY_COUNTS: ParticipationSummaryCounts = {
  total: null,
  onCamera: null,
  productionTeam: null,
  both: null,
  awaitingReview: null,
};

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("could not find the table");
}

function normalizeParticipationStatus(raw: unknown): ParticipationStatus {
  const value = String(raw ?? "new")
    .trim()
    .toLowerCase()
    .replaceAll("-", "_")
    .replaceAll(" ", "_");

  if (value === "accepted" || value === "approved") return "accepted";
  if (value === "rejected" || value === "declined") return "rejected";
  if (value === "archived") return "archived";
  if (
    value === "info_requested" ||
    value === "awaiting_response" ||
    value === "needs_info" ||
    value === "more_info"
  ) {
    return "info_requested";
  }
  if (value === "under_review" || value === "in_progress" || value === "reviewing") {
    return "under_review";
  }
  return "awaiting_review";
}

function normalizeTrack(
  raw: unknown,
  metadata: Record<string, unknown>
): ParticipationTrack {
  const candidates = [
    raw,
    metadata.track,
    metadata.role_preference,
    metadata.participation_type,
    metadata.opportunity,
    metadata.preference,
  ]
    .filter(Boolean)
    .map((v) => String(v).toLowerCase());

  for (const val of candidates) {
    if (
      val.includes("both") ||
      (val.includes("camera") && val.includes("production"))
    ) {
      return "both";
    }
    if (
      val.includes("on_camera") ||
      val.includes("on-camera") ||
      val.includes("camera") ||
      val.includes("talent") ||
      val.includes("host")
    ) {
      return "on_camera";
    }
    if (
      val.includes("production") ||
      val.includes("crew") ||
      val.includes("behind") ||
      val.includes("editor") ||
      val.includes("sound")
    ) {
      return "production_team";
    }
  }

  return "unspecified";
}

function formatFieldLabel(key: string): string {
  return key
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function parseMetadata(raw: unknown): {
  record: Record<string, unknown>;
  answers: Array<{ key: string; label: string; value: string }>;
  links: Array<{ label: string; url: string }>;
} {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { record: {}, answers: [], links: [] };
  }

  const record = raw as Record<string, unknown>;
  const answers: Array<{ key: string; label: string; value: string }> = [];
  const links: Array<{ label: string; url: string }> = [];

  for (const [key, value] of Object.entries(record)) {
    if (value === null || value === undefined || value === "") continue;
    if (typeof value === "object") continue;
    const str = String(value).trim();
    if (!str) continue;

    if (isSafeHttpUrl(str)) {
      links.push({ label: formatFieldLabel(key), url: str });
    } else {
      answers.push({ key, label: formatFieldLabel(key), value: str });
    }
  }

  return { record, answers, links };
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

async function loadActiveAssignees(): Promise<{
  assignees: AssigneeOption[];
  labelMap: Map<string, string>;
}> {
  const assignees: AssigneeOption[] = [];
  const labelMap = new Map<string, string>();
  const adminClient = createAdminClient();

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

        const label = `Admin (${id.slice(0, 8)}) — ${roleDisplay}`;
        assignees.push({
          membershipId: id,
          label,
          roles: activeRoles,
        });
        labelMap.set(id, label);
      }
    }
  } catch {
    // Do not fabricate administrator accounts.
  }

  return { assignees, labelMap };
}

function mapSubmissionToParticipation(
  raw: Record<string, unknown>,
  labelMap: Map<string, string>
): ParticipationRecord {
  const { record, answers, links } = parseMetadata(raw.metadata ?? raw.details);
  const assignedId = raw.assigned_to_membership_id
    ? String(raw.assigned_to_membership_id)
    : raw.assigned_membership_id
    ? String(raw.assigned_membership_id)
    : null;
  const rawStatus = String(raw.status ?? "new");

  return {
    id: String(raw.id ?? ""),
    applicantName: String(raw.sender_name ?? raw.name ?? "Unnamed applicant"),
    applicantEmail: raw.sender_email
      ? String(raw.sender_email)
      : raw.email
      ? String(raw.email)
      : null,
    applicantPhone: raw.sender_phone
      ? String(raw.sender_phone)
      : raw.phone
      ? String(raw.phone)
      : null,
    track: normalizeTrack(raw.participation_type ?? raw.track ?? raw.category, record),
    status: normalizeParticipationStatus(rawStatus),
    rawStatus,
    summary: String(raw.subject ?? raw.title ?? "Student participation application"),
    statement: String(raw.message ?? raw.body ?? raw.content ?? ""),
    answers,
    supportingLinks: links,
    assignedMembershipId: assignedId,
    assignedReviewerLabel: assignedId
      ? labelMap.get(assignedId) ?? `Admin (${assignedId.slice(0, 8)})`
      : null,
    createdAt: String(raw.created_at ?? new Date().toISOString()),
    updatedAt: String(raw.updated_at ?? raw.created_at ?? new Date().toISOString()),
  };
}

export async function getParticipationListData(
  admin: AdminContext | null,
  options?: { preview?: boolean }
): Promise<ParticipationListData> {
  const supabaseConfigured = isSupabaseAdminConfigured();
  const isPreviewMode = Boolean(options?.preview);
  const emailProviderConfigured = isEmailProviderConfigured();
  const whatsappProviderConfigured = isWhatsappProviderConfigured();

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      supabaseConfigured,
      isPreviewMode,
      emailProviderConfigured,
      whatsappProviderConfigured,
      applications: [],
      assignees: [],
      counts: EMPTY_COUNTS,
      message: isPreviewMode
        ? "UI preview mode: connect Supabase and sign in with submissions.view or submissions.manage to load student applications."
        : "Supabase environment variables are not configured.",
    };
  }

  const flags = getParticipationPermissionFlags(admin.permissions);
  if (!flags.canView) {
    return {
      state: "restricted",
      supabaseConfigured,
      isPreviewMode,
      emailProviderConfigured,
      whatsappProviderConfigured,
      applications: [],
      assignees: [],
      counts: EMPTY_COUNTS,
      message:
        "Your assigned role does not include submissions.view or submissions.manage. Community moderators do not have access to student recruitment applications.",
    };
  }

  const adminClient = createAdminClient();

  try {
    const { assignees, labelMap } = await loadActiveAssignees();

    const { data: rows, error } = await adminClient
      .from("submissions")
      .select("*")
      .eq("type", "participation")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      if (isMissingTableError(error)) {
        return {
          state: "awaiting_schema",
          supabaseConfigured,
          isPreviewMode,
          emailProviderConfigured,
          whatsappProviderConfigured,
          applications: [],
          assignees,
          counts: EMPTY_COUNTS,
          message:
            "The public.submissions table is not yet available in Supabase.",
        };
      }
      return {
        state: "unavailable",
        supabaseConfigured,
        isPreviewMode,
        emailProviderConfigured,
        whatsappProviderConfigured,
        applications: [],
        assignees,
        counts: EMPTY_COUNTS,
        message: "Participation applications could not be loaded from Supabase.",
      };
    }

    const applications = Array.isArray(rows)
      ? rows.map((row) =>
          mapSubmissionToParticipation(row as Record<string, unknown>, labelMap)
        )
      : [];

    const counts: ParticipationSummaryCounts = {
      total: applications.length,
      onCamera: applications.filter((a) => a.track === "on_camera").length,
      productionTeam: applications.filter((a) => a.track === "production_team").length,
      both: applications.filter((a) => a.track === "both").length,
      awaitingReview: applications.filter((a) => a.status === "awaiting_review").length,
    };

    return {
      state: "live",
      supabaseConfigured,
      isPreviewMode,
      emailProviderConfigured,
      whatsappProviderConfigured,
      applications,
      assignees,
      counts,
      message: "Loaded from public.submissions (type = 'participation').",
    };
  } catch {
    return {
      state: "unavailable",
      supabaseConfigured,
      isPreviewMode,
      emailProviderConfigured,
      whatsappProviderConfigured,
      applications: [],
      assignees: [],
      counts: EMPTY_COUNTS,
      message: "An unexpected error occurred while loading participation records.",
    };
  }
}

export async function getParticipationDetailData(
  admin: AdminContext | null,
  id: string
): Promise<ParticipationDetailData> {
  const supabaseConfigured = isSupabaseAdminConfigured();
  const emailProviderConfigured = isEmailProviderConfigured();
  const whatsappProviderConfigured = isWhatsappProviderConfigured();

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      supabaseConfigured,
      isPreviewMode: false,
      emailProviderConfigured,
      whatsappProviderConfigured,
      application: null,
      events: [],
      deliveries: [],
      assignees: [],
      message: "Supabase environment variables are not configured.",
    };
  }

  const flags = getParticipationPermissionFlags(admin.permissions);
  if (!flags.canView) {
    return {
      state: "restricted",
      supabaseConfigured,
      isPreviewMode: false,
      emailProviderConfigured,
      whatsappProviderConfigured,
      application: null,
      events: [],
      deliveries: [],
      assignees: [],
      message:
        "Your assigned role does not include submissions.view or submissions.manage.",
    };
  }

  const adminClient = createAdminClient();

  try {
    const { assignees, labelMap } = await loadActiveAssignees();

    const { data: row, error } = await adminClient
      .from("submissions")
      .select("*")
      .eq("id", id)
      .eq("type", "participation")
      .maybeSingle();

    if (error) {
      if (isMissingTableError(error)) {
        return {
          state: "awaiting_schema",
          supabaseConfigured,
          isPreviewMode: false,
          emailProviderConfigured,
          whatsappProviderConfigured,
          application: null,
          events: [],
          deliveries: [],
          assignees,
          message:
            "The public.submissions table is not yet available in Supabase.",
        };
      }
      return {
        state: "unavailable",
        supabaseConfigured,
        isPreviewMode: false,
        emailProviderConfigured,
        whatsappProviderConfigured,
        application: null,
        events: [],
        deliveries: [],
        assignees,
        message: "Unable to retrieve this application from Supabase.",
      };
    }

    if (!row) {
      return {
        state: "not_found",
        supabaseConfigured,
        isPreviewMode: false,
        emailProviderConfigured,
        whatsappProviderConfigured,
        application: null,
        events: [],
        deliveries: [],
        assignees,
        message:
          "No student participation application matched this identifier.",
      };
    }

    const application = mapSubmissionToParticipation(
      row as Record<string, unknown>,
      labelMap
    );

    const events: SubmissionEventRecord[] = [];
    try {
      const { data: eventRows } = await adminClient
        .from("submission_events")
        .select("*")
        .eq("submission_id", id)
        .order("created_at", { ascending: false })
        .limit(100);

      if (Array.isArray(eventRows)) {
        for (const raw of eventRows as Array<Record<string, unknown>>) {
          const actorId = raw.actor_membership_id
            ? String(raw.actor_membership_id)
            : null;
          const eventType = mapEventType(raw.event_type ?? raw.action);
          events.push({
            id: String(raw.id ?? ""),
            submissionId: id,
            eventType,
            actorLabel: actorId
              ? labelMap.get(actorId) ?? `Admin (${actorId.slice(0, 8)})`
              : "System",
            summary: String(
              raw.summary ?? raw.action ?? eventType.replaceAll("_", " ")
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
          });
        }
      }
    } catch {
      // Leave empty if unavailable.
    }

    const deliveries: NotificationDeliveryRecord[] = [];
    if (flags.canViewNotifications) {
      try {
        const { data: deliveryRows } = await adminClient
          .from("notification_deliveries")
          .select("*")
          .eq("submission_id", id)
          .order("created_at", { ascending: false })
          .limit(50);

        if (Array.isArray(deliveryRows)) {
          for (const raw of deliveryRows as Array<Record<string, unknown>>) {
            deliveries.push({
              id: String(raw.id ?? ""),
              submissionId: id,
              channel: mapChannel(raw.channel ?? raw.provider),
              status: String(raw.status ?? "unknown"),
              recipient: raw.recipient ? String(raw.recipient) : null,
              errorMessage: raw.error_message ? String(raw.error_message) : null,
              createdAt: String(raw.created_at ?? new Date().toISOString()),
            });
          }
        }
      } catch {
        // Leave empty if unavailable.
      }
    }

    return {
      state: "live",
      supabaseConfigured,
      isPreviewMode: false,
      emailProviderConfigured,
      whatsappProviderConfigured,
      application,
      events,
      deliveries,
      assignees,
      message: "Application record loaded.",
    };
  } catch {
    return {
      state: "unavailable",
      supabaseConfigured,
      isPreviewMode: false,
      emailProviderConfigured,
      whatsappProviderConfigured,
      application: null,
      events: [],
      deliveries: [],
      assignees: [],
      message: "An unexpected error occurred while loading this application.",
    };
  }
}
