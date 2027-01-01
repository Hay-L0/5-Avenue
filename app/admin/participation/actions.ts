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
  PARTICIPATION_STATUS_META,
  participationNoteSchema,
  participationResponseSchema,
  type ParticipationStatus,
} from "@/lib/admin/participation-types";

export type ParticipationActionResult = {
  ok: boolean;
  code:
    | "ok"
    | "unauthenticated"
    | "forbidden"
    | "unconfigured"
    | "provider_unconfigured"
    | "not_found"
    | "validation_error"
    | "server_error";
  message: string;
};

async function verifyParticipationRow(submissionId: string): Promise<boolean> {
  const adminClient = createAdminClient();
  const { data } = await adminClient
    .from("submissions")
    .select("id, type")
    .eq("id", submissionId)
    .eq("type", "participation")
    .maybeSingle();

  return Boolean(data);
}

export async function updateParticipationStatusAction(
  submissionId: string,
  nextStatus: ParticipationStatus
): Promise<ParticipationActionResult> {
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
      message: "Sign in as an active administrator to review applications.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "submissions.manage")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the submissions.manage permission.",
    };
  }

  const meta = PARTICIPATION_STATUS_META[nextStatus];
  if (!meta) {
    return {
      ok: false,
      code: "validation_error",
      message: "Unsupported application status.",
    };
  }

  const exists = await verifyParticipationRow(submissionId);
  if (!exists) {
    return {
      ok: false,
      code: "not_found",
      message: "This record is not a student participation application.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { error } = await adminClient
      .from("submissions")
      .update({ status: meta.dbValue, updated_at: new Date().toISOString() })
      .eq("id", submissionId)
      .eq("type", "participation");

    if (error) {
      return {
        ok: false,
        code: "server_error",
        message:
          "The current submissions schema rejected this status value. Confirm supported status enum values in Supabase.",
      };
    }

    await adminClient.from("submission_events").insert({
      submission_id: submissionId,
      actor_membership_id: admin.membershipId,
      event_type: "status_change",
      summary: `Application status set to ${meta.label}`,
      is_internal: true,
    });

    revalidatePath("/admin/participation");
    revalidatePath(`/admin/participation/${submissionId}`);
    return {
      ok: true,
      code: "ok",
      message: `Application updated to ${meta.label}.`,
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while updating application status.",
    };
  }
}

export async function assignParticipationAction(
  submissionId: string,
  membershipId: string | null
): Promise<ParticipationActionResult> {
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
      message: "Sign in as an active administrator to assign reviewers.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "submissions.assign")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the submissions.assign permission.",
    };
  }

  const exists = await verifyParticipationRow(submissionId);
  if (!exists) {
    return {
      ok: false,
      code: "not_found",
      message: "This record is not a student participation application.",
    };
  }

  const adminClient = createAdminClient();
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
        message: "Selected reviewer is not an active administrator.",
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
      .eq("id", submissionId)
      .eq("type", "participation");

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
        ? `Reviewer assigned (${membershipId.slice(0, 8)})`
        : "Reviewer assignment cleared",
      is_internal: true,
    });

    revalidatePath("/admin/participation");
    revalidatePath(`/admin/participation/${submissionId}`);
    return {
      ok: true,
      code: "ok",
      message: membershipId ? "Reviewer assigned." : "Reviewer cleared.",
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "Unable to update reviewer assignment.",
    };
  }
}

export async function addParticipationNoteAction(
  submissionId: string,
  note: string
): Promise<ParticipationActionResult> {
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
    !hasAdminPermission(admin.permissions, "submissions.respond")
  ) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role does not allow adding internal reviewer notes.",
    };
  }

  const parsed = participationNoteSchema.safeParse({ submissionId, note });
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation_error",
      message: parsed.error.issues[0]?.message ?? "Invalid note.",
    };
  }

  const exists = await verifyParticipationRow(submissionId);
  if (!exists) {
    return {
      ok: false,
      code: "not_found",
      message: "This record is not a student participation application.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { error } = await adminClient.from("submission_events").insert({
      submission_id: parsed.data.submissionId,
      actor_membership_id: admin.membershipId,
      event_type: "internal_note",
      summary: "Private reviewer note added",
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

    revalidatePath(`/admin/participation/${submissionId}`);
    return {
      ok: true,
      code: "ok",
      message: "Private note saved (visible only to authorised admins).",
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while saving this note.",
    };
  }
}

export async function sendParticipationResponseAction(payload: {
  submissionId: string;
  channel: "email" | "whatsapp";
  subject?: string;
  body: string;
}): Promise<ParticipationActionResult> {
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
      message: "Sign in as an active administrator to contact applicants.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "submissions.respond")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the submissions.respond permission.",
    };
  }

  const parsed = participationResponseSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation_error",
      message: parsed.error.issues[0]?.message ?? "Review your message.",
    };
  }

  const exists = await verifyParticipationRow(parsed.data.submissionId);
  if (!exists) {
    return {
      ok: false,
      code: "not_found",
      message: "This record is not a student participation application.",
    };
  }

  const providerReady =
    parsed.data.channel === "email"
      ? isEmailProviderConfigured()
      : isWhatsappProviderConfigured();

  if (!providerReady) {
    return {
      ok: false,
      code: "provider_unconfigured",
      message:
        parsed.data.channel === "email"
          ? "Email provider is not configured. No decision email was sent and the application remains unchanged."
          : "WhatsApp provider is not configured. No WhatsApp message was sent and the application remains unchanged.",
    };
  }

  return {
    ok: false,
    code: "provider_unconfigured",
    message:
      "Outbound provider dispatch handler has not been wired yet. No message was delivered.",
  };
}
