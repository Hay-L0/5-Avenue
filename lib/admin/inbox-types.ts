import { z } from "zod";
import { hasAdminPermission } from "@/lib/admin/navigation";

export type SubmissionStatus =
  | "new"
  | "unread"
  | "in_progress"
  | "awaiting_response"
  | "resolved"
  | "archived";

export const SUBMISSION_STATUS_ORDER: SubmissionStatus[] = [
  "unread",
  "new",
  "in_progress",
  "awaiting_response",
  "resolved",
  "archived",
];

export const SUBMISSION_STATUS_META: Record<
  SubmissionStatus,
  {
    label: string;
    description: string;
  }
> = {
  unread: {
    label: "Unread",
    description: "Not yet opened by an administrator.",
  },
  new: {
    label: "New",
    description: "Recently received and awaiting triage.",
  },
  in_progress: {
    label: "In progress",
    description: "Actively being reviewed or handled.",
  },
  awaiting_response: {
    label: "Awaiting response",
    description: "Waiting on a reply or follow-up.",
  },
  resolved: {
    label: "Resolved",
    description: "Completed and no further action required.",
  },
  archived: {
    label: "Archived",
    description: "Stored for reference outside the active queue.",
  },
};

export type SubmissionType =
  | "general"
  | "participation"
  | "community"
  | "production"
  | "other";

export const SUBMISSION_TYPE_META: Record<
  SubmissionType,
  {
    label: string;
  }
> = {
  general: { label: "General enquiry" },
  participation: { label: "Participation" },
  community: { label: "Community" },
  production: { label: "Production enquiry" },
  other: { label: "Other" },
};

export type SubmissionRecord = {
  id: string;
  type: SubmissionType;
  status: SubmissionStatus;
  isRead: boolean;
  senderName: string;
  senderEmail: string | null;
  senderPhone: string | null;
  subject: string;
  message: string;
  metadata: Record<string, string>;
  assignedMembershipId: string | null;
  assignedAdminLabel: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SubmissionEventRecord = {
  id: string;
  submissionId: string;
  eventType:
    | "status_change"
    | "assignment"
    | "internal_note"
    | "response"
    | "notification"
    | "created";
  actorLabel: string;
  summary: string;
  body: string | null;
  isInternal: boolean;
  createdAt: string;
};

export type NotificationDeliveryRecord = {
  id: string;
  submissionId: string;
  channel: "email" | "whatsapp" | "unknown";
  status: string;
  recipient: string | null;
  errorMessage: string | null;
  createdAt: string;
};

export type AssigneeOption = {
  membershipId: string;
  label: string;
  roles: string[];
};

export type InboxPermissionFlags = {
  canViewAll: boolean;
  canModerateCommunity: boolean;
  canManage: boolean;
  canAssign: boolean;
  canRespond: boolean;
  canViewNotifications: boolean;
};

export function getInboxPermissionFlags(
  permissions: readonly string[] | undefined
): InboxPermissionFlags {
  return {
    canViewAll: hasAdminPermission(permissions, "submissions.view"),
    canModerateCommunity: hasAdminPermission(
      permissions,
      "submissions.moderate"
    ),
    canManage: hasAdminPermission(permissions, "submissions.manage"),
    canAssign: hasAdminPermission(permissions, "submissions.assign"),
    canRespond: hasAdminPermission(permissions, "submissions.respond"),
    canViewNotifications: hasAdminPermission(permissions, "notifications.view"),
  };
}

export const internalNoteSchema = z.object({
  submissionId: z.string().min(1),
  note: z
    .string()
    .trim()
    .min(2, "Enter a note of at least 2 characters.")
    .max(2000, "Keep internal notes under 2,000 characters."),
});

export const responseComposerSchema = z.object({
  submissionId: z.string().min(1),
  channel: z.enum(["email", "whatsapp"]),
  subject: z.string().trim().max(180).optional(),
  body: z
    .string()
    .trim()
    .min(2, "Write a response message before sending.")
    .max(4000, "Keep responses under 4,000 characters."),
});

export type InboxBackendState =
  | "live"
  | "unconfigured"
  | "awaiting_schema"
  | "restricted"
  | "unavailable";

export type InboxData = {
  state: InboxBackendState;
  supabaseConfigured: boolean;
  isPreviewMode: boolean;
  scopedToCommunityOnly: boolean;
  emailProviderConfigured: boolean;
  whatsappProviderConfigured: boolean;
  submissions: SubmissionRecord[];
  eventsBySubmissionId: Record<string, SubmissionEventRecord[]>;
  deliveriesBySubmissionId: Record<string, NotificationDeliveryRecord[]>;
  assignees: AssigneeOption[];
  statusCounts: Record<SubmissionStatus, number | null>;
  message: string;
};
