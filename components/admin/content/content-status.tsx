import {
  IconArchive as Archive,
  IconSchedule as CalendarClock,
  IconCheck as CheckCircle2,
  IconEdit as FilePenLine,
} from "@/components/icons";
import {
  CONTENT_STATUS_META,
  type ContentStatus,
} from "@/lib/admin/content-types";

type ContentStatusIndicatorProps = {
  status: ContentStatus;
  tone?: "light" | "dark";
};

const statusConfig: Record<
  ContentStatus,
  {
    icon: typeof CheckCircle2;
    lightClass: string;
    darkClass: string;
  }
> = {
  published: {
    icon: CheckCircle2,
    lightClass: "text-[#101010]",
    darkClass: "text-[#FFD400]",
  },
  draft: {
    icon: FilePenLine,
    lightClass: "text-[#52524E]",
    darkClass: "text-white/70",
  },
  scheduled: {
    icon: CalendarClock,
    lightClass: "text-[#7A5900]",
    darkClass: "text-[#FFD400]/85",
  },
  archived: {
    icon: Archive,
    lightClass: "text-[#6E6E68]",
    darkClass: "text-white/45",
  },
};

export function ContentStatusIndicator({
  status,
  tone = "light",
}: ContentStatusIndicatorProps) {
  const { icon: Icon, lightClass, darkClass } = statusConfig[status];
  const meta = CONTENT_STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap font-[family-name:var(--font-admin-mono)] text-[11px] font-medium ${
        tone === "dark" ? darkClass : lightClass
      }`}
    >
      <Icon size={14} className="shrink-0" />
      <span>{meta.label}</span>
    </span>
  );
}
