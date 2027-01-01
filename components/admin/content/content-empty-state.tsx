import type { ReactNode } from "react";
import type { AvenueIconComponent } from "@/components/icons";
import { AdminEmptyIllustration } from "@/components/svg/avenue-illustrations";

type ContentEmptyStateProps = {
  icon: AvenueIconComponent;
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
  secondaryNote?: string;
};

export function ContentEmptyState({
  icon: Icon,
  eyebrow,
  title,
  description,
  action,
  secondaryNote,
}: ContentEmptyStateProps) {
  return (
    <div className="flex flex-col items-start justify-center border border-[#101010]/12 bg-white px-6 py-12 sm:px-8 sm:py-16">
      <div className="flex items-center gap-4">
        <span className="flex h-11 w-11 items-center justify-center rounded-sm bg-[#F4F4F0] text-[#101010]">
          <Icon size={20} />
        </span>
        <AdminEmptyIllustration className="opacity-85" />
      </div>

      {eyebrow && (
        <p className="mt-5 font-[family-name:var(--font-admin-mono)] text-[11px] font-medium text-[#52524E]">
          {eyebrow}
        </p>
      )}

      <h3 className="mt-2 font-[family-name:var(--font-admin-display)] text-xl font-bold tracking-tight text-[#101010]">
        {title}
      </h3>

      <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[#52524E]">
        {description}
      </p>

      {action && <div className="mt-6 flex flex-wrap items-center gap-3">{action}</div>}

      {secondaryNote && (
        <p className="mt-5 max-w-[60ch] border-t border-[#101010]/10 pt-4 font-[family-name:var(--font-admin-mono)] text-[11px] leading-relaxed text-[#52524E]">
          {secondaryNote}
        </p>
      )}
    </div>
  );
}
