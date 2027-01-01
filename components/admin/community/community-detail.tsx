"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  IconArrowLeft as ArrowLeft,
  IconArrowUpRight as ArrowUpRight,
  IconLock as Lock,
  IconCommunity as MessageSquare,
} from "@/components/icons";

import {
  COMMUNITY_CATEGORY_META,
  COMMUNITY_STATUS_META,
  type CommunityDetailData,
  type CommunityPermissionFlags,
  type CommunityStatus,
} from "@/lib/admin/community-types";
import {
  addCommunityNoteAction,
  assignCommunityModeratorAction,
  updateCommunityStatusAction,
} from "@/app/admin/community/actions";
import { ContentConfirmDialog } from "@/components/admin/content/content-confirm-dialog";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";
import { InboxActivityTimeline } from "@/components/admin/inbox/inbox-activity-timeline";
import { CommunityStatusLabel } from "@/components/admin/community/community-status";

type CommunityDetailProps = {
  data: CommunityDetailData;
  permissions: CommunityPermissionFlags;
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

export function CommunityDetail({ data, permissions }: CommunityDetailProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [noteText, setNoteText] = useState("");
  const [confirmAction, setConfirmAction] = useState<{
    status: CommunityStatus;
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
  } | null>(null);

  if (data.state !== "live" || !data.contribution) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/community"
          className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-[#101010] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Community</span>
        </Link>

        <ContentEmptyState
          icon={data.state === "restricted" ? Lock : MessageSquare}
          title={
            data.state === "not_found"
              ? "Contribution not found"
              : data.state === "restricted"
              ? "Moderation access restricted"
              : "Unable to open contribution"
          }
          description={data.message}
        />
      </div>
    );
  }

  const item = data.contribution;

  const runModerationStatus = (nextStatus: CommunityStatus) => {
    startTransition(async () => {
      const result = await updateCommunityStatusAction(item.id, nextStatus);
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
      const result = await assignCommunityModeratorAction(
        item.id,
        membershipId || null
      );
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
      const result = await addCommunityNoteAction(item.id, noteText);
      if (result.ok) {
        toast.success(result.message);
        setNoteText("");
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
          href="/admin/community"
          className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-[#101010] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Community</span>
        </Link>

        <span className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E]">
          ID · {item.id.slice(0, 12)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Reading Panel */}
        <article className="space-y-6 xl:col-span-8">
          <div className="border border-[#101010]/12 bg-white p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52524E]">
              <CommunityStatusLabel status={item.status} />
              <span aria-hidden="true" className="text-[#101010]/25">
                ·
              </span>
              <span className="font-semibold text-[#101010]">
                {COMMUNITY_CATEGORY_META[item.category].label}
              </span>
              <span aria-hidden="true" className="text-[#101010]/25">
                ·
              </span>
              <span className="font-[family-name:var(--font-admin-mono)] tabular-nums">
                {formatDateTime(item.createdAt)}
              </span>
            </div>

            <h2 className="mt-4 max-w-[26ch] text-balance font-[family-name:var(--font-admin-display)] text-2xl font-extrabold leading-[1.12] tracking-tight text-[#101010] sm:text-3xl">
              {item.title}
            </h2>

            <p className="mt-3 text-xs text-[#52524E]">
              Submitted by{" "}
              <strong className="font-semibold text-[#101010]">
                {item.contributorName}
              </strong>
              {item.contributorEmail ? ` · ${item.contributorEmail}` : ""}
            </p>

            <div className="mt-7 border-t border-[#101010]/10 pt-6">
              <p className="max-w-[68ch] whitespace-pre-wrap text-[15px] leading-[1.78] text-[#101010]">
                {item.content || "No body text was included with this submission."}
              </p>
            </div>

            {(item.supportingDetails.length > 0 ||
              item.attachments.length > 0) && (
              <div className="mt-8 border-t border-[#101010]/10 pt-6">
                <h3 className="font-[family-name:var(--font-admin-display)] text-sm font-bold text-[#101010]">
                  Supporting Information &amp; Links
                </h3>
                <dl className="mt-3 divide-y divide-[#101010]/10">
                  {item.supportingDetails.map((d) => (
                    <div
                      key={d.label}
                      className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4"
                    >
                      <dt className="text-xs font-semibold text-[#52524E]">
                        {d.label}
                      </dt>
                      <dd className="text-sm text-[#101010] sm:col-span-2">
                        {d.value}
                      </dd>
                    </div>
                  ))}
                  {item.attachments.map((att) => (
                    <div
                      key={att.url}
                      className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-3 sm:gap-4"
                    >
                      <dt className="text-xs font-semibold text-[#52524E]">
                        {att.label}
                      </dt>
                      <dd className="sm:col-span-2">
                        <a
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 break-all text-sm font-medium text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4"
                        >
                          <span>{att.url}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          {/* Moderation History */}
          <section className="border border-[#101010]/12 bg-white p-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              Moderation History
            </h3>
            <div className="mt-4">
              <InboxActivityTimeline
                events={data.events}
                deliveries={[]}
                canViewNotifications={false}
              />
            </div>
          </section>
        </article>

        {/* Moderation Rail */}
        <aside className="space-y-6 xl:col-span-4">
          <section className="border border-[#101010]/12 bg-white p-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              Moderation Decision
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#52524E]">
              {COMMUNITY_STATUS_META[item.status].description}
            </p>

            {permissions.canModerate ? (
              <div className="mt-4 grid grid-cols-1 gap-2">
                <button
                  type="button"
                  disabled={pending || item.status === "approved"}
                  onClick={() =>
                    setConfirmAction({
                      status: "approved",
                      title: "Approve this contribution?",
                      description:
                        "Marks this submission as approved for editorial consideration or community programming.",
                      confirmLabel: "Approve",
                    })
                  }
                  className="inline-flex min-h-11 items-center justify-center rounded-sm bg-[#FFD400] px-4 text-xs font-bold text-[#101010] transition-colors hover:bg-[#101010] hover:text-white disabled:opacity-40 sm:min-h-10"
                >
                  Approve contribution
                </button>

                <button
                  type="button"
                  disabled={pending || item.status === "revisions_requested"}
                  onClick={() =>
                    setConfirmAction({
                      status: "revisions_requested",
                      title: "Request revisions?",
                      description:
                        "Moves this contribution to Revisions requested and logs an internal moderation event.",
                      confirmLabel: "Request revisions",
                    })
                  }
                  className="inline-flex min-h-11 items-center justify-center rounded-sm border border-[#101010]/20 bg-white px-4 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#F4F4F0] disabled:opacity-40 sm:min-h-10"
                >
                  Request revisions
                </button>

                <button
                  type="button"
                  disabled={pending || item.status === "archived"}
                  onClick={() =>
                    setConfirmAction({
                      status: "archived",
                      title: "Archive this contribution?",
                      description:
                        "Moves this contribution out of the active queue for reference.",
                      confirmLabel: "Archive",
                    })
                  }
                  className="inline-flex min-h-11 items-center justify-center rounded-sm border border-[#101010]/20 bg-white px-4 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#F4F4F0] disabled:opacity-40 sm:min-h-10"
                >
                  Archive
                </button>

                <button
                  type="button"
                  disabled={pending || item.status === "rejected"}
                  onClick={() =>
                    setConfirmAction({
                      status: "rejected",
                      title: "Reject this contribution?",
                      description:
                        "Declines this submission and records a moderation event in the private audit trail.",
                      confirmLabel: "Reject",
                      destructive: true,
                    })
                  }
                  className="inline-flex min-h-11 items-center justify-center rounded-sm border border-[#991B1B]/40 bg-white px-4 text-xs font-semibold text-[#991B1B] transition-colors hover:bg-[#991B1B] hover:text-white disabled:opacity-40 sm:min-h-10"
                >
                  Reject contribution
                </button>
              </div>
            ) : (
              <p className="mt-4 text-xs text-[#52524E]">
                Read-only view: submissions.moderate or submissions.manage is
                required to change moderation status.
              </p>
            )}
          </section>

          <section className="border border-[#101010]/12 bg-white p-6">
            <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              Assigned Moderator
            </h3>
            {permissions.canAssign ? (
              <div className="mt-3 space-y-2">
                <select
                  value={item.assignedMembershipId ?? ""}
                  disabled={pending}
                  onChange={(e) => handleAssign(e.target.value)}
                  aria-label="Assign moderator"
                  className="h-10 w-full rounded-sm border border-[#101010]/18 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
                >
                  <option value="">Unassigned</option>
                  {data.moderators.map((mod) => (
                    <option key={mod.membershipId} value={mod.membershipId}>
                      {mod.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#52524E]">
                  Active administrators only.
                </p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-[#52524E]">
                {item.assignedModeratorLabel ?? "Unassigned"}
              </p>
            )}
          </section>

          <section className="border border-[#101010]/12 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
                Private Moderator Notes
              </h3>
              <Lock className="h-3.5 w-3.5 text-[#52524E]" aria-hidden="true" />
            </div>
            <p className="mt-1 text-xs text-[#52524E]">
              Internal notes are never visible to public users or contributors.
            </p>
            {permissions.canModerate || permissions.canRespond ? (
              <form onSubmit={handleNoteSubmit} className="mt-3 space-y-3">
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={3}
                  placeholder="Add editorial or moderation context..."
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

          <p className="text-[11px] text-[#52524E]">
            Raw DB status:{" "}
            <span className="font-[family-name:var(--font-admin-mono)]">
              {item.rawStatus}
            </span>
          </p>
        </aside>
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
          if (confirmAction) runModerationStatus(confirmAction.status);
        }}
      />
    </div>
  );
}
