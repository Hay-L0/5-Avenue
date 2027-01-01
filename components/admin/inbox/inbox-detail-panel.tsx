"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  IconArchive as Archive,
  IconArrowLeft as ArrowLeft,
  IconCheck as CheckCircle2,
  IconMail as Mail,
  IconMailOpen as MailOpen,
  IconPhone as Phone,
  IconUser as User,
} from "@/components/icons";

import {
  SUBMISSION_STATUS_META,
  SUBMISSION_STATUS_ORDER,
  SUBMISSION_TYPE_META,
  type AssigneeOption,
  type InboxPermissionFlags,
  type NotificationDeliveryRecord,
  type SubmissionEventRecord,
  type SubmissionRecord,
  type SubmissionStatus,
} from "@/lib/admin/inbox-types";
import {
  assignSubmissionAction,
  toggleSubmissionReadAction,
  updateSubmissionStatusAction,
} from "@/app/admin/inbox/actions";
import { ContentConfirmDialog } from "@/components/admin/content/content-confirm-dialog";
import { InboxStatusIndicator } from "@/components/admin/inbox/inbox-status";
import { InboxActivityTimeline } from "@/components/admin/inbox/inbox-activity-timeline";
import { InboxResponseComposer } from "@/components/admin/inbox/inbox-response-composer";

type InboxDetailPanelProps = {
  submission: SubmissionRecord;
  events: SubmissionEventRecord[];
  deliveries: NotificationDeliveryRecord[];
  assignees: AssigneeOption[];
  permissions: InboxPermissionFlags;
  emailProviderConfigured: boolean;
  whatsappProviderConfigured: boolean;
  isPreviewMode?: boolean;
  onBack?: () => void;
};

function formatFullDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function InboxDetailPanel({
  submission,
  events,
  deliveries,
  assignees,
  permissions,
  emailProviderConfigured,
  whatsappProviderConfigured,
  isPreviewMode = false,
  onBack,
}: InboxDetailPanelProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmAction, setConfirmAction] = useState<
    null | "resolve" | "archive"
  >(null);

  const canManageStatus =
    permissions.canManage || permissions.canModerateCommunity;
  const canAssign = permissions.canAssign;

  async function handleStatusChange(next: SubmissionStatus) {
    if (isPreviewMode) {
      setFeedback({
        kind: "info",
        text: "Preview mode: status updates require an active session.",
      });
      return;
    }
    setBusy(true);
    const res = await updateSubmissionStatusAction(submission.id, next);
    setBusy(false);
    setConfirmAction(null);
    setFeedback({ kind: res.ok ? "success" : "error", text: res.message });
    if (res.ok) router.refresh();
  }

  async function handleToggleRead() {
    if (isPreviewMode) {
      setFeedback({
        kind: "info",
        text: "Preview mode: read status updates require an active session.",
      });
      return;
    }
    setBusy(true);
    const res = await toggleSubmissionReadAction(
      submission.id,
      !submission.isRead
    );
    setBusy(false);
    setFeedback({ kind: res.ok ? "success" : "error", text: res.message });
    if (res.ok) router.refresh();
  }

  async function handleAssign(membershipId: string) {
    if (isPreviewMode) {
      setFeedback({
        kind: "info",
        text: "Preview mode: assignment requires an active session.",
      });
      return;
    }
    setBusy(true);
    const res = await assignSubmissionAction(
      submission.id,
      membershipId || null
    );
    setBusy(false);
    setFeedback({ kind: res.ok ? "success" : "error", text: res.message });
    if (res.ok) router.refresh();
  }

  const metadataEntries = Object.entries(submission.metadata);

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Top Detail Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101010]/10 px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#101010]/15 text-[#101010] hover:bg-[#F4F4F0] lg:hidden"
              aria-label="Back to submissions list"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <div className="min-w-0">
            <p className="text-[11px] font-medium text-[#52524E]">
              {SUBMISSION_TYPE_META[submission.type].label}
              <span aria-hidden="true" className="mx-1.5 text-[#101010]/25">
                ·
              </span>
              <span className="font-[family-name:var(--font-admin-mono)] tabular-nums">
                {formatFullDate(submission.createdAt)}
              </span>
            </p>
            <h3 className="mt-0.5 truncate font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010]">
              {submission.subject}
            </h3>
          </div>
        </div>

        <InboxStatusIndicator status={submission.status} />
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
        {feedback && (
          <div
            role={feedback.kind === "error" ? "alert" : "status"}
            className={`border px-3.5 py-2.5 text-xs ${
              feedback.kind === "error"
                ? "border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]"
                : feedback.kind === "info"
                ? "border-[#101010]/15 bg-[#FFFBEA] text-[#101010]"
                : "border-[#101010]/15 bg-[#F4F4F0] text-[#101010]"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Sender Information */}
        <section aria-label="Sender information" className="border-b border-[#101010]/10 pb-5">
          <p className="font-[family-name:var(--font-admin-mono)] text-[10px] font-medium uppercase tracking-[0.06em] text-[#52524E]">
            Sender details
          </p>
          <p className="mt-1.5 text-base font-bold text-[#101010]">
            {submission.senderName}
          </p>

          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#52524E]">
            {submission.senderEmail && (
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{submission.senderEmail}</span>
              </span>
            )}
            {submission.senderPhone && (
              <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-admin-mono)] tabular-nums">
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{submission.senderPhone}</span>
              </span>
            )}
          </div>
        </section>

        {/* Message Body */}
        <section aria-label="Message content">
          <p className="font-[family-name:var(--font-admin-mono)] text-[10px] font-medium uppercase tracking-[0.06em] text-[#52524E]">
            Original message
          </p>
          <p className="mt-2.5 max-w-[68ch] whitespace-pre-wrap text-sm leading-[1.7] text-[#101010]">
            {submission.message || "No message body provided."}
          </p>

          {metadataEntries.length > 0 && (
            <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-[#101010]/10 pt-4 text-xs sm:grid-cols-2">
              {metadataEntries.map(([key, value]) => (
                <div key={key}>
                  <dt className="font-[family-name:var(--font-admin-mono)] text-[10px] uppercase text-[#52524E]">
                    {key.replaceAll("_", " ")}
                  </dt>
                  <dd className="mt-0.5 text-[#101010]">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        {/* Administrative Controls */}
        <section
          aria-label="Administrative controls"
          className="space-y-4 border-t border-[#101010]/10 pt-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Status Selector */}
            <div className="space-y-1.5">
              <label
                htmlFor={`status-${submission.id}`}
                className="block text-xs font-semibold text-[#101010]"
              >
                Status
              </label>
              <select
                id={`status-${submission.id}`}
                disabled={busy || !canManageStatus}
                value={submission.status}
                onChange={(e) =>
                  void handleStatusChange(e.target.value as SubmissionStatus)
                }
                className="h-10 w-full rounded-sm border border-[#101010]/20 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010] disabled:bg-[#F4F4F0] disabled:text-[#52524E]"
              >
                {SUBMISSION_STATUS_ORDER.map((st) => (
                  <option key={st} value={st}>
                    {SUBMISSION_STATUS_META[st].label}
                  </option>
                ))}
              </select>
            </div>

            {/* Active Admin Assignment */}
            <div className="space-y-1.5">
              <label
                htmlFor={`assignee-${submission.id}`}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#101010]"
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Assigned administrator</span>
              </label>
              <select
                id={`assignee-${submission.id}`}
                disabled={busy || !canAssign || assignees.length === 0}
                value={submission.assignedMembershipId ?? ""}
                onChange={(e) => void handleAssign(e.target.value)}
                className="h-10 w-full rounded-sm border border-[#101010]/20 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010] disabled:bg-[#F4F4F0] disabled:text-[#52524E]"
              >
                <option value="">
                  {assignees.length === 0
                    ? "No active assignees available"
                    : "Unassigned"}
                </option>
                {assignees.map((person) => (
                  <option key={person.membershipId} value={person.membershipId}>
                    {person.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {canManageStatus && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleToggleRead()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#101010]/18 bg-white px-3.5 text-xs font-medium text-[#101010] hover:bg-[#F4F4F0] disabled:opacity-50"
              >
                {submission.isRead ? (
                  <>
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark unread</span>
                  </>
                ) : (
                  <>
                    <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mark read</span>
                  </>
                )}
              </button>

              {submission.status !== "resolved" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmAction("resolve")}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-[#FFD400] px-4 text-xs font-bold text-[#101010] hover:bg-[#101010] hover:text-white disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Resolve</span>
                </button>
              )}

              {submission.status !== "archived" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmAction("archive")}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-[#101010]/18 bg-white px-3.5 text-xs font-medium text-[#52524E] hover:bg-[#F4F4F0] hover:text-[#101010] disabled:opacity-50"
                >
                  <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Archive</span>
                </button>
              )}
            </div>
          )}
        </section>

        {/* Response & Internal Notes Composer */}
        <InboxResponseComposer
          submission={submission}
          permissions={permissions}
          emailProviderConfigured={emailProviderConfigured}
          whatsappProviderConfigured={whatsappProviderConfigured}
          isPreviewMode={isPreviewMode}
          onUpdated={(text, kind) => {
            setFeedback({ kind, text });
            if (kind === "success") router.refresh();
          }}
        />

        {/* Activity & Notification History */}
        <InboxActivityTimeline
          events={events}
          deliveries={deliveries}
          canViewNotifications={permissions.canViewNotifications}
        />
      </div>

      {/* Confirmation Dialogs */}
      <ContentConfirmDialog
        open={confirmAction === "resolve"}
        onOpenChange={(open) => {
          if (!open && !busy) setConfirmAction(null);
        }}
        title="Mark submission as resolved?"
        description="This updates the submission status and logs the change in submission_events."
        confirmLabel="Mark resolved"
        pending={busy}
        onConfirm={() => void handleStatusChange("resolved")}
      />

      <ContentConfirmDialog
        open={confirmAction === "archive"}
        onOpenChange={(open) => {
          if (!open && !busy) setConfirmAction(null);
        }}
        title="Archive this submission?"
        description="Archived submissions move out of the active queue while remaining preserved for reference."
        confirmLabel="Archive"
        pending={busy}
        onConfirm={() => void handleStatusChange("archived")}
      />
    </div>
  );
}
