import {
  PARTICIPATION_STATUS_META,
  PARTICIPATION_TRACK_META,
  type ParticipationStatus,
  type ParticipationTrack,
} from "@/lib/admin/participation-types";

export function ParticipationStatusLabel({
  status,
  inverted = false,
}: {
  status: ParticipationStatus;
  inverted?: boolean;
}) {
  const meta = PARTICIPATION_STATUS_META[status];

  const colorClass = inverted
    ? status === "awaiting_review"
      ? "text-[#FFD400]"
      : status === "rejected"
      ? "text-[#FCA5A5]"
      : "text-white/80"
    : status === "awaiting_review"
    ? "text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4"
    : status === "accepted" || status === "under_review"
    ? "text-[#101010]"
    : status === "rejected"
    ? "text-[#991B1B]"
    : "text-[#52524E]";

  return (
    <span
      className={`font-[family-name:var(--font-admin-mono)] text-[11px] font-medium whitespace-nowrap ${colorClass}`}
    >
      {meta.label}
    </span>
  );
}

export function ParticipationTrackLabel({
  track,
  short = false,
}: {
  track: ParticipationTrack;
  short?: boolean;
}) {
  const meta = PARTICIPATION_TRACK_META[track];
  return <span>{short ? meta.shortLabel : meta.label}</span>;
}
