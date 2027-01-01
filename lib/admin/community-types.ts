import { z } from "zod";
import { hasAdminPermission } from "@/lib/admin/navigation";
import type { AssigneeOption, SubmissionEventRecord } from "@/lib/admin/inbox-types";

export type CommunityStatus =
  | "pending_review"
  | "under_review"
  | "revisions_requested"
  | "approved"
  | "rejected"
  | "archived";

export const COMMUNITY_STATUS_ORDER: CommunityStatus[] = [
  "pending_review",
  "under_review",
  "revisions_requested",
  "approved",
  "rejected",
  "archived",
];

export const COMMUNITY_STATUS_META: Record<
  CommunityStatus,
  {
    label: string;
    description: string;
    dbValue: string;
  }
> = {
  pending_review: {
    label: "Pending review",
    description: "Submitted by the community and awaiting moderator triage.",
    dbValue: "new",
  },
  under_review: {
    label: "Under review",
    description: "Actively being read and evaluated by a moderator.",
    dbValue: "in_progress",
  },
  revisions_requested: {
    label: "Revisions requested",
    description: "Clarification or edits needed before approval.",
    dbValue: "awaiting_response",
  },
  approved: {
    label: "Approved",
    description: "Cleared for editorial consideration or campus publication.",
    dbValue: "approved",
  },
  rejected: {
    label: "Rejected",
    description: "Declined for publication or community programming.",
    dbValue: "rejected",
  },
  archived: {
    label: "Archived",
    description: "Retained for reference outside the active moderation queue.",
    dbValue: "archived",
  },
};

export type CommunityCategory =
  | "opinions"
  | "discussions"
  | "show_suggestions"
  | "community_stories"
  | "feedback"
  | "other";

export const COMMUNITY_CATEGORY_ORDER: CommunityCategory[] = [
  "opinions",
  "discussions",
  "show_suggestions",
  "community_stories",
  "feedback",
  "other",
];

export const COMMUNITY_CATEGORY_META: Record<
  CommunityCategory,
  {
    label: string;
  }
> = {
  opinions: { label: "Student opinions" },
  discussions: { label: "Discussion topics" },
  show_suggestions: { label: "Show & challenge ideas" },
  community_stories: { label: "Community stories" },
  feedback: { label: "General feedback" },
  other: { label: "Other contribution" },
};

export type CommunityRecord = {
  id: string;
  title: string;
  category: CommunityCategory;
  status: CommunityStatus;
  rawStatus: string;
  contributorName: string;
  contributorEmail: string | null;
  preview: string;
  content: string;
  supportingDetails: Array<{ label: string; value: string }>;
  attachments: Array<{ label: string; url: string }>;
  assignedMembershipId: string | null;
  assignedModeratorLabel: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CommunityPermissionFlags = {
  canView: boolean;
  canModerate: boolean;
  canAssign: boolean;
  canRespond: boolean;
};

export function getCommunityPermissionFlags(
  permissions: readonly string[] | undefined
): CommunityPermissionFlags {
  const canModerate =
    hasAdminPermission(permissions, "submissions.moderate") ||
    hasAdminPermission(permissions, "submissions.manage");

  return {
    canView: canModerate || hasAdminPermission(permissions, "submissions.view"),
    canModerate,
    canAssign: hasAdminPermission(permissions, "submissions.assign"),
    canRespond: hasAdminPermission(permissions, "submissions.respond"),
  };
}

export const communityNoteSchema = z.object({
  submissionId: z.string().min(1),
  note: z
    .string()
    .trim()
    .min(2, "Enter a moderator note of at least 2 characters.")
    .max(2000, "Keep moderator notes under 2,000 characters."),
});

export type CommunityBackendState =
  | "live"
  | "unconfigured"
  | "awaiting_schema"
  | "restricted"
  | "not_found"
  | "unavailable";

export type CommunitySummaryCounts = {
  total: number | null;
  pendingReview: number | null;
  approved: number | null;
  rejectedOrArchived: number | null;
};

export type CommunityListData = {
  state: CommunityBackendState;
  supabaseConfigured: boolean;
  isPreviewMode: boolean;
  contributions: CommunityRecord[];
  moderators: AssigneeOption[];
  counts: CommunitySummaryCounts;
  message: string;
};

export type CommunityDetailData = {
  state: CommunityBackendState;
  supabaseConfigured: boolean;
  isPreviewMode: boolean;
  contribution: CommunityRecord | null;
  events: SubmissionEventRecord[];
  moderators: AssigneeOption[];
  message: string;
};
