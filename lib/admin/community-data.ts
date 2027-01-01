import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { formatRoleLabel } from "@/lib/admin/navigation";
import type { AssigneeOption, SubmissionEventRecord } from "@/lib/admin/inbox-types";
import {
  getCommunityPermissionFlags,
  type CommunityCategory,
  type CommunityDetailData,
  type CommunityListData,
  type CommunityRecord,
  type CommunityStatus,
  type CommunitySummaryCounts,
} from "@/lib/admin/community-types";

const EMPTY_COUNTS: CommunitySummaryCounts = {
  total: null,
  pendingReview: null,
  approved: null,
  rejectedOrArchived: null,
};

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("could not find the table");
}

function normalizeCommunityStatus(raw: unknown): CommunityStatus {
  const value = String(raw ?? "new")
    .trim()
    .toLowerCase()
    .replaceAll("-", "_")
    .replaceAll(" ", "_");

  if (value === "approved" || value === "accepted") return "approved";
  if (value === "rejected" || value === "declined") return "rejected";
  if (value === "archived") return "archived";
  if (
    value === "revisions_requested" ||
    value === "awaiting_response" ||
    value === "needs_revision" ||
    value === "info_requested"
  ) {
    return "revisions_requested";
  }
  if (value === "under_review" || value === "in_progress" || value === "reviewing") {
    return "under_review";
  }
  return "pending_review";
}

function normalizeCategory(
  raw: unknown,
  metadata: Record<string, unknown>
): CommunityCategory {
  const candidates = [
    raw,
    metadata.category,
    metadata.topic,
    metadata.contribution_type,
  ]
    .filter(Boolean)
    .map((v) => String(v).toLowerCase());

  for (const val of candidates) {
    if (val.includes("opinion") || val.includes("perspective")) return "opinions";
    if (val.includes("discuss") || val.includes("debate") || val.includes("topic")) {
      return "discussions";
    }
    if (
      val.includes("show") ||
      val.includes("challenge") ||
      val.includes("suggest") ||
      val.includes("idea")
    ) {
      return "show_suggestions";
    }
    if (val.includes("story") || val.includes("stories")) return "community_stories";
    if (val.includes("feedback")) return "feedback";
  }

  return "other";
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
  details: Array<{ label: string; value: string }>;
  attachments: Array<{ label: string; url: string }>;
} {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { record: {}, details: [], attachments: [] };
  }

  const record = raw as Record<string, unknown>;
  const details: Array<{ label: string; value: string }> = [];
  const attachments: Array<{ label: string; url: string }> = [];

  for (const [key, value] of Object.entries(record)) {
    if (value === null || value === undefined || value === "") continue;
    if (typeof value === "object") continue;
    const str = String(value).trim();
    if (!str) continue;

    if (isSafeHttpUrl(str)) {
      attachments.push({ label: formatFieldLabel(key), url: str });
    } else {
      details.push({ label: formatFieldLabel(key), value: str });
    }
  }

  return { record, details, attachments };
}

function mapEventType(raw: unknown): SubmissionEventRecord["eventType"] {
  const value = String(raw ?? "").toLowerCase();
  if (value.includes("status") || value.includes("moderat")) return "status_change";
  if (value.includes("assign")) return "assignment";
  if (value.includes("note")) return "internal_note";
  if (value.includes("response") || value.includes("reply")) return "response";
  if (value.includes("notif")) return "notification";
  return "created";
}

async function loadActiveModerators(): Promise<{
  moderators: AssigneeOption[];
  labelMap: Map<string, string>;
}> {
  const moderators: AssigneeOption[] = [];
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
        moderators.push({
          membershipId: id,
          label,
          roles: activeRoles,
        });
        labelMap.set(id, label);
      }
    }
  } catch {
    // Do not invent moderator accounts.
  }

  return { moderators, labelMap };
}

function mapSubmissionToCommunity(
  raw: Record<string, unknown>,
  labelMap: Map<string, string>
): CommunityRecord {
  const { record, details, attachments } = parseMetadata(raw.metadata ?? raw.details);
  const content = String(raw.message ?? raw.body ?? raw.content ?? "");
  const preview =
    content.length > 180 ? `${content.slice(0, 177).trimEnd()}...` : content;
  const assignedId = raw.assigned_to_membership_id
    ? String(raw.assigned_to_membership_id)
    : raw.assigned_membership_id
    ? String(raw.assigned_membership_id)
    : null;
  const rawStatus = String(raw.status ?? "new");

  return {
    id: String(raw.id ?? ""),
    title: String(raw.subject ?? raw.title ?? "Community contribution"),
    category: normalizeCategory(raw.category ?? raw.topic, record),
    status: normalizeCommunityStatus(rawStatus),
    rawStatus,
    contributorName: String(raw.sender_name ?? raw.name ?? "Anonymous contributor"),
    contributorEmail: raw.sender_email
      ? String(raw.sender_email)
      : raw.email
      ? String(raw.email)
      : null,
    preview,
    content,
    supportingDetails: details,
    attachments,
    assignedMembershipId: assignedId,
    assignedModeratorLabel: assignedId
      ? labelMap.get(assignedId) ?? `Admin (${assignedId.slice(0, 8)})`
      : null,
    createdAt: String(raw.created_at ?? new Date().toISOString()),
    updatedAt: String(raw.updated_at ?? raw.created_at ?? new Date().toISOString()),
  };
}

