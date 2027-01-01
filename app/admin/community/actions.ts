"use server";

import { revalidatePath } from "next/cache";

import { getAdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { hasAdminPermission } from "@/lib/admin/navigation";
import {
  COMMUNITY_STATUS_META,
  communityNoteSchema,
  type CommunityStatus,
} from "@/lib/admin/community-types";

export type CommunityActionResult = {
  ok: boolean;
  code:
    | "ok"
    | "unauthenticated"
    | "forbidden"
    | "unconfigured"
    | "not_found"
    | "validation_error"
    | "server_error";
  message: string;
};

async function verifyCommunityRow(submissionId: string): Promise<boolean> {
  const adminClient = createAdminClient();
  const { data } = await adminClient
    .from("submissions")
    .select("id, type")
    .eq("id", submissionId)
    .eq("type", "community")
    .maybeSingle();

  return Boolean(data);
}

export async function updateCommunityStatusAction(
  submissionId: string,
  nextStatus: CommunityStatus
): Promise<CommunityActionResult> {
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
      message: "Sign in as an active moderator to update status.",
    };
  }

  if (
    !hasAdminPermission(admin.permissions, "submissions.moderate") &&
    !hasAdminPermission(admin.permissions, "submissions.manage")
  ) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks submissions.moderate or submissions.manage.",
    };
  }

  const meta = COMMUNITY_STATUS_META[nextStatus];
  if (!meta) {
    return {
      ok: false,
      code: "validation_error",
      message: "Unsupported moderation status.",
    };
  }

  const exists = await verifyCommunityRow(submissionId);
  if (!exists) {
    return {
      ok: false,
      code: "not_found",
      message: "This record is not a community contribution.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { error } = await adminClient
      .from("submissions")
      .update({ status: meta.dbValue, updated_at: new Date().toISOString() })
      .eq("id", submissionId)
      .eq("type", "community");

    if (error) {
      return {
        ok: false,
        code: "server_error",
        message:
          "The current submissions schema rejected this moderation status value.",
      };
    }

    await adminClient.from("submission_events").insert({
      submission_id: submissionId,
      actor_membership_id: admin.membershipId,
      event_type: "status_change",
      summary: `Moderation status set to ${meta.label}`,
      is_internal: true,
    });

    revalidatePath("/admin/community");
    revalidatePath(`/admin/community/${submissionId}`);
    return {
      ok: true,
      code: "ok",
      message: `Contribution marked as ${meta.label}.`,
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while updating moderation status.",
    };
  }
}

export async function assignCommunityModeratorAction(
  submissionId: string,
  membershipId: string | null
): Promise<CommunityActionResult> {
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
      message: "Sign in as an active administrator to assign moderators.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "submissions.assign")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the submissions.assign permission.",
    };
  }

  const exists = await verifyCommunityRow(submissionId);
  if (!exists) {
    return {
      ok: false,
      code: "not_found",
      message: "This record is not a community contribution.",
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
        message: "Selected moderator is not an active administrator.",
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
      .eq("type", "community");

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
        ? `Moderator assigned (${membershipId.slice(0, 8)})`
        : "Moderator assignment cleared",
      is_internal: true,
    });

    revalidatePath("/admin/community");
    revalidatePath(`/admin/community/${submissionId}`);
    return {
      ok: true,
      code: "ok",
      message: membershipId ? "Moderator assigned." : "Assignment cleared.",
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "Unable to save moderator assignment.",
    };
  }
}

export async function addCommunityNoteAction(
  submissionId: string,
  note: string
): Promise<CommunityActionResult> {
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
      message: "Sign in as an active moderator to save notes.",
    };
  }

  if (
    !hasAdminPermission(admin.permissions, "submissions.moderate") &&
    !hasAdminPermission(admin.permissions, "submissions.manage") &&
    !hasAdminPermission(admin.permissions, "submissions.respond")
  ) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role does not permit adding moderator notes.",
    };
  }

  const parsed = communityNoteSchema.safeParse({ submissionId, note });
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation_error",
      message: parsed.error.issues[0]?.message ?? "Invalid note.",
    };
  }

  const exists = await verifyCommunityRow(submissionId);
  if (!exists) {
    return {
      ok: false,
      code: "not_found",
      message: "This record is not a community contribution.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { error } = await adminClient.from("submission_events").insert({
      submission_id: parsed.data.submissionId,
      actor_membership_id: admin.membershipId,
      event_type: "internal_note",
      summary: "Private moderator note added",
      note: parsed.data.note,
      is_internal: true,
    });

    if (error) {
      return {
        ok: false,
        code: "server_error",
        message: "Unable to save internal moderator note to submission_events.",
      };
    }

    revalidatePath(`/admin/community/${submissionId}`);
    return {
      ok: true,
      code: "ok",
      message: "Private moderator note saved (never visible publicly).",
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while saving this note.",
    };
  }
}
