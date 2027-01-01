"use server";

import { revalidatePath } from "next/cache";

import { getAdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { hasAdminPermission } from "@/lib/admin/navigation";
import {
  contentFormSchema,
  type ContentFormValues,
  type ContentStatus,
} from "@/lib/admin/content-types";
import { parseYouTubeUrl } from "@/lib/admin/youtube";

export type ContentActionResult = {
  ok: boolean;
  code:
    | "ok"
    | "unauthenticated"
    | "forbidden"
    | "unconfigured"
    | "awaiting_schema"
    | "validation_error"
    | "server_error";
  message: string;
  fieldErrors?: Partial<Record<keyof ContentFormValues, string>>;
  recordId?: string;
};

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("could not find the table");
}

export async function saveContentAction(
  values: ContentFormValues,
  existingId?: string
): Promise<ContentActionResult> {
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
      message: "Sign in as an active administrator to save content.",
    };
  }

  const requiredPermission = existingId ? "content.edit" : "content.create";
  if (!hasAdminPermission(admin.permissions, requiredPermission)) {
    return {
      ok: false,
      code: "forbidden",
      message: `Your role lacks the ${requiredPermission} permission.`,
    };
  }

  const parsed = contentFormSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ContentFormValues, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ContentFormValues | undefined;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      code: "validation_error",
      message: "Review the highlighted fields before saving.",
      fieldErrors,
    };
  }

  const input = parsed.data;
  const canPublish = hasAdminPermission(admin.permissions, "content.publish");
  const canManageFeatured =
    hasAdminPermission(admin.permissions, "homepage.manage") || canPublish;

  // Enforce server-side separation between draft editing and publishing.
  if (input.status !== "draft" && !canPublish) {
    return {
      ok: false,
      code: "forbidden",
      message:
        "Your role lacks the content.publish permission required to publish, schedule, or archive content.",
    };
  }

  if (input.status === "scheduled" && !input.publishedAt) {
    return {
      ok: false,
      code: "validation_error",
      message: "Choose a publication date and time for scheduled content.",
      fieldErrors: {
        publishedAt: "Required when scheduling content.",
      },
    };
  }

  const parsedVideo = input.youtubeUrl ? parseYouTubeUrl(input.youtubeUrl) : null;
  const resolvedThumbnail =
    input.thumbnailUrl || parsedVideo?.thumbnailUrl || null;

  const payload = {
    title: input.title,
    short_description: input.shortDescription || null,
    full_description: input.fullDescription || null,
    category: input.category,
    thumbnail_url: resolvedThumbnail,
    youtube_url: parsedVideo?.watchUrl ?? null,
    duration: input.duration || null,
    status: input.status,
    published_at: input.publishedAt
      ? new Date(input.publishedAt).toISOString()
      : input.status === "published"
      ? new Date().toISOString()
      : null,
    is_featured: canManageFeatured ? input.isFeatured : false,
    updated_at: new Date().toISOString(),
  };

  const adminClient = createAdminClient();

  try {
    if (existingId) {
      const { data, error } = await adminClient
        .from("content_items")
        .update(payload)
        .eq("id", existingId)
        .select("id")
        .maybeSingle();

      if (error) {
        if (isMissingTableError(error)) {
          return {
            ok: false,
            code: "awaiting_schema",
            message:
              "No public.content_items table exists in Supabase yet. Apply the content schema migration before saving changes.",
          };
        }
        return {
          ok: false,
          code: "server_error",
          message: "Unable to update this content record.",
        };
      }

      revalidatePath("/admin/content");
      return {
        ok: true,
        code: "ok",
        message: "Content updated.",
        recordId: data?.id ? String(data.id) : existingId,
      };
    }

    const { data, error } = await adminClient
      .from("content_items")
      .insert({
        ...payload,
        created_by_membership_id: admin.membershipId,
      })
      .select("id")
      .maybeSingle();

    if (error) {
      if (isMissingTableError(error)) {
        return {
          ok: false,
          code: "awaiting_schema",
          message:
            "No public.content_items table exists in Supabase yet. Apply the content schema migration before creating records.",
        };
      }
      return {
        ok: false,
        code: "server_error",
        message: "Unable to create this content record.",
      };
    }

    revalidatePath("/admin/content");
    return {
      ok: true,
      code: "ok",
      message: "Content saved.",
      recordId: data?.id ? String(data.id) : undefined,
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while saving content.",
    };
  }
}

export async function updateContentStatusAction(
  id: string,
  nextStatus: ContentStatus
): Promise<ContentActionResult> {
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
      message: "Sign in as an active administrator to change publication status.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "content.publish")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the content.publish permission.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { error } = await adminClient
      .from("content_items")
      .update({
        status: nextStatus,
        published_at:
          nextStatus === "published" ? new Date().toISOString() : undefined,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      if (isMissingTableError(error)) {
        return {
          ok: false,
          code: "awaiting_schema",
          message: "No public.content_items table exists in Supabase yet.",
        };
      }
      return {
        ok: false,
        code: "server_error",
        message: "Unable to update publication status.",
      };
    }

    revalidatePath("/admin/content");
    return {
      ok: true,
      code: "ok",
      message: `Content status updated to ${nextStatus}.`,
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while updating status.",
    };
  }
}

export async function deleteContentAction(
  id: string
): Promise<ContentActionResult> {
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
      message: "Sign in as an active administrator to delete content.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "content.delete")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the content.delete permission.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { error } = await adminClient
      .from("content_items")
      .delete()
      .eq("id", id);

    if (error) {
      if (isMissingTableError(error)) {
        return {
          ok: false,
          code: "awaiting_schema",
          message: "No public.content_items table exists in Supabase yet.",
        };
      }
      return {
        ok: false,
        code: "server_error",
        message: "Unable to delete this content record.",
      };
    }

    revalidatePath("/admin/content");
    return {
      ok: true,
      code: "ok",
      message: "Content record deleted.",
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while deleting content.",
    };
  }
}
