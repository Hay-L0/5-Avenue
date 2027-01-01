import {
  IconArchive as Archive,
  IconCheck as CheckCircle2,
  IconClock as Clock,
  IconInbox as Inbox,
  IconMail as Mail,
  IconMessage as MessageCircle,
} from "@/components/icons";

import {
  SUBMISSION_STATUS_META,
  type SubmissionStatus,
} from "@/lib/admin/inbox-types";

const statusStyle: Record<
  SubmissionStatus,
  { icon: typeof Inbox; className: string }
> = {
  unread: { icon: Mail, className: "font-semibold text-[#101010]" },
  new: { icon: Inbox, className: "text-[#101010]" },
  in_progress: { icon: Clock, className: "text-[#7A5900]" },
  awaiting_response: { icon: MessageCircle, className: "text-[#52524E]" },
  resolved: { icon: CheckCircle2, className: "text-[#101010]" },
  archived: { icon: Archive, className: "text-[#6E6E68]" },
};

export function InboxStatusIndicator({
  status,
}: {
  status: SubmissionStatus;
}) {
  const { icon: Icon, className } = statusStyle[status];
  const meta = SUBMISSION_STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap font-[family-name:var(--font-admin-mono)] text-[11px] ${className}`}
    >
      <Icon size={14} className="shrink-0" />
      <span>{meta.label}</span>
    </span>
  );
}
