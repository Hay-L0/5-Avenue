"use server";

import { revalidatePath } from "next/cache";

import { getAdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { hasAdminPermission } from "@/lib/admin/navigation";
import {
  isEmailProviderConfigured,
  isWhatsappProviderConfigured,
} from "@/lib/admin/inbox-data";
import {
  internalNoteSchema,
  responseComposerSchema,
  type SubmissionStatus,
} from "@/lib/admin/inbox-types";

export type InboxActionResult = {
  ok: boolean;
  code:
    | "ok"
    | "unauthenticated"
    | "forbidden"
    | "unconfigured"
    | "provider_unconfigured"
    | "validation_error"
    | "server_error";
  message: string;
};

async function verifySubmissionScope(
  submissionId: string,
  allowCommunityModerator: boolean,
  permissions: readonly string[]
): Promise<{ allowed: boolean; message?: string }> {
  const hasGlobal =
    hasAdminPermission(permissions, "submissions.manage") ||
    hasAdminPermission(permissions, "submissions.view");
  const isMod = hasAdminPermission(permissions, "submissions.moderate");

  if (hasGlobal) return { allowed: true };
  if (!allowCommunityModerator || !isMod) {
    return { allowed: false, message: "Insufficient permissions for this submission." };
  }

  const adminClient = createAdminClient();
  const { data } = await adminClient
    .from("submissions")
    .select("type")
    .eq("id", submissionId)
    .maybeSingle();

  if (!data || String(data.type) !== "community") {
    return {
      allowed: false,
      message: "Community moderators may only act on community submissions.",
    };
  }

  return { allowed: true };
}

export async function updateSubmissionStatusAction(
  submissionId: string,
  nextStatus: SubmissionStatus
): Promise<InboxActionResult> {
  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      code: "unconfigured",
      message: "Supabase environment variables are not configured.",
    };
  }

  const admin = await getAdminContext();
  if (!admin) {
    return {
      ok: false,
      code: "unauthenticated",
      message: "Sign in as an active administrator to update status.",
    };
  }

  if (
    !hasAdminPermission(admin.permissions, "submissions.manage") &&
    !hasAdminPermission(admin.permissions, "submissions.moderate")
  ) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the submissions.manage permission.",
    };
  }

  const scope = await verifySubmissionScope(
    submissionId,
    true,
    admin.permissions
  );
  if (!scope.allowed) {
    return { ok: false, code: "forbidden", message: scope.message ?? "Access denied." };
  }

  const adminClient = createAdminClient();
  try {
    const { error } = await adminClient
      .from("submissions")
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq("id", submissionId);

    if (error) {
      return {
        ok: false,
        code: "server_error",
        message: "Unable to update submission status. Confirm the schema supports status updates.",
      };
    }

    // Record audit trail event where submission_events accepts writes.
    await adminClient.from("submission_events").insert({
      submission_id: submissionId,
      actor_membership_id: admin.membershipId,
      event_type: "status_change",
      summary: `Status changed to ${nextStatus.replaceAll("_", " ")}`,
      is_internal: true,
    });

    revalidatePath("/admin/inbox");
    return {
      ok: true,
      code: "ok",
      message: `Status updated to ${nextStatus.replaceAll("_", " ")}.`,
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while updating status.",
    };
  }
}

export async function toggleSubmissionReadAction(
  submissionId: string,
  isRead: boolean
): Promise<InboxActionResult> {
  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      code: "unconfigured",
      message: "Supabase environment variables are not configured.",
    };
  }

  const admin = await getAdminContext();
  if (!admin) {
    return {
      ok: false,
      code: "unauthenticated",
      message: "Sign in as an active administrator.",
    };
  }

  if (
    !hasAdminPermission(admin.permissions, "submissions.manage") &&
    !hasAdminPermission(admin.permissions, "submissions.moderate")
  ) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the submissions.manage permission.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { error } = await adminClient
      .from("submissions")
      .update({ is_read: isRead, updated_at: new Date().toISOString() })
      .eq("id", submissionId);

    if (error) {
      return {
        ok: false,
        code: "server_error",
        message: "Read state column is unavailable in the current submissions table.",
      };
    }

    revalidatePath("/admin/inbox");
    return {
      ok: true,
      code: "ok",
      message: isRead ? "Marked as read." : "Marked as unread.",
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "Unable to update read state.",
    };
  }
}

