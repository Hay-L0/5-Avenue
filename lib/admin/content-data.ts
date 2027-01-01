import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { hasAdminPermission } from "@/lib/admin/navigation";
import type {
  ContentLibraryData,
  ContentRecord,
  ContentStatus,
} from "@/lib/admin/content-types";

const EMPTY_COUNTS: Record<ContentStatus, number | null> = {
  published: null,
  draft: null,
  scheduled: null,
  archived: null,
};

function isPostgrestMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("could not find the table");
}

function normalizeStatus(raw: unknown): ContentStatus {
  const value = String(raw ?? "draft").toLowerCase();
  if (
    value === "published" ||
    value === "draft" ||
    value === "scheduled" ||
    value === "archived"
  ) {
    return value;
  }
  return "draft";
}

function mapContentRow(row: Record<string, unknown>): ContentRecord {
  return {
    id: String(row.id ?? ""),
    title: String(row.title ?? "Untitled"),
    shortDescription: String(row.short_description ?? row.summary ?? ""),
    fullDescription: String(row.full_description ?? row.description ?? ""),
    category: String(row.category ?? row.category_name ?? "General entertainment"),
    status: normalizeStatus(row.status),
    thumbnailUrl: row.thumbnail_url ? String(row.thumbnail_url) : null,
    youtubeUrl: row.youtube_url ? String(row.youtube_url) : null,
    duration: row.duration ? String(row.duration) : null,
    publishedAt: row.published_at ? String(row.published_at) : null,
    updatedAt: String(row.updated_at ?? row.created_at ?? new Date().toISOString()),
    authorLabel: row.author_name ? String(row.author_name) : null,
    isFeatured: Boolean(row.is_featured ?? false),
  };
}

export async function getContentLibraryData(
  admin: AdminContext | null,
  options?: { preview?: boolean }
): Promise<ContentLibraryData> {
  const supabaseConfigured = isSupabaseAdminConfigured();
  const isPreviewMode = Boolean(options?.preview);

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      supabaseConfigured,
      isPreviewMode,
      categoriesBackendReady: false,
      items: [],
      statusCounts: EMPTY_COUNTS,
      message: isPreviewMode
        ? "UI preview mode: no live Supabase session or content table is connected."
        : "Connect Supabase environment variables to query content records.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "content.view")) {
    return {
      state: "restricted",
      supabaseConfigured,
      isPreviewMode,
      categoriesBackendReady: false,
      items: [],
      statusCounts: EMPTY_COUNTS,
      message: "Your assigned role does not include the content.view permission.",
    };
  }

  const adminClient = createAdminClient();

  try {
    const { data, error } = await adminClient
      .from("content_items")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(100);

    if (error) {
      if (isPostgrestMissingTableError(error)) {
        return {
          state: "awaiting_schema",
          supabaseConfigured,
          isPreviewMode,
          categoriesBackendReady: false,
          items: [],
          statusCounts: EMPTY_COUNTS,
          message:
            "No public.content_items table exists in Supabase yet. Add the content schema migration before creating or publishing records.",
        };
      }

      return {
        state: "unavailable",
        supabaseConfigured,
        isPreviewMode,
        categoriesBackendReady: false,
        items: [],
        statusCounts: EMPTY_COUNTS,
        message: "Content records could not be retrieved from the database.",
      };
    }

    const items = Array.isArray(data)
      ? data.map((row) => mapContentRow(row as Record<string, unknown>))
      : [];

    const counts: Record<ContentStatus, number> = {
      published: 0,
      draft: 0,
      scheduled: 0,
      archived: 0,
    };

    for (const item of items) {
      counts[item.status] += 1;
    }

    return {
      state: "live",
      supabaseConfigured,
      isPreviewMode,
      categoriesBackendReady: false,
      items,
      statusCounts: counts,
      message: "Content library loaded from public.content_items.",
    };
  } catch {
    return {
      state: "unavailable",
      supabaseConfigured,
      isPreviewMode,
      categoriesBackendReady: false,
      items: [],
      statusCounts: EMPTY_COUNTS,
      message: "An error occurred while loading content records.",
    };
  }
}

export async function getContentItemById(
  admin: AdminContext,
  id: string
): Promise<{
  state: "live" | "not_found" | "awaiting_schema" | "restricted" | "unavailable";
  item: ContentRecord | null;
  message: string;
}> {
  if (!hasAdminPermission(admin.permissions, "content.view")) {
    return {
      state: "restricted",
      item: null,
      message: "Your assigned role does not include content.view.",
    };
  }

  if (!isSupabaseAdminConfigured()) {
    return {
      state: "unavailable",
      item: null,
      message: "Supabase environment variables are not configured.",
    };
  }

  const adminClient = createAdminClient();

  try {
    const { data, error } = await adminClient
      .from("content_items")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      if (isPostgrestMissingTableError(error)) {
        return {
          state: "awaiting_schema",
          item: null,
          message: "No public.content_items table exists in Supabase yet.",
        };
      }
      return {
        state: "unavailable",
        item: null,
        message: "Unable to load this content record.",
      };
    }

    if (!data) {
      return {
        state: "not_found",
        item: null,
        message: "Content record not found.",
      };
    }

    return {
      state: "live",
      item: mapContentRow(data as Record<string, unknown>),
      message: "Content record loaded.",
    };
  } catch {
    return {
      state: "unavailable",
      item: null,
      message: "An unexpected error occurred while loading this record.",
    };
  }
}
