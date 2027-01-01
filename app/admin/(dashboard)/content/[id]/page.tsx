import Link from "next/link";
import { IconFileQuestion as FileQuestion } from "@/components/icons";

import { requireAdminPermission } from "@/utils/admin/authorization";
import { getContentItemById } from "@/lib/admin/content-data";
import { getContentPermissionFlags } from "@/lib/admin/content-types";
import { ContentComposer } from "@/components/admin/content/content-composer";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";

type EditContentPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminEditContentPage({
  params,
}: EditContentPageProps) {
  const { id } = await params;
  const admin = await requireAdminPermission("content.view");
  const result = await getContentItemById(admin, id);
  const permissions = getContentPermissionFlags(admin.permissions);

  if (result.state !== "live" || !result.item) {
    return (
      <ContentEmptyState
        icon={FileQuestion}
        eyebrow={`Content record · ${id}`}
        title={
          result.state === "awaiting_schema"
            ? "Content table not yet created"
            : result.state === "not_found"
            ? "Content item not found"
            : "Unable to load content record"
        }
        description={result.message}
        action={
          <Link
            href="/admin/content"
            className="inline-flex min-h-10 items-center rounded-sm bg-[#101010] px-4 py-2 text-xs font-semibold text-white hover:bg-[#FFD400] hover:text-[#101010]"
          >
            Back to Content Library
          </Link>
        }
      />
    );
  }

  return (
    <ContentComposer
      initialRecord={result.item}
      permissions={permissions}
      backendReady={true}
    />
  );
}