export async function getCommunityListData(
  admin: AdminContext | null,
  options?: { preview?: boolean }
): Promise<CommunityListData> {
  const supabaseConfigured = isSupabaseAdminConfigured();
  const isPreviewMode = Boolean(options?.preview);

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      supabaseConfigured,
      isPreviewMode,
      contributions: [],
      moderators: [],
      counts: EMPTY_COUNTS,
      message: isPreviewMode
        ? "UI preview mode: connect Supabase and sign in with submissions.moderate, submissions.view, or submissions.manage to load community contributions."
        : "Supabase environment variables are not configured.",
    };
  }

  const flags = getCommunityPermissionFlags(admin.permissions);
  if (!flags.canView) {
    return {
      state: "restricted",
      supabaseConfigured,
      isPreviewMode,
      contributions: [],
      moderators: [],
      counts: EMPTY_COUNTS,
      message:
        "Your assigned role does not include submissions.moderate, submissions.view, or submissions.manage.",
    };
  }

  const adminClient = createAdminClient();

  try {
    const { moderators, labelMap } = await loadActiveModerators();

    const { data: rows, error } = await adminClient
      .from("submissions")
      .select("*")
      .eq("type", "community")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      if (isMissingTableError(error)) {
        return {
          state: "awaiting_schema",
          supabaseConfigured,
          isPreviewMode,
          contributions: [],
          moderators,
          counts: EMPTY_COUNTS,
          message:
            "The public.submissions table is not yet available in Supabase.",
        };
      }
      return {
        state: "unavailable",
        supabaseConfigured,
        isPreviewMode,
        contributions: [],
        moderators,
        counts: EMPTY_COUNTS,
        message: "Community contributions could not be retrieved from Supabase.",
      };
    }

    const contributions = Array.isArray(rows)
      ? rows.map((row) =>
          mapSubmissionToCommunity(row as Record<string, unknown>, labelMap)
        )
      : [];

    const counts: CommunitySummaryCounts = {
      total: contributions.length,
      pendingReview: contributions.filter((c) => c.status === "pending_review").length,
      approved: contributions.filter((c) => c.status === "approved").length,
      rejectedOrArchived: contributions.filter(
        (c) => c.status === "rejected" || c.status === "archived"
      ).length,
    };

    return {
      state: "live",
      supabaseConfigured,
      isPreviewMode,
      contributions,
      moderators,
      counts,
      message: "Loaded from public.submissions (type = 'community').",
    };
  } catch {
    return {
      state: "unavailable",
      supabaseConfigured,
      isPreviewMode,
      contributions: [],
      moderators: [],
      counts: EMPTY_COUNTS,
      message: "An unexpected error occurred while loading community contributions.",
    };
  }
}

export async function getCommunityDetailData(
  admin: AdminContext | null,
  id: string
): Promise<CommunityDetailData> {
  const supabaseConfigured = isSupabaseAdminConfigured();

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      supabaseConfigured,
      isPreviewMode: false,
      contribution: null,
      events: [],
      moderators: [],
      message: "Supabase environment variables are not configured.",
    };
  }

  const flags = getCommunityPermissionFlags(admin.permissions);
  if (!flags.canView) {
    return {
      state: "restricted",
      supabaseConfigured,
      isPreviewMode: false,
      contribution: null,
      events: [],
      moderators: [],
      message:
        "Your assigned role does not include submissions.moderate, submissions.view, or submissions.manage.",
    };
  }

  const adminClient = createAdminClient();

  try {
    const { moderators, labelMap } = await loadActiveModerators();

    const { data: row, error } = await adminClient
      .from("submissions")
      .select("*")
      .eq("id", id)
      .eq("type", "community")
      .maybeSingle();

    if (error) {
      if (isMissingTableError(error)) {
        return {
          state: "awaiting_schema",
          supabaseConfigured,
          isPreviewMode: false,
          contribution: null,
          events: [],
          moderators,
          message:
            "The public.submissions table is not yet available in Supabase.",
        };
      }
      return {
        state: "unavailable",
        supabaseConfigured,
        isPreviewMode: false,
        contribution: null,
        events: [],
        moderators,
        message: "Unable to retrieve this contribution from Supabase.",
      };
    }

    if (!row) {
      return {
        state: "not_found",
        supabaseConfigured,
        isPreviewMode: false,
        contribution: null,
        events: [],
        moderators,
        message: "No community contribution matched this identifier.",
      };
    }

    const contribution = mapSubmissionToCommunity(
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

    return {
      state: "live",
      supabaseConfigured,
      isPreviewMode: false,
      contribution,
      events,
      moderators,
      message: "Community contribution loaded.",
    };
  } catch {
    return {
      state: "unavailable",
      supabaseConfigured,
      isPreviewMode: false,
      contribution: null,
      events: [],
      moderators: [],
      message: "An unexpected error occurred while loading this contribution.",
    };
  }
}
