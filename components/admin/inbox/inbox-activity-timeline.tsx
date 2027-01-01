import {
  IconAlerts as Bell,
  IconLock as Lock,
  IconCommunity as MessageSquare,
  IconRefresh as RefreshCw,
  IconNote as ScrollText,
  IconUserManage as UserCheck,
} from "@/components/icons";

import type {
  NotificationDeliveryRecord,
  SubmissionEventRecord,
} from "@/lib/admin/inbox-types";

type InboxActivityTimelineProps = {
  events: SubmissionEventRecord[];
  deliveries: NotificationDeliveryRecord[];
  canViewNotifications: boolean;
};

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function eventIcon(type: SubmissionEventRecord["eventType"]) {
  switch (type) {
    case "internal_note":
      return Lock;
    case "assignment":
      return UserCheck;
    case "status_change":
      return RefreshCw;
    case "response":
      return MessageSquare;
    case "notification":
      return Bell;
    default:
      return ScrollText;
  }
}

export function InboxActivityTimeline({
  events,
  deliveries,
  canViewNotifications,
}: InboxActivityTimelineProps) {
  const hasAny = events.length > 0 || (canViewNotifications && deliveries.length > 0);

  return (
    <div className="space-y-4 border-t border-[#101010]/10 pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-[family-name:var(--font-admin-display)] text-sm font-bold text-[#101010]">
          Activity &amp; Internal Notes
        </h4>
        <span className="font-[family-name:var(--font-admin-mono)] text-[10px] text-[#52524E]">
          submission_events{canViewNotifications ? " · notification_deliveries" : ""}
        </span>
      </div>

      {!hasAny ? (
        <p className="border border-dashed border-[#101010]/15 bg-[#F4F4F0]/45 px-4 py-4 text-xs leading-relaxed text-[#52524E]">
          No administrative activity, internal notes, or delivery events are
          recorded for this submission yet.
        </p>
      ) : (
        <ul className="divide-y divide-[#101010]/10 border border-[#101010]/12 bg-white">
          {events.map((event) => {
            const Icon = eventIcon(event.eventType);
            return (
              <li
                key={`evt-${event.id}`}
                className={`p-4 ${
                  event.isInternal ? "bg-[#FFFBEA]/60" : "bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Icon
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#101010]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#101010]">
                        {event.summary}
                        {event.isInternal && (
                          <span className="ml-2 font-[family-name:var(--font-admin-mono)] text-[10px] font-medium text-[#7A5900]">
                            Internal only
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#52524E]">
                        {event.actorLabel}
                      </p>
                    </div>
                  </div>
                  <time
                    dateTime={event.createdAt}
                    className="shrink-0 whitespace-nowrap font-[family-name:var(--font-admin-mono)] text-[10px] text-[#52524E] tabular-nums"
                  >
                    {formatDateTime(event.createdAt)}
                  </time>
                </div>

                {event.body && (
                  <p className="mt-2.5 whitespace-pre-wrap pl-6 text-xs leading-relaxed text-[#101010]/85">
                    {event.body}
                  </p>
                )}
              </li>
            );
          })}

          {canViewNotifications &&
            deliveries.map((delivery) => (
              <li key={`del-${delivery.id}`} className="bg-[#F4F4F0]/45 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Bell
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#52524E]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#101010]">
                        {delivery.channel === "whatsapp"
                          ? "WhatsApp notification"
                          : delivery.channel === "email"
                          ? "Email notification"
                          : "Notification delivery"}
                        <span className="mx-1.5 text-[#101010]/25">·</span>
                        <span className="font-[family-name:var(--font-admin-mono)] text-[10px] font-medium uppercase">
                          {delivery.status}
                        </span>
                      </p>
                      {delivery.recipient && (
                        <p className="mt-0.5 text-[11px] text-[#52524E]">
                          To: {delivery.recipient}
                        </p>
                      )}
                      {delivery.errorMessage && (
                        <p className="mt-1 text-[11px] text-[#991B1B]">
                          {delivery.errorMessage}
                        </p>
                      )}
                    </div>
                  </div>
                  <time
                    dateTime={delivery.createdAt}
                    className="shrink-0 whitespace-nowrap font-[family-name:var(--font-admin-mono)] text-[10px] text-[#52524E] tabular-nums"
                  >
                    {formatDateTime(delivery.createdAt)}
                  </time>
                </div>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
