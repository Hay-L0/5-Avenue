"use client";

import { IconUser as User } from "@/components/icons";
import {
  SUBMISSION_TYPE_META,
  type SubmissionRecord,
} from "@/lib/admin/inbox-types";
import { InboxStatusIndicator } from "@/components/admin/inbox/inbox-status";

type InboxListItemProps = {
  item: SubmissionRecord;
  selected: boolean;
  onSelect: (id: string) => void;
};

function formatCompactDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

export function InboxListItem({
  item,
  selected,
  onSelect,
}: InboxListItemProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-pressed={selected}
      className={`block w-full px-4 py-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FFD400] sm:px-5 ${
        selected
          ? "bg-[#101010] text-white"
          : "bg-white text-[#101010] hover:bg-[#FAF9F3]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`truncate text-xs ${
              !item.isRead ? "font-bold" : "font-medium"
            } ${selected ? "text-[#FFD400]" : "text-[#52524E]"}`}
          >
            {item.senderName}
            <span aria-hidden="true" className="mx-1.5 opacity-40">
              ·
            </span>
            <span className="font-normal">
              {SUBMISSION_TYPE_META[item.type].label}
            </span>
          </p>

          <h4
            className={`mt-1 truncate font-[family-name:var(--font-admin-display)] text-[14.5px] leading-snug tracking-tight ${
              !item.isRead ? "font-extrabold" : "font-semibold"
            }`}
          >
            {item.subject}
          </h4>
        </div>

        <time
          dateTime={item.createdAt}
          className={`shrink-0 whitespace-nowrap font-[family-name:var(--font-admin-mono)] text-[10px] tabular-nums ${
            selected ? "text-white/60" : "text-[#52524E]"
          }`}
        >
          {formatCompactDate(item.createdAt)}
        </time>
      </div>

      {item.message && (
        <p
          className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
            selected ? "text-white/70" : "text-[#52524E]"
          }`}
        >
          {item.message}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className={selected ? "text-white/90" : ""}>
          {selected ? (
            <span className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#FFD400]">
              {item.status.replaceAll("_", " ")}
            </span>
          ) : (
            <InboxStatusIndicator status={item.status} />
          )}
        </div>

        {item.assignedAdminLabel && (
          <span
            className={`inline-flex max-w-[180px] items-center gap-1 truncate text-[10px] ${
              selected ? "text-white/65" : "text-[#52524E]"
            }`}
          >
            <User className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.assignedAdminLabel}</span>
          </span>
        )}
      </div>
    </button>
  );
}
