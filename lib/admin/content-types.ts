import { z } from "zod";
import { hasAdminPermission } from "@/lib/admin/navigation";
import { extractYouTubeVideoId } from "@/lib/admin/youtube";

export type ContentStatus = "published" | "draft" | "scheduled" | "archived";

export const CONTENT_STATUS_META: Record<
  ContentStatus,
  {
    label: string;
    description: string;
  }
> = {
  published: {
    label: "Published",
    description: "Visible on the public website.",
  },
  draft: {
    label: "Draft",
    description: "Work in progress, visible only to administrators.",
  },
  scheduled: {
    label: "Scheduled",
    description: "Queued for release at a specified date and time.",
  },
  archived: {
    label: "Archived",
    description: "Removed from active public listings.",
  },
};

export const CONTENT_STATUS_ORDER: ContentStatus[] = [
  "published",
  "draft",
  "scheduled",
  "archived",
];

/**
 * Editorial content direction categories matching The 5th Avenue brand brief
 * and public website sections. These are NOT backed by a database table yet.
 */
export type EditorialCategoryPreset = {
  slug: string;
  label: string;
  description: string;
};

export const EDITORIAL_CATEGORY_PRESETS: EditorialCategoryPreset[] = [
  {
    slug: "debates",
    label: "Debates",
    description: "Campus opinions, structured arguments, and unfiltered discussions.",
  },
  {
    slug: "interviews",
    label: "Interviews",
    description: "Student spotlights, guest conversations, and campus voices.",
  },
  {
    slug: "game-shows",
    label: "Game shows",
    description: "Competitive formats and student-versus-student studio games.",
  },
  {
    slug: "challenges",
    label: "Challenges",
    description: "Spontaneous campus challenges and participatory productions.",
  },
  {
    slug: "comedy",
    label: "Comedy",
    description: "Skits, relatable student humour, and spontaneous light moments.",
  },
  {
    slug: "general-entertainment",
    label: "General entertainment",
    description: "Culture drops, event coverage, and behind-the-scenes features.",
  },
];

export type ContentRecord = {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  status: ContentStatus;
  thumbnailUrl: string | null;
  youtubeUrl: string | null;
  duration: string | null;
  publishedAt: string | null;
  updatedAt: string;
  authorLabel: string | null;
  isFeatured: boolean;
};

export type ContentPermissionFlags = {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canPublish: boolean;
  canDelete: boolean;
  canManageFeatured: boolean;
  canManageCategories: boolean;
};

export function getContentPermissionFlags(
  permissions: readonly string[] | undefined
): ContentPermissionFlags {
  return {
    canView: hasAdminPermission(permissions, "content.view"),
    canCreate: hasAdminPermission(permissions, "content.create"),
    canEdit: hasAdminPermission(permissions, "content.edit"),
    canPublish: hasAdminPermission(permissions, "content.publish"),
    canDelete: hasAdminPermission(permissions, "content.delete"),
    canManageFeatured:
      hasAdminPermission(permissions, "homepage.manage") ||
      hasAdminPermission(permissions, "content.publish"),
    canManageCategories: hasAdminPermission(permissions, "shows.manage"),
  };
}

export type ContentFormValues = {
  title: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  thumbnailUrl: string;
  youtubeUrl: string;
  duration: string;
  status: ContentStatus;
  publishedAt: string;
  isFeatured: boolean;
};

export const contentFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Enter a title of at least 3 characters.")
    .max(140, "Keep the title under 140 characters."),
  shortDescription: z
    .string()
    .trim()
    .max(280, "Keep the short description under 280 characters.")
    .default(""),
  fullDescription: z
    .string()
    .trim()
    .max(5000, "Keep the full description under 5,000 characters.")
    .default(""),
  category: z.string().trim().min(1, "Select a content category."),
  thumbnailUrl: z
    .string()
    .trim()
    .refine((val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    }, "Enter a valid HTTP or HTTPS image URL."),
  youtubeUrl: z
    .string()
    .trim()
    .refine((val) => {
      if (!val) return true;
      return extractYouTubeVideoId(val) !== null;
    }, "Enter a valid YouTube video URL (youtube.com/watch, youtu.be, /embed, or /shorts)."),
  duration: z
    .string()
    .trim()
    .refine((val) => {
      if (!val) return true;
      return /^\d{1,2}:\d{2}(:\d{2})?$/.test(val);
    }, "Use mm:ss or hh:mm:ss format (for example, 12:45).")
    .default(""),
  status: z.enum(["published", "draft", "scheduled", "archived"]),
  publishedAt: z.string().trim().default(""),
  isFeatured: z.boolean().default(false),
});

export type ContentBackendState =
  | "live"
  | "unconfigured"
  | "awaiting_schema"
  | "restricted"
  | "unavailable";

export type ContentLibraryData = {
  state: ContentBackendState;
  supabaseConfigured: boolean;
  isPreviewMode: boolean;
  categoriesBackendReady: boolean;
  items: ContentRecord[];
  statusCounts: Record<ContentStatus, number | null>;
  message: string;
};
