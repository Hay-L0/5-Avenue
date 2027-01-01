import { z } from "zod";
import { hasAdminPermission } from "@/lib/admin/navigation";
import type {
  AssigneeOption,
  NotificationDeliveryRecord,
  SubmissionEventRecord,
} from "@/lib/admin/inbox-types";

export type ParticipationStatus =
  | "awaiting_review"
  | "under_review"
  | "info_requested"
  | "accepted"
  | "rejected"
  | "archived";

export const PARTICIPATION_STATUS_ORDER: ParticipationStatus[] = [
  "awaiting_review",
  "under_review",
  "info_requested",
  "accepted",
  "rejected",
  "archived",
];

export const PARTICIPATION_STATUS_META: Record<
  ParticipationStatus,
  {
    label: string;
    description: string;
    dbValue: string;
    tone: "default" | "accent" | "dark" | "muted" | "danger";
  }
> = {
  awaiting_review: {
    label: "Awaiting review",
    description: "Received and waiting for initial team review.",
    dbValue: "new",
    tone: "accent",
  },
  under_review: {
    label: "Under review",
    description: "Actively being evaluated by the production desk.",
    dbValue: "in_progress",
    tone: "dark",
  },
  info_requested: {
    label: "Info requested",
    description: "Additional details requested from the applicant.",
    dbValue: "awaiting_response",
    tone: "default",
  },
  accepted: {
    label: "Accepted",
    description: "Approved to join the selected 5th Avenue track.",
    dbValue: "accepted",
    tone: "dark",
  },
  rejected: {
    label: "Rejected",
    description: "Not selected for this recruitment cycle.",
    dbValue: "rejected",
    tone: "danger",
  },
  archived: {
    label: "Archived",
    description: "Stored for record-keeping outside active review.",
    dbValue: "archived",
    tone: "muted",
  },
};

export type ParticipationTrack =
  | "on_camera"
  | "production_team"
  | "both"
  | "unspecified";

export const PARTICIPATION_TRACK_META: Record<
  ParticipationTrack,
  {
    label: string;
    shortLabel: string;
  }
> = {
  on_camera: {
    label: "On-camera participation",
    shortLabel: "On-camera",
  },
  production_team: {
    label: "Production team",
    shortLabel: "Production team",
  },
  both: {
    label: "Both opportunities",
    shortLabel: "Both tracks",
  },
  unspecified: {
    label: "Not specified",
    shortLabel: "Unspecified",
  },
};

export type ParticipationRecord = {
  id: string;
  applicantName: string;
  applicantEmail: string | null;
  applicantPhone: string | null;
  track: ParticipationTrack;
  status: ParticipationStatus;
  rawStatus: string;
  summary: string;
  statement: string;
  answers: Array<{ key: string; label: string; value: string }>;
  supportingLinks: Array<{ label: string; url: string }>;
  assignedMembershipId: string | null;
  assignedReviewerLabel: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ParticipationPermissionFlags = {
  canView: boolean;
  canManage: boolean;
  canAssign: boolean;
  canRespond: boolean;
  canViewNotifications: boolean;
};

export function getParticipationPermissionFlags(
  permissions: readonly string[] | undefined
): ParticipationPermissionFlags {
  return {
    canView:
      hasAdminPermission(permissions, "submissions.view") ||
      hasAdminPermission(permissions, "submissions.manage"),
    canManage: hasAdminPermission(permissions, "submissions.manage"),
    canAssign: hasAdminPermission(permissions, "submissions.assign"),
    canRespond: hasAdminPermission(permissions, "submissions.respond"),
    canViewNotifications: hasAdminPermission(permissions, "notifications.view"),
  };
}

export const participationNoteSchema = z.object({
  submissionId: z.string().min(1),
  note: z
    .string()
    .trim()
    .min(2, "Enter an internal note of at least 2 characters.")
    .max(2000, "Keep internal notes under 2,000 characters."),
});

export const participationResponseSchema = z.object({
  submissionId: z.string().min(1),
  channel: z.enum(["email", "whatsapp"]),
  subject: z.string().trim().max(180).optional(),
  body: z
    .string()
    .trim()
    .min(2, "Write a message before attempting delivery.")
    .max(4000, "Keep messages under 4,000 characters."),
});

export type ParticipationBackendState =
  | "live"
  | "unconfigured"
  | "awaiting_schema"
  | "restricted"
  | "not_found"
  | "unavailable";

export type ParticipationSummaryCounts = {
  total: number | null;
  onCamera: number | null;
  productionTeam: number | null;
  both: number | null;
  awaitingReview: number | null;
};

export type ParticipationListData = {
  state: ParticipationBackendState;
  supabaseConfigured: boolean;
  isPreviewMode: boolean;
  emailProviderConfigured: boolean;
  whatsappProviderConfigured: boolean;
  applications: ParticipationRecord[];
  assignees: AssigneeOption[];
  counts: ParticipationSummaryCounts;
  message: string;
};

export type ParticipationDetailData = {
  state: ParticipationBackendState;
  supabaseConfigured: boolean;
  isPreviewMode: boolean;
  emailProviderConfigured: boolean;
  whatsappProviderConfigured: boolean;
  application: ParticipationRecord | null;
  events: SubmissionEventRecord[];
  deliveries: NotificationDeliveryRecord[];
  assignees: AssigneeOption[];
  message: string;
};