export async function assignSubmissionAction(
  submissionId: string,
  membershipId: string | null
): Promise<InboxActionResult> {
  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      code: "unconfigured",
      message: "Supabase environment variables are not configured.",
    };
  }

  const admin = await getAdminContext();
  if (!admin) {
    return {
      ok: false,
      code: "unauthenticated",
      message: "Sign in as an active administrator to assign submissions.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "submissions.assign")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the submissions.assign permission.",
    };
  }

  const adminClient = createAdminClient();

  // Verify the assignee is genuinely active before assigning.
  if (membershipId) {
    const { data: target, error: targetError } = await adminClient
      .from("admin_memberships")
      .select("id, is_active")
      .eq("id", membershipId)
      .maybeSingle();

    if (targetError || !target || !target.is_active) {
      return {
        ok: false,
        code: "validation_error",
        message: "Selected administrator is not active and cannot be assigned.",
      };
    }
  }

  try {
    const { error } = await adminClient
      .from("submissions")
      .update({
        assigned_to_membership_id: membershipId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", submissionId);

    if (error) {
      return {
        ok: false,
        code: "server_error",
        message:
          "Assignment column is unavailable in the current submissions table.",
      };
    }

    await adminClient.from("submission_events").insert({
      submission_id: submissionId,
      actor_membership_id: admin.membershipId,
      event_type: "assignment",
      summary: membershipId
        ? `Assigned to admin (${membershipId.slice(0, 8)})`
        : "Submission unassigned",
      is_internal: true,
    });

    revalidatePath("/admin/inbox");
    return {
      ok: true,
      code: "ok",
      message: membershipId
        ? "Submission assigned."
        : "Assignment cleared.",
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "Unable to save assignment.",
    };
  }
}

export async function addInternalNoteAction(
  submissionId: string,
  note: string
): Promise<InboxActionResult> {
  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      code: "unconfigured",
      message: "Supabase environment variables are not configured.",
    };
  }

  const admin = await getAdminContext();
  if (!admin) {
    return {
      ok: false,
      code: "unauthenticated",
      message: "Sign in as an active administrator to add internal notes.",
    };
  }

  if (
    !hasAdminPermission(admin.permissions, "submissions.manage") &&
    !hasAdminPermission(admin.permissions, "submissions.respond") &&
    !hasAdminPermission(admin.permissions, "submissions.moderate")
  ) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role does not allow adding internal notes.",
    };
  }

  const parsed = internalNoteSchema.safeParse({ submissionId, note });
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation_error",
      message: parsed.error.issues[0]?.message ?? "Invalid internal note.",
    };
  }

  const scope = await verifySubmissionScope(
    submissionId,
    true,
    admin.permissions
  );
  if (!scope.allowed) {
    return { ok: false, code: "forbidden", message: scope.message ?? "Access denied." };
  }

  const adminClient = createAdminClient();
  try {
    const { error } = await adminClient.from("submission_events").insert({
      submission_id: parsed.data.submissionId,
      actor_membership_id: admin.membershipId,
      event_type: "internal_note",
      summary: "Internal note added",
      note: parsed.data.note,
      is_internal: true,
    });

    if (error) {
      return {
        ok: false,
        code: "server_error",
        message: "Unable to write internal note to submission_events.",
      };
    }

    revalidatePath("/admin/inbox");
    return {
      ok: true,
      code: "ok",
      message: "Internal note saved (never visible to senders).",
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while saving this note.",
    };
  }
}

export async function sendSubmissionResponseAction(payload: {
  submissionId: string;
  channel: "email" | "whatsapp";
  subject?: string;
  body: string;
}): Promise<InboxActionResult> {
  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      code: "unconfigured",
      message: "Supabase environment variables are not configured.",
    };
  }

  const admin = await getAdminContext();
  if (!admin) {
    return {
      ok: false,
      code: "unauthenticated",
      message: "Sign in as an active administrator to respond.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "submissions.respond")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the submissions.respond permission.",
    };
  }

  const parsed = responseComposerSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation_error",
      message: parsed.error.issues[0]?.message ?? "Review your response message.",
    };
  }

  const providerReady =
    parsed.data.channel === "email"
      ? isEmailProviderConfigured()
      : isWhatsappProviderConfigured();

  // Never pretend a message was sent or fabricate notification_deliveries records.
  if (!providerReady) {
    return {
      ok: false,
      code: "provider_unconfigured",
      message:
        parsed.data.channel === "email"
          ? "Email provider is not configured. No message was sent and the submission remains unchanged."
          : "WhatsApp provider is not configured. No message was sent and the submission remains unchanged.",
    };
  }

  return {
    ok: false,
    code: "provider_unconfigured",
    message:
      "Outbound provider dispatch handler has not been wired yet. The original submission remains safe.",
  };
}
