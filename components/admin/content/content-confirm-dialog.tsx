"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ContentConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  pending?: boolean;
  onConfirm: () => void;
};

export function ContentConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = false,
  pending = false,
  onConfirm,
}: ContentConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={true}
        className="max-w-[calc(100%-2rem)] rounded-sm border border-[#101010]/15 bg-white p-6 text-[#101010] shadow-xl ring-0 sm:max-w-md [&_[data-slot=dialog-close]]:rounded-sm [&_[data-slot=dialog-close]]:bg-[#F4F4F0] [&_[data-slot=dialog-close]]:text-[#101010] [&_[data-slot=dialog-close]]:hover:bg-[#101010] [&_[data-slot=dialog-close]]:hover:text-white"
      >
        <DialogHeader className="gap-2 pr-8">
          <DialogTitle className="font-[family-name:var(--font-admin-display)] text-lg font-bold tracking-tight text-[#101010]">
            {title}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-[#52524E]">
            {description}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-2 gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={pending}
            onClick={() => onOpenChange(false)}
            className="inline-flex min-h-11 items-center justify-center rounded-sm border border-[#101010]/20 bg-white px-4 py-2 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#F4F4F0] disabled:opacity-50 sm:min-h-10"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            disabled={pending}
            onClick={onConfirm}
            className={`inline-flex min-h-11 items-center justify-center rounded-sm px-4 py-2 text-xs font-bold transition-colors disabled:opacity-50 sm:min-h-10 ${
              destructive
                ? "bg-[#991B1B] text-white hover:bg-[#7F1D1D]"
                : "bg-[#FFD400] text-[#101010] hover:bg-[#101010] hover:text-white"
            }`}
          >
            {pending ? "Processing..." : confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
