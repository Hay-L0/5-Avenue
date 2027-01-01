import {
  COMMUNITY_STATUS_META,
  COMMUNITY_STATUS_ORDER,
  type CommunityStatus,
} from "@/lib/admin/community-types";

export function CommunityStatusLabel({
  status,
}: {
  status: CommunityStatus;
}) {
  const meta = COMMUNITY_STATUS_META[status];

  const colorClass =
    status === "pending_review"
      ? "text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4"
      : status === "approved" || status === "under_review"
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

export function CommunityStatusLegend() {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
      {COMMUNITY_STATUS_ORDER.map((status) => (
        <div key={status} className="space-y-0.5">
          <dt>
            <CommunityStatusLabel status={status} />
          </dt>
          <dd className="leading-relaxed text-[#52524E]">
            {COMMUNITY_STATUS_META[status].description}
          </dd>
        </div>
      ))}
    </dl>
  );
}
