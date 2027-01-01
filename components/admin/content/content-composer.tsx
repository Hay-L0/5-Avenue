"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  IconArchive as Archive,
  IconArrowLeft as ArrowLeft,
  IconArrowUpRight as ArrowUpRight,
  IconSchedule as CalendarClock,
  IconCheck as CheckCircle2,
  IconEye as Eye,
  IconEdit as FilePenLine,
  IconLock as Lock,
  IconTrash as Trash2,
  IconYoutube as Youtube,
} from "@/components/icons";

import {
  CONTENT_STATUS_META,
  CONTENT_STATUS_ORDER,
  EDITORIAL_CATEGORY_PRESETS,
  contentFormSchema,
  type ContentFormValues,
  type ContentPermissionFlags,
  type ContentRecord,
  type ContentStatus,
} from "@/lib/admin/content-types";
import { parseYouTubeUrl } from "@/lib/admin/youtube";
import {
  deleteContentAction,
  saveContentAction,
} from "@/app/admin/content/actions";
import { ContentConfirmDialog } from "@/components/admin/content/content-confirm-dialog";
import { ContentPublicPreview } from "@/components/admin/content/content-public-preview";

type ContentComposerProps = {
  initialRecord?: ContentRecord | null;
  permissions: ContentPermissionFlags;
  backendReady: boolean;
  isPreviewMode?: boolean;
};

function toDateTimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function ContentComposer({
  initialRecord = null,
  permissions,
  backendReady,
  isPreviewMode = false,
}: ContentComposerProps) {
  const router = useRouter();
  const isEditing = Boolean(initialRecord);
  const backHref = isPreviewMode ? "/admin/preview/content" : "/admin/content";

  const [values, setValues] = useState<ContentFormValues>({
    title: initialRecord?.title ?? "",
    shortDescription: initialRecord?.shortDescription ?? "",
    fullDescription: initialRecord?.fullDescription ?? "",
    category: initialRecord?.category ?? EDITORIAL_CATEGORY_PRESETS[0].label,
    thumbnailUrl: initialRecord?.thumbnailUrl ?? "",
    youtubeUrl: initialRecord?.youtubeUrl ?? "",
    duration: initialRecord?.duration ?? "",
    status: initialRecord?.status ?? "draft",
    publishedAt: toDateTimeLocal(initialRecord?.publishedAt),
    isFeatured: initialRecord?.isFeatured ?? false,
  });

  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContentFormValues, string>>
  >({});
  const [banner, setBanner] = useState<{
    kind: "info" | "success" | "error";
    text: string;
  } | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const [confirmState, setConfirmState] = useState<
    null | "publish" | "archive" | "delete"
  >(null);

  const canSave = isEditing ? permissions.canEdit : permissions.canCreate;
  const parsedYouTube = useMemo(
    () => (values.youtubeUrl.trim() ? parseYouTubeUrl(values.youtubeUrl) : null),
    [values.youtubeUrl]
  );

  const youtubeInvalid =
    values.youtubeUrl.trim().length > 0 && parsedYouTube === null;

  function updateField<K extends keyof ContentFormValues>(
    key: K,
    nextValue: ContentFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [key]: nextValue }));
    setDirty(true);
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  function validateLocally(candidate: ContentFormValues): boolean {
    const parsed = contentFormSchema.safeParse(candidate);
    if (parsed.success) {
      if (candidate.status === "scheduled" && !candidate.publishedAt) {
        setFieldErrors({
          publishedAt: "Select a publication date and time for scheduled content.",
        });
        setBanner({
          kind: "error",
          text: "Choose a publication date before scheduling.",
        });
        return false;
      }
      setFieldErrors({});
      return true;
    }

    const errors: Partial<Record<keyof ContentFormValues, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof ContentFormValues | undefined;
      if (key && !errors[key]) {
        errors[key] = issue.message;
      }
    }
    setFieldErrors(errors);
    setBanner({
      kind: "error",
      text: "Review the highlighted fields before continuing.",
    });
    return false;
  }

  async function submitWithStatus(targetStatus: ContentStatus) {
    const candidate: ContentFormValues = { ...values, status: targetStatus };
    if (!validateLocally(candidate)) return;

    if (!backendReady || isPreviewMode) {
      setBanner({
        kind: "info",
        text: "Validation passed, but saving is disabled until public.content_items is connected in Supabase.",
      });
      return;
    }

    setPendingAction(targetStatus);
    setBanner(null);

    const res = await saveContentAction(candidate, initialRecord?.id);
    setPendingAction(null);
    setConfirmState(null);

    if (!res.ok) {
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      setBanner({ kind: "error", text: res.message });
      return;
    }

    setValues(candidate);
    setDirty(false);
    setBanner({ kind: "success", text: res.message });
    router.refresh();
  }

  async function handleDeleteConfirmed() {
    if (!initialRecord) return;
    if (!backendReady || isPreviewMode) {
      setConfirmState(null);
      setBanner({
        kind: "info",
        text: "Deletion is disabled until public.content_items is connected.",
      });
      return;
    }

    setPendingAction("delete");
    const res = await deleteContentAction(initialRecord.id);
    setPendingAction(null);
    setConfirmState(null);

    if (!res.ok) {
      setBanner({ kind: "error", text: res.message });
      return;
    }

    router.push("/admin/content");
    router.refresh();
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#101010]/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52524E] transition-colors hover:text-[#101010]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Content Library</span>
          </Link>

          <h2 className="mt-3 font-[family-name:var(--font-admin-display)] text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-tight tracking-[-0.03em] text-[#101010]">
            {isEditing ? "Edit Content" : "Create Content"}
          </h2>

          <p className="mt-1.5 max-w-[60ch] text-sm text-[#52524E]">
            Associate a published YouTube video with editorial copy, category
            placement, and a live preview matching the public website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#52524E]">
          {dirty && (
            <span className="font-[family-name:var(--font-admin-mono)] font-medium text-[#101010]">
              Unsaved changes
            </span>
          )}
          <span className="font-[family-name:var(--font-admin-mono)]">
            {isPreviewMode
              ? "UI preview · read-only persistence"
              : backendReady
              ? "Connected to content_items"
              : "Awaiting content_items table"}
          </span>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          role={banner.kind === "error" ? "alert" : "status"}
          className={`border px-4 py-3 text-sm ${
            banner.kind === "error"
              ? "border-[#991B1B]/30 bg-[#FEF2F2] text-[#991B1B]"
              : banner.kind === "success"
              ? "border-[#101010]/20 bg-white text-[#101010]"
              : "border-[#101010]/20 bg-[#FFFBEA] text-[#101010]"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Backend Notice when unconfigured */}
      {(!backendReady || isPreviewMode) && (
        <div className="border border-[#101010]/15 bg-white px-4 py-3.5 text-xs leading-relaxed text-[#52524E]">
          <strong className="font-semibold text-[#101010]">
            Interactive preview mode
          </strong>
          <span aria-hidden="true" className="mx-1.5 text-[#101010]/25">
            ·
          </span>
          YouTube URL validation, thumbnail generation, embedded playback, and
          Desktop/Mobile public previews work live. Database save, publish,
          schedule, archive, and delete operations require the{" "}
          <code className="font-[family-name:var(--font-admin-mono)] text-[#101010]">
            public.content_items
          </code>{" "}
          migration and an authorised administrator session.
        </div>
      )}

      {/* Mobile / Compact Switcher */}
      <div
        role="tablist"
        aria-label="Composer mode"
        className="flex border border-[#101010]/15 bg-white p-1 xl:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "edit"}
          onClick={() => setMobilePane("edit")}
          className={`inline-flex min-h-10 flex-1 items-center justify-center gap-2 text-xs font-semibold transition-colors ${
            mobilePane === "edit"
              ? "bg-[#101010] text-white"
              : "text-[#52524E] hover:text-[#101010]"
          }`}
        >
          <FilePenLine className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Details</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "preview"}
          onClick={() => setMobilePane("preview")}
          className={`inline-flex min-h-10 flex-1 items-center justify-center gap-2 text-xs font-semibold transition-colors ${
            mobilePane === "preview"
              ? "bg-[#101010] text-white"
              : "text-[#52524E] hover:text-[#101010]"
          }`}
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Public Preview</span>
        </button>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12 xl:gap-8">
        {/* Form Column */}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submitWithStatus(values.status);
          }}
          className={`space-y-6 border border-[#101010]/12 bg-white p-5 sm:p-7 xl:col-span-7 ${
            mobilePane === "preview" ? "hidden xl:block" : "block"
          }`}
        >
          {/* Editorial Copy */}
          <fieldset
            disabled={!canSave && !isPreviewMode}
            className="space-y-5"
          >
            <legend className="mb-1 font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              Editorial Details
            </legend>

            <div className="space-y-1.5">
              <label
                htmlFor="content-title"
                className="block text-xs font-semibold text-[#101010]"
              >
                Content title
              </label>
              <input
                id="content-title"
                type="text"
                value={values.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g. Should universities grade participation?"
                className="h-11 w-full rounded-sm border border-[#101010]/20 bg-white px-3.5 text-sm text-[#101010] outline-none transition focus:border-[#101010] focus:ring-1 focus:ring-[#101010]"
              />
              {fieldErrors.title && (
                <p className="text-xs text-[#991B1B]">{fieldErrors.title}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="content-short-desc"
                className="block text-xs font-semibold text-[#101010]"
              >
                Short description
              </label>
              <textarea
                id="content-short-desc"
                rows={2}
                value={values.shortDescription}
                onChange={(e) => updateField("shortDescription", e.target.value)}
                placeholder="Concise summary shown in content cards and featured previews."
                className="w-full resize-y rounded-sm border border-[#101010]/20 bg-white px-3.5 py-2.5 text-sm text-[#101010] outline-none transition focus:border-[#101010] focus:ring-1 focus:ring-[#101010]"
              />
              {fieldErrors.shortDescription && (
                <p className="text-xs text-[#991B1B]">
                  {fieldErrors.shortDescription}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="content-full-desc"
                className="block text-xs font-semibold text-[#101010]"
              >
                Full description
              </label>
              <textarea
                id="content-full-desc"
                rows={5}
                value={values.fullDescription}
                onChange={(e) => updateField("fullDescription", e.target.value)}
                placeholder="Episode notes, guests featured, or editorial context."
                className="w-full resize-y rounded-sm border border-[#101010]/20 bg-white px-3.5 py-2.5 text-sm text-[#101010] outline-none transition focus:border-[#101010] focus:ring-1 focus:ring-[#101010]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="content-category"
                  className="block text-xs font-semibold text-[#101010]"
                >
                  Category
                </label>
                <select
                  id="content-category"
                  value={values.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  className="h-11 w-full rounded-sm border border-[#101010]/20 bg-white px-3 text-sm text-[#101010] outline-none focus:border-[#101010] focus:ring-1 focus:ring-[#101010]"
                >
                  {EDITORIAL_CATEGORY_PRESETS.map((cat) => (
                    <option key={cat.slug} value={cat.label}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#52524E]">
                  Editorial preset · categories table not yet created
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="content-duration"
                  className="block text-xs font-semibold text-[#101010]"
                >
                  Duration
                </label>
                <input
                  id="content-duration"
                  type="text"
                  value={values.duration}
                  onChange={(e) => updateField("duration", e.target.value)}
                  placeholder="12:45"
                  className="h-11 w-full rounded-sm border border-[#101010]/20 bg-white px-3.5 font-[family-name:var(--font-admin-mono)] text-sm text-[#101010] tabular-nums outline-none transition focus:border-[#101010] focus:ring-1 focus:ring-[#101010]"
                />
                {fieldErrors.duration && (
                  <p className="text-xs text-[#991B1B]">{fieldErrors.duration}</p>
                )}
              </div>
            </div>
          </fieldset>

          {/* YouTube Video Source */}
          <fieldset
            disabled={!canSave && !isPreviewMode}
            className="space-y-4 border-t border-[#101010]/10 pt-6"
          >
            <legend className="mb-1 flex items-center gap-2 font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              <Youtube className="h-4 w-4" aria-hidden="true" />
              <span>YouTube Video Source</span>
            </legend>

            <p className="text-xs leading-relaxed text-[#52524E]">
              Videos are hosted on YouTube. Paste the published video URL to
              link playback and automatically derive a thumbnail—no video files
              are uploaded to Supabase Storage.
            </p>

            <div className="space-y-1.5">
              <label
                htmlFor="content-youtube"
                className="block text-xs font-semibold text-[#101010]"
              >
                YouTube video URL
              </label>
              <input
                id="content-youtube"
                type="url"
                value={values.youtubeUrl}
                onChange={(e) => updateField("youtubeUrl", e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="h-11 w-full rounded-sm border border-[#101010]/20 bg-white px-3.5 font-[family-name:var(--font-admin-mono)] text-xs text-[#101010] outline-none transition focus:border-[#101010] focus:ring-1 focus:ring-[#101010]"
              />
              {fieldErrors.youtubeUrl && (
                <p className="text-xs text-[#991B1B]">{fieldErrors.youtubeUrl}</p>
              )}
              {youtubeInvalid && !fieldErrors.youtubeUrl && (
                <p className="text-xs text-[#991B1B]">
                  Unrecognised YouTube URL format. Use watch?v=, youtu.be/,
                  /embed/, or /shorts/.
                </p>
              )}
              {parsedYouTube && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#52524E]">
                  <span className="font-[family-name:var(--font-admin-mono)] text-[#101010]">
                    Valid ID: {parsedYouTube.id}
                  </span>
                  <a
                    href={parsedYouTube.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4"
                  >
                    <span>Verify on YouTube</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="content-thumbnail"
                className="block text-xs font-semibold text-[#101010]"
              >
                Custom cover image URL (optional)
              </label>
              <input
                id="content-thumbnail"
                type="url"
                value={values.thumbnailUrl}
                onChange={(e) => updateField("thumbnailUrl", e.target.value)}
                placeholder="Leave blank to use the YouTube thumbnail"
                className="h-11 w-full rounded-sm border border-[#101010]/20 bg-white px-3.5 font-[family-name:var(--font-admin-mono)] text-xs text-[#101010] outline-none transition focus:border-[#101010] focus:ring-1 focus:ring-[#101010]"
              />
              {fieldErrors.thumbnailUrl && (
                <p className="text-xs text-[#991B1B]">
                  {fieldErrors.thumbnailUrl}
                </p>
              )}
            </div>
          </fieldset>

          {/* Publishing & Placement */}
          <fieldset className="space-y-4 border-t border-[#101010]/10 pt-6">
            <legend className="mb-1 font-[family-name:var(--font-admin-display)] text-base font-bold text-[#101010]">
              Publishing &amp; Placement
            </legend>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="content-status"
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#101010]"
                >
                  <span>Publication status</span>
                  {!permissions.canPublish && !isPreviewMode && (
                    <Lock className="h-3 w-3 text-[#52524E]" aria-hidden="true" />
                  )}
                </label>
                <select
                  id="content-status"
                  disabled={!permissions.canPublish && !isPreviewMode}
                  value={values.status}
                  onChange={(e) =>
                    updateField("status", e.target.value as ContentStatus)
                  }
                  className="h-11 w-full rounded-sm border border-[#101010]/20 bg-white px-3 text-sm text-[#101010] outline-none focus:border-[#101010] disabled:bg-[#F4F4F0] disabled:text-[#52524E]"
                >
                  {CONTENT_STATUS_ORDER.map((st) => (
                    <option key={st} value={st}>
                      {CONTENT_STATUS_META[st].label}
                    </option>
                  ))}
                </select>
                {!permissions.canPublish && !isPreviewMode && (
                  <p className="text-[11px] text-[#52524E]">
                    Requires content.publish permission to change status.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="content-date"
                  className="block text-xs font-semibold text-[#101010]"
                >
                  Publication date
                </label>
                <input
                  id="content-date"
                  type="datetime-local"
                  disabled={!permissions.canPublish && !isPreviewMode}
                  value={values.publishedAt}
                  onChange={(e) => updateField("publishedAt", e.target.value)}
                  className="h-11 w-full rounded-sm border border-[#101010]/20 bg-white px-3 font-[family-name:var(--font-admin-mono)] text-xs text-[#101010] outline-none focus:border-[#101010] disabled:bg-[#F4F4F0] disabled:text-[#52524E]"
                />
                {fieldErrors.publishedAt && (
                  <p className="text-xs text-[#991B1B]">
                    {fieldErrors.publishedAt}
                  </p>
                )}
              </div>
            </div>

            <label className="flex min-h-11 cursor-pointer items-start gap-3 border border-[#101010]/12 bg-[#F4F4F0]/55 p-3.5">
              <input
                type="checkbox"
                checked={values.isFeatured}
                disabled={!permissions.canManageFeatured && !isPreviewMode}
                onChange={(e) => updateField("isFeatured", e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#101010]"
              />
              <span className="text-xs leading-relaxed">
                <strong className="block font-semibold text-[#101010]">
                  Feature in homepage Latest Drops spotlight
                </strong>
                <span className="text-[#52524E]">
                  Displays this production in the headline slot. Requires{" "}
                  <code className="font-[family-name:var(--font-admin-mono)]">
                    homepage.manage
                  </code>{" "}
                  or{" "}
                  <code className="font-[family-name:var(--font-admin-mono)]">
                    content.publish
                  </code>
                  .
                </span>
              </span>
            </label>
          </fieldset>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#101010]/12 pt-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={pendingAction !== null || (!canSave && !isPreviewMode)}
                onClick={() => void submitWithStatus("draft")}
                className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm border border-[#101010]/20 bg-white px-4 py-2 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#F4F4F0] disabled:opacity-50 sm:min-h-10"
              >
                <FilePenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {pendingAction === "draft" ? "Saving..." : "Save draft"}
                </span>
              </button>

              {(permissions.canPublish || isPreviewMode) && (
                <>
                  <button
                    type="button"
                    disabled={pendingAction !== null}
                    onClick={() => void submitWithStatus("scheduled")}
                    className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm border border-[#101010]/20 bg-white px-4 py-2 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#F4F4F0] disabled:opacity-50 sm:min-h-10"
                  >
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Schedule</span>
                  </button>

                  <button
                    type="button"
                    disabled={pendingAction !== null}
                    onClick={() => setConfirmState("publish")}
                    className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm bg-[#FFD400] px-5 py-2 text-xs font-bold text-[#101010] transition-colors hover:bg-[#101010] hover:text-white disabled:opacity-50 sm:min-h-10"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Publish</span>
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isEditing && (permissions.canPublish || isPreviewMode) && (
                <button
                  type="button"
                  disabled={pendingAction !== null}
                  onClick={() => setConfirmState("archive")}
                  className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-sm px-3 text-xs font-medium text-[#52524E] hover:bg-[#F4F4F0] hover:text-[#101010] sm:min-h-10"
                >
                  <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Archive</span>
                </button>
              )}

              {isEditing && permissions.canDelete && (
                <button
                  type="button"
                  disabled={pendingAction !== null}
                  onClick={() => setConfirmState("delete")}
                  className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-sm px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#991B1B]/10 sm:min-h-10"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Live Public Preview Column */}
        <div
          className={`xl:sticky xl:top-24 xl:col-span-5 ${
            mobilePane === "edit" ? "hidden xl:block" : "block"
          }`}
        >
          <ContentPublicPreview
            title={values.title}
            shortDescription={values.shortDescription}
            category={values.category}
            thumbnailUrl={values.thumbnailUrl}
            youtubeUrl={values.youtubeUrl}
            duration={values.duration}
            publishedAt={values.publishedAt}
            isFeatured={values.isFeatured}
            status={values.status}
          />
        </div>
      </div>

      {/* Confirmation Dialogs */}
      <ContentConfirmDialog
        open={confirmState === "publish"}
        onOpenChange={(open) => {
          if (!open && !pendingAction) setConfirmState(null);
        }}
        title="Publish this content?"
        description="Published records will appear on the public Latest Drops desk once connected to the live website."
        confirmLabel="Publish now"
        pending={pendingAction === "published"}
        onConfirm={() => void submitWithStatus("published")}
      />

      <ContentConfirmDialog
        open={confirmState === "archive"}
        onOpenChange={(open) => {
          if (!open && !pendingAction) setConfirmState(null);
        }}
        title="Archive this content?"
        description="Archived content is removed from public listings while preserving its metadata in the library."
        confirmLabel="Archive content"
        pending={pendingAction === "archived"}
        onConfirm={() => void submitWithStatus("archived")}
      />

      <ContentConfirmDialog
        open={confirmState === "delete"}
        onOpenChange={(open) => {
          if (!open && !pendingAction) setConfirmState(null);
        }}
        title="Delete content record?"
        description="This permanently removes the record from Supabase. The original YouTube video is not affected."
        confirmLabel="Delete permanently"
        destructive
        pending={pendingAction === "delete"}
        onConfirm={() => void handleDeleteConfirmed()}
      />
    </div>
  );
}
