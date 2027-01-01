"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  IconArrowLeft as ArrowLeft,
  IconArrowUpRight as ArrowUpRight,
  IconLock as Lock,
  IconMail as Mail,
  IconCommunity as MessageSquare,
  IconPhone as Phone,
  IconSend as Send,
} from "@/components/icons";

import {
  PARTICIPATION_STATUS_META,
  PARTICIPATION_TRACK_META,
  type ParticipationDetailData,
  type ParticipationPermissionFlags,
  type ParticipationStatus,
} from "@/lib/admin/participation-types";
import {
  addParticipationNoteAction,
  assignParticipationAction,
  sendParticipationResponseAction,
  updateParticipationStatusAction,
} from "@/app/admin/participation/actions";
import { ContentConfirmDialog } from "@/components/admin/content/content-confirm-dialog";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";
import { InboxActivityTimeline } from "@/components/admin/inbox/inbox-activity-timeline";
import { ParticipationStatusLabel } from "@/components/admin/participation/participation-status";

type ParticipationDetailProps = {
  data: ParticipationDetailData;
  permissions: ParticipationPermissionFlags;
};

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ParticipationDetail({
  data,
  permissions,
}: ParticipationDetailProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [confirmAction, setConfirmAction] = useState<{
    status: ParticipationStatus;
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
  } | null>(null);

  const [noteText, setNoteText] = useState("");
  const [channel, setChannel] = useState<"email" | "whatsapp">("email");
  const [subject, setSubject] = useState("Update on your 5th Avenue application");
  const [body, setBody] = useState("");

  if (data.state !== "live" || !data.application) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/participation"
          className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-[#101010] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Participation</span>
        </Link>

        <ContentEmptyState
          icon={data.state === "restricted" ? Lock : Mail}
          title={
            data.state === "not_found"
              ? "Application not found"
              : data.state === "restricted"
              ? "Access restricted"
              : "Unable to open application"
          }
          description={data.message}
        />
      </div>
    );
  }

  const app = data.application;
  const providerConfigured =
    channel === "email"
      ? data.emailProviderConfigured
      : data.whatsappProviderConfigured;

  const runStatusUpdate = (nextStatus: ParticipationStatus) => {
    startTransition(async () => {
      const result = await updateParticipationStatusAction(app.id, nextStatus);
      setConfirmAction(null);
      if (result.ok) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleAssign = (membershipId: string) => {
    startTransition(async () => {
      const result = await assignParticipationAction(app.id, membershipId || null);
      if (result.ok) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await addParticipationNoteAction(app.id, noteText);
      if (result.ok) {
        toast.success(result.message);
        setNoteText("");
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleResponseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await sendParticipationResponseAction({
        submissionId: app.id,
        channel,
        subject: channel === "email" ? subject : undefined,
        body,
      });
      if (result.ok) {
        toast.success(result.message);
        setBody("");
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/participation"
          className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-[#101010] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Participation</span>
        </Link>

        <span className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E]">
          ID · {app.id.slice(0, 12)}
        </span>
      </div>

      {/* Header Card */}
      <section className="border border-[#101010]/12 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52524E]">
              <ParticipationStatusLabel status={app.status} />
              <span aria-hidden="true" className="text-[#101010]/25">
                ·
              </span>
              <span className="font-medium text-[#101010]">
                {PARTICIPATION_TRACK_META[app.track].label}
              </span>
              <span aria-hidden="true" className="text-[#101010]/25">
                ·
              </span>
              <span className="font-[family-name:var(--font-admin-mono)] tabular-nums">
                {formatDateTime(app.createdAt)}
              </span>
            </div>

            <h2 className="mt-3 font-[family-name:var(--font-admin-display)] text-2xl font-extrabold tracking-tight text-[#101010] sm:text-3xl">
              {app.applicantName}
            </h2>
            <p className="mt-1.5 text-sm text-[#52524E]">{app.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-[#52524E]">
            {app.applicantEmail && (
              <span className="inline-flex items-center gap-1.5 border border-[#101010]/12 bg-[#F4F4F0]/60 px-3 py-1.5 text-[#101010]">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{app.applicantEmail}</span>
              </span>
            )}
            {app.applicantPhone && (
              <span className="inline-flex items-center gap-1.5 border border-[#101010]/12 bg-[#F4F4F0]/60 px-3 py-1.5 text-[#101010]">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{app.applicantPhone}</span>
              </span>
            )}
          </div>
        </div>

        {/* Workflow Actions */}
        {permissions.canManage && (
          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[#101010]/10 pt-5">
            <button
              type="button"
              disabled={pending || app.status === "under_review"}
              onClick={() =>
                setConfirmAction({
                  status: "under_review",
                  title: "Mark as under review?",
                  description:
                    "This moves the application into active review and records an internal event.",
                  confirmLabel: "Mark under review",
                })
              }
              className="inline-flex min-h-10 items-center rounded-sm border border-[#101010]/20 bg-white px-3.5 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#F4F4F0] disabled:opacity-40"
            >
              Under review
            </button>

            <button
              type="button"
              disabled={pending || app.status === "info_requested"}
              onClick={() =>
                setConfirmAction({
                  status: "info_requested",
                  title: "Request additional information?",
                  description:
                    "Updates status to Info requested. Note: outbound student emails are only sent when a mail provider is configured.",
                  confirmLabel: "Request info",
                })
              }
              className="inline-flex min-h-10 items-center rounded-sm border border-[#101010]/20 bg-white px-3.5 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#F4F4F0] disabled:opacity-40"
            >
              Request info
            </button>

            <button
              type="button"
              disabled={pending || app.status === "accepted"}
              onClick={() =>
                setConfirmAction({
                  status: "accepted",
                  title: "Accept this student application?",
                  description: `Records an accepted decision for ${app.applicantName} (${PARTICIPATION_TRACK_META[app.track].label}). Confirm only after team review.`,
                  confirmLabel: "Accept application",
                })
              }
              className="inline-flex min-h-10 items-center rounded-sm bg-[#FFD400] px-4 text-xs font-bold text-[#101010] transition-colors hover:bg-[#101010] hover:text-white disabled:opacity-40"
            >
              Accept
            </button>

            <button
              type="button"
              disabled={pending || app.status === "rejected"}
              onClick={() =>
                setConfirmAction({
                  status: "rejected",
                  title: "Reject this student application?",
                  description: `Marks ${app.applicantName}'s application as rejected. This updates the internal record only unless a notification provider is connected.`,
                  confirmLabel: "Reject application",
                  destructive: true,
                })
              }
              className="inline-flex min-h-10 items-center rounded-sm border border-[#991B1B]/40 bg-white px-3.5 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-[#991B1B] hover:text-white disabled:opacity-40"
            >
              Reject
            </button>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Application Details */}
        <div className="space-y-6 xl:col-span-7">
          <section className="border border-[#101010]/12 bg-white p-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              Application Statement
            </h3>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-[1.7] text-[#101010]">
              {app.statement || "No written statement was supplied."}
            </p>
          </section>

          <section className="border border-[#101010]/12 bg-white p-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              Submitted Answers &amp; Supporting Details
            </h3>
            {app.answers.length === 0 && app.supportingLinks.length === 0 ? (
              <p className="mt-3 text-sm text-[#52524E]">
                No additional form answers or supporting links were stored in this
                record&apos;s metadata.
              </p>
            ) : (
              <dl className="mt-4 divide-y divide-[#101010]/10">
                {app.answers.map((ans) => (
                  <div
                    key={ans.key}
                    className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4"
                  >
                    <dt className="text-xs font-semibold text-[#52524E]">
                      {ans.label}
                    </dt>
                    <dd className="text-sm text-[#101010] sm:col-span-2">
                      {ans.value}
                    </dd>
                  </div>
                ))}
                {app.supportingLinks.map((link) => (
                  <div
                    key={link.url}
                    className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4"
                  >
                    <dt className="text-xs font-semibold text-[#52524E]">
                      {link.label}
                    </dt>
                    <dd className="sm:col-span-2">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 break-all text-sm font-medium text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4"
                      >
                        <span>{link.url}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          <section className="border border-[#101010]/12 bg-white p-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              Application History
            </h3>
            <div className="mt-4">
              <InboxActivityTimeline
                events={data.events}
                deliveries={data.deliveries}
                canViewNotifications={permissions.canViewNotifications}
              />
            </div>
          </section>
        </div>

        {/* Right: Reviewer, Internal Notes & Decision Comms */}
        <div className="space-y-6 xl:col-span-5">
          <section className="border border-[#101010]/12 bg-white p-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              Assigned Reviewer
            </h3>
            {permissions.canAssign ? (
              <div className="mt-3 space-y-2">
                <select
                  value={app.assignedMembershipId ?? ""}
                  disabled={pending}
                  onChange={(e) => handleAssign(e.target.value)}
                  aria-label="Assign reviewer"
                  className="h-10 w-full rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
                >
                  <option value="">Unassigned</option>
                  {data.assignees.map((opt) => (
                    <option key={opt.membershipId} value={opt.membershipId}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#52524E]">
                  Only active administrator memberships can be assigned.
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#52524E]">
                {app.assignedReviewerLabel ?? "Unassigned"}
              </p>
            )}
          </section>

          <section className="border border-[#101010]/12 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
                Private Internal Notes
              </h3>
              <Lock className="h-3.5 w-3.5 text-[#52524E]" aria-hidden="true" />
            </div>
            <p className="mt-1 text-xs text-[#52524E]">
              Internal notes are stored in submission_events and are never exposed
              to applicants.
            </p>
            {permissions.canManage || permissions.canRespond ? (
              <form onSubmit={handleNoteSubmit} className="mt-3 space-y-3">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={3}
                  placeholder="Record evaluation feedback or interview notes..."
                  className="w-full rounded-sm border border-[#101010]/18 bg-[#F4F4F0]/55 p-3 text-sm text-[#101010] outline-none focus:border-[#101010] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={pending || noteText.trim().length < 2}
                  className="inline-flex min-h-10 items-center rounded-sm bg-[#101010] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#FFD400] hover:text-[#101010] disabled:opacity-40"
                >
                  Save private note
                </button>
              </form>
            ) : (
              <p className="mt-3 text-xs text-[#52524E]">
                Your role does not permit adding internal notes.
              </p>
            )}
          </section>

          <section className="border border-[#101010]/12 bg-white p-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              Communicate Decision
            </h3>

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setChannel("email")}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-sm border px-3 text-xs font-semibold ${
                  channel === "email"
                    ? "border-[#101010] bg-[#101010] text-white"
                    : "border-[#101010]/15 bg-white text-[#52524E]"
                }`}
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Email</span>
              </button>
              <button
                type="button"
                onClick={() => setChannel("whatsapp")}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-sm border px-3 text-xs font-semibold ${
                  channel === "whatsapp"
                    ? "border-[#101010] bg-[#101010] text-white"
                    : "border-[#101010]/15 bg-white text-[#52524E]"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp</span>
              </button>
            </div>

            {!providerConfigured && (
              <p className="mt-3 border border-[#101010]/12 bg-[#F4F4F0]/70 p-3 text-xs leading-relaxed text-[#52524E]">
                {channel === "email" ? "Email" : "WhatsApp"} integration is not
                configured. Messages cannot be dispatched yet and no delivery
                confirmation will be faked.
              </p>
            )}

            <form onSubmit={handleResponseSubmit} className="mt-3 space-y-3">
              {channel === "email" && (
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={!permissions.canRespond || !providerConfigured}
                  aria-label="Email subject"
                  className="h-10 w-full rounded-sm border border-[#101010]/18 bg-white px-3 text-sm text-[#101010] outline-none disabled:bg-[#F4F4F0]/70 disabled:text-[#52524E]"
                />
              )}
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                disabled={!permissions.canRespond || !providerConfigured}
                placeholder={
                  providerConfigured
                    ? "Write a decision message..."
                    : "Connect provider credentials to enable outbound decision messages."
                }
                className="w-full rounded-sm border border-[#101010]/18 bg-white p-3 text-sm text-[#101010] outline-none disabled:bg-[#F4F4F0]/70 disabled:text-[#52524E]"
              />
              <button
                type="submit"
                disabled={
                  pending ||
                  !permissions.canRespond ||
                  !providerConfigured ||
                  body.trim().length < 2
                }
                className="inline-flex min-h-10 items-center gap-2 rounded-sm bg-[#FFD400] px-4 text-xs font-bold text-[#101010] disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Send {channel === "email" ? "email" : "WhatsApp"}</span>
              </button>
            </form>
          </section>

          <p className="text-[11px] text-[#52524E]">
            Raw DB status:{" "}
            <span className="font-[family-name:var(--font-admin-mono)]">
              {app.rawStatus}
            </span>{" "}
            · Mapped:{" "}
            <span className="font-[family-name:var(--font-admin-mono)]">
              {PARTICIPATION_STATUS_META[app.status].label}
            </span>
          </p>
        </div>
      </div>

      <ContentConfirmDialog
        open={Boolean(confirmAction)}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null);
        }}
        title={confirmAction?.title ?? ""}
        description={confirmAction?.description ?? ""}
        confirmLabel={confirmAction?.confirmLabel ?? "Confirm"}
        destructive={confirmAction?.destructive}
        pending={pending}
        onConfirm={() => {
          if (confirmAction) runStatusUpdate(confirmAction.status);
        }}
      />
    </div>
  );
}
