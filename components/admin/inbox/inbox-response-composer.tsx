"use client";

import { useState } from "react";
import {
  IconLock as Lock,
  IconMail as Mail,
  IconMessage as MessageCircle,
  IconSend as Send,
} from "@/components/icons";

import type {
  InboxPermissionFlags,
  SubmissionRecord,
} from "@/lib/admin/inbox-types";
import {
  addInternalNoteAction,
  sendSubmissionResponseAction,
} from "@/app/admin/inbox/actions";

type InboxResponseComposerProps = {
  submission: SubmissionRecord;
  permissions: InboxPermissionFlags;
  emailProviderConfigured: boolean;
  whatsappProviderConfigured: boolean;
  isPreviewMode?: boolean;
  onUpdated: (message: string, kind: "success" | "error" | "info") => void;
};

type ComposerMode = "note" | "email" | "whatsapp";

export function InboxResponseComposer({
  submission,
  permissions,
  emailProviderConfigured,
  whatsappProviderConfigured,
  isPreviewMode = false,
  onUpdated,
}: InboxResponseComposerProps) {
  const [mode, setMode] = useState<ComposerMode>("note");
  const [subject, setSubject] = useState(`Re: ${submission.subject}`);
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canWriteNote =
    isPreviewMode ||
    permissions.canManage ||
    permissions.canRespond ||
    permissions.canModerateCommunity;
  const canRespond = isPreviewMode || permissions.canRespond;

  const isProviderReady =
    mode === "email"
      ? emailProviderConfigured
      : mode === "whatsapp"
      ? whatsappProviderConfigured
      : true;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;

    if (isPreviewMode) {
      onUpdated(
        mode === "note"
          ? "Preview mode: internal notes are not saved without a Supabase session."
          : "Preview mode: outbound providers are not configured. No message was sent.",
        "info"
      );
      return;
    }

    setSubmitting(true);
    if (mode === "note") {
      const res = await addInternalNoteAction(submission.id, body);
      setSubmitting(false);
      if (res.ok) {
        setBody("");
        onUpdated(res.message, "success");
      } else {
        onUpdated(res.message, "error");
      }
      return;
    }

    const res = await sendSubmissionResponseAction({
      submissionId: submission.id,
      channel: mode,
      subject: mode === "email" ? subject : undefined,
      body,
    });
    setSubmitting(false);
    onUpdated(
      res.message,
      res.ok ? "success" : res.code === "provider_unconfigured" ? "info" : "error"
    );
  }

  return (
    <div className="space-y-4 border-t border-[#101010]/10 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-[family-name:var(--font-admin-display)] text-sm font-bold text-[#101010]">
          Notes &amp; Response
        </h4>

        <div
          role="tablist"
          aria-label="Composer channel"
          className="inline-flex border border-[#101010]/15 bg-[#F4F4F0] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "note"}
            onClick={() => setMode("note")}
            className={`inline-flex min-h-8 items-center gap-1.5 px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              mode === "note"
                ? "bg-[#101010] text-white"
                : "text-[#52524E] hover:text-[#101010]"
            }`}
          >
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>Internal note</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "email"}
            onClick={() => setMode("email")}
            className={`inline-flex min-h-8 items-center gap-1.5 px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              mode === "email"
                ? "bg-[#101010] text-white"
                : "text-[#52524E] hover:text-[#101010]"
            }`}
          >
            <Mail className="h-3 w-3" aria-hidden="true" />
            <span>Email</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "whatsapp"}
            onClick={() => setMode("whatsapp")}
            className={`inline-flex min-h-8 items-center gap-1.5 px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              mode === "whatsapp"
                ? "bg-[#101010] text-white"
                : "text-[#52524E] hover:text-[#101010]"
            }`}
          >
            <MessageCircle className="h-3 w-3" aria-hidden="true" />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === "note" ? (
          <p className="text-xs text-[#52524E]">
            Private to administrators only. Internal notes are never shared
            with the sender.
          </p>
        ) : !isProviderReady ? (
          <div className="border border-[#101010]/15 bg-[#F4F4F0]/70 px-3.5 py-3 text-xs leading-relaxed text-[#52524E]">
            <strong className="font-semibold text-[#101010]">
              {mode === "email"
                ? "Email delivery not configured"
                : "WhatsApp delivery not configured"}
            </strong>
            <span aria-hidden="true" className="mx-1.5 text-[#101010]/30">
              ·
            </span>
            Connect a provider (such as Resend/SMTP or WhatsApp Business API)
            before sending outbound replies. Submissions are never deleted or
            marked sent without provider confirmation.
          </div>
        ) : (
          <p className="text-xs text-[#52524E]">
            Recipient:{" "}
            <span className="font-medium text-[#101010]">
              {mode === "email"
                ? submission.senderEmail ?? "No email provided"
                : submission.senderPhone ?? "No phone number provided"}
            </span>
          </p>
        )}

        {mode === "email" && (
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            aria-label="Email subject"
            disabled={!canRespond || !isProviderReady}
            className="h-10 w-full rounded-sm border border-[#101010]/20 bg-white px-3 text-xs text-[#101010] outline-none focus:border-[#101010] disabled:bg-[#F4F4F0] disabled:text-[#52524E]"
          />
        )}

        <textarea
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={
            mode === "note"
              ? !canWriteNote
              : !canRespond || !isProviderReady
          }
          placeholder={
            mode === "note"
              ? "Add an internal note for the editorial or operations team..."
              : !isProviderReady
              ? "Outbound reply unavailable until provider is configured."
              : "Write your reply..."
          }
          aria-label={mode === "note" ? "Internal note" : "Response message"}
          className={`w-full resize-y rounded-sm border px-3.5 py-2.5 text-sm text-[#101010] outline-none transition focus:border-[#101010] disabled:bg-[#F4F4F0] disabled:text-[#52524E] ${
            mode === "note"
              ? "border-[#101010]/20 bg-[#FFFBEA]/45"
              : "border-[#101010]/20 bg-white"
          }`}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-[family-name:var(--font-admin-mono)] text-[10px] text-[#52524E]">
            {mode === "note"
              ? "Stored privately in submission_events"
              : !isProviderReady
              ? "Awaiting provider integration"
              : "Requires submissions.respond"}
          </span>

          <button
            type="submit"
            disabled={
              submitting ||
              !body.trim() ||
              (mode === "note"
                ? !canWriteNote
                : !canRespond || !isProviderReady)
            }
            className={`inline-flex min-h-10 items-center gap-2 rounded-sm px-4 py-2 text-xs font-bold transition-colors disabled:opacity-45 ${
              mode === "note"
                ? "bg-[#101010] text-white hover:bg-[#FFD400] hover:text-[#101010]"
                : "bg-[#FFD400] text-[#101010] hover:bg-[#101010] hover:text-white"
            }`}
          >
            {mode === "note" ? (
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              {submitting
                ? "Saving..."
                : mode === "note"
                ? "Save internal note"
                : mode === "email"
                ? "Send email"
                : "Send WhatsApp"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
