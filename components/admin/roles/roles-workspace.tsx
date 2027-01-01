"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion, useReducedMotion } from "motion/react";
import {
  IconWarning as AlertCircle,
  IconCheck as Check,
  IconDatabase as Database,
  IconRoles as KeyRound,
  IconLock as Lock,
  IconPlus as Plus,
  IconRefresh as RefreshCw,
  IconShieldAlert as ShieldAlert,
  IconAdmins as ShieldCheck,
} from "@/components/icons";

import {
  PERMISSION_GROUP_ORDER,
  type AdminPermissionRecord,
  type RolesPageData,
  type RolesPermissionFlags,
} from "@/lib/admin/roles-types";
import {
  createCustomRoleAction,
  toggleRoleActiveAction,
  updateRolePermissionsAction,
} from "@/app/admin/roles/actions";
import { ContentConfirmDialog } from "@/components/admin/content/content-confirm-dialog";
import { ContentEmptyState } from "@/components/admin/content/content-empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type RolesWorkspaceProps = {
  data: RolesPageData;
  permissions: RolesPermissionFlags;
  isPreviewMode?: boolean;
};

function groupPermissions(list: AdminPermissionRecord[]) {
  const buckets = new Map<string, AdminPermissionRecord[]>();
  for (const perm of list) {
    const arr = buckets.get(perm.category) ?? [];
    arr.push(perm);
    buckets.set(perm.category, arr);
  }

  const ordered: Array<{
    key: string;
    label: string;
    items: AdminPermissionRecord[];
  }> = [];

  for (const g of PERMISSION_GROUP_ORDER) {
    const items = buckets.get(g.key);
    if (items && items.length > 0) {
      ordered.push({ key: g.key, label: g.label, items });
      buckets.delete(g.key);
    }
  }

  for (const [key, items] of buckets.entries()) {
    ordered.push({
      key,
      label: key.charAt(0).toUpperCase() + key.slice(1),
      items,
    });
  }

  return ordered;
}

export function RolesWorkspace({
  data,
  permissions,
  isPreviewMode = false,
}: RolesWorkspaceProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [pending, startTransition] = useTransition();

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(
    data.roles[0]?.id ?? null
  );
  const [draftPerms, setDraftPerms] = useState<string[] | null>(null);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [confirmToggleActive, setConfirmToggleActive] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const [newRoleKey, setNewRoleKey] = useState("");
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [newRolePermIds, setNewRolePermIds] = useState<string[]>([]);

  const isLive = data.state === "live";
  const selectedRole =
    data.roles.find((r) => r.id === selectedRoleId) ?? data.roles[0] ?? null;

  const groupedPermissions = useMemo(
    () => groupPermissions(data.permissions),
    [data.permissions]
  );

  const currentPermIds = draftPerms ?? selectedRole?.permissionIds ?? [];
  const isSuperAdminRole = selectedRole?.roleKey === "super_admin";
  const canEditSelectedRole =
    isLive && permissions.canManage && selectedRole && !isSuperAdminRole;

  const hasUnsavedChanges = useMemo(() => {
    if (!selectedRole || !draftPerms) return false;
    const orig = new Set(selectedRole.permissionIds);
    const next = new Set(draftPerms);
    if (orig.size !== next.size) return true;
    for (const id of next) {
      if (!orig.has(id)) return true;
    }
    return false;
  }, [selectedRole, draftPerms]);

  const togglePermission = (permId: string) => {
    if (!canEditSelectedRole) return;
    const base = new Set(currentPermIds);
    if (base.has(permId)) {
      base.delete(permId);
    } else {
      base.add(permId);
    }
    setDraftPerms([...base]);
  };

  const selectRole = (roleId: string) => {
    setSelectedRoleId(roleId);
    setDraftPerms(null);
  };

  const handleSavePermissions = () => {
    if (!selectedRole || !draftPerms) return;
    startTransition(async () => {
      const result = await updateRolePermissionsAction(
        selectedRole.id,
        draftPerms
      );
      setConfirmSaveOpen(false);
      if (result.ok) {
        toast.success(result.message);
        setDraftPerms(null);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleToggleRoleActive = () => {
    if (!selectedRole) return;
    startTransition(async () => {
      const result = await toggleRoleActiveAction(
        selectedRole.id,
        !selectedRole.isActive
      );
      setConfirmToggleActive(false);
      if (result.ok) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await createCustomRoleAction({
        roleKey: newRoleKey,
        name: newRoleName,
        description: newRoleDesc,
        permissionIds: newRolePermIds,
      });
      if (result.ok) {
        toast.success(result.message);
        setCreateOpen(false);
        setNewRoleKey("");
        setNewRoleName("");
        setNewRoleDesc("");
        setNewRolePermIds([]);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const reveal = (delay = 0) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.3,
      delay: shouldReduceMotion ? 0 : delay,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  });

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Masthead */}
      <motion.section
        {...reveal(0)}
        aria-labelledby="roles-heading"
        className="border-b border-[#101010]/15 pb-7 sm:pb-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#52524E]">
              <span>Access governance</span>
              <span aria-hidden="true" className="text-[#101010]/30">
                ·
              </span>
              <span className="font-[family-name:var(--font-admin-mono)]">
                public.admin_roles · admin_membership_roles
              </span>
            </p>

            <h2
              id="roles-heading"
              className="mt-3 text-balance font-[family-name:var(--font-admin-display)] text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#101010]"
            >
              Roles &amp; Permissions
            </h2>

            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-[#52524E]">
              Inspect dynamic administrator roles, edit granular permission
              assignments, and preserve built-in Super Admin safeguards across
              The 5th Avenue portal.
            </p>

            {isPreviewMode && (
              <p className="mt-3 text-xs leading-relaxed text-[#52524E]">
                <strong className="font-semibold text-[#101010]">
                  UI preview mode
                </strong>
                <span aria-hidden="true" className="mx-1.5 text-[#101010]/30">
                  ·
                </span>
                No live Supabase session connected. Role counts and permission
                matrices load once Supabase is configured.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isLive && permissions.isSuperAdmin && (
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm bg-[#FFD400] px-4 py-2 text-xs font-bold text-[#101010] transition-colors hover:bg-[#101010] hover:text-white sm:min-h-10"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create custom role</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm border border-[#101010]/20 bg-white px-4 py-2 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#101010] hover:text-white sm:min-h-10"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* Summary Strip */}
      <motion.section
        {...reveal(0.05)}
        aria-label="Roles summary"
        className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 sm:grid-cols-3"
      >
        <article className="bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#52524E]">Defined roles</p>
          <p
            className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
              isLive ? "text-[#101010]" : "text-[#101010]/30"
            }`}
          >
            {isLive ? data.roles.length : "—"}
          </p>
          <p className="mt-2 text-xs text-[#52524E]">
            {isLive
              ? `${data.roles.filter((r) => r.isSystem).length} system · ${
                  data.roles.filter((r) => !r.isSystem).length
                } custom`
              : "From public.admin_roles"}
          </p>
        </article>

        <article className="bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#52524E]">
            Permission keys
          </p>
          <p
            className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
              isLive ? "text-[#101010]" : "text-[#101010]/30"
            }`}
          >
            {isLive ? data.permissions.length : "—"}
          </p>
          <p className="mt-2 text-xs text-[#52524E]">
            From public.admin_permissions
          </p>
        </article>

        <article className="bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#52524E]">
            Active administrators
          </p>
          <p
            className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
              isLive && data.totalActiveAdmins !== null
                ? "text-[#101010]"
                : "text-[#101010]/30"
            }`}
          >
            {isLive && data.totalActiveAdmins !== null
              ? data.totalActiveAdmins
              : "—"}
          </p>
          <p className="mt-2 text-xs text-[#52524E]">
            Multi-role via admin_membership_roles
          </p>
        </article>
      </motion.section>

      {/* Main Content */}
      <motion.section {...reveal(0.08)} aria-label="Roles matrix">
        {!isLive ? (
          <ContentEmptyState
            icon={
              data.state === "restricted"
                ? Lock
                : data.state === "unavailable"
                ? AlertCircle
                : Database
            }
            eyebrow={
              data.state === "awaiting_schema"
                ? "Migration required · 002_dynamic_admin_roles.sql"
                : data.state === "restricted"
                ? "Permission required"
                : data.state === "unavailable"
                ? "Query unavailable"
                : "Backend not connected"
            }
            title={
              data.state === "restricted"
                ? "Roles access restricted by permission"
                : data.state === "awaiting_schema"
                ? "Dynamic role tables not yet available"
                : data.state === "unavailable"
                ? "Unable to load roles"
                : "No live roles source connected"
            }
            description={data.message}
            secondaryNote="Required permission: roles.view or roles.manage · Super Admin retains unrestricted bypass access and database triggers prevent removing the last active Super Admin."
          />
        ) : (
          <div className="grid grid-cols-1 gap-px border border-[#101010]/12 bg-[#101010]/12 lg:grid-cols-12">
            {/* Roles List */}
            <div className="bg-white lg:col-span-4">
              <div className="border-b border-[#101010]/10 bg-[#F4F4F0]/65 px-5 py-3 text-[11px] font-semibold text-[#52524E]">
                Platform roles ({data.roles.length})
              </div>
              <ul className="divide-y divide-[#101010]/10">
                {data.roles.map((role) => {
                  const selected = selectedRole?.id === role.id;
                  return (
                    <li key={role.id}>
                      <button
                        type="button"
                        onClick={() => selectRole(role.id)}
                        className={`flex w-full flex-col gap-1.5 px-5 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#FFD400] ${
                          selected
                            ? "bg-[#101010] text-white"
                            : "bg-white text-[#101010] hover:bg-[#FAF9F3]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-[family-name:var(--font-admin-display)] text-base font-bold">
                            {role.name}
                          </span>
                          <span
                            className={`font-[family-name:var(--font-admin-mono)] text-[10px] ${
                              selected
                                ? role.isActive
                                  ? "text-[#FFD400]"
                                  : "text-white/55"
                                : role.isActive
                                ? "text-[#101010]"
                                : "text-[#991B1B]"
                            }`}
                          >
                            {role.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                        {role.description && (
                          <p
                            className={`text-xs leading-relaxed ${
                              selected ? "text-white/75" : "text-[#52524E]"
                            }`}
                          >
                            {role.description}
                          </p>
                        )}
                        <p
                          className={`mt-1 font-[family-name:var(--font-admin-mono)] text-[11px] tabular-nums ${
                            selected ? "text-white/60" : "text-[#52524E]"
                          }`}
                        >
                          {role.assignedAdminCount} admin
                          {role.assignedAdminCount === 1 ? "" : "s"} ·{" "}
                          {role.roleKey === "super_admin"
                            ? "All (*)"
                            : `${role.permissionIds.length} permissions`}
                          {role.isSystem ? " · System" : " · Custom"}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Selected Role Details & Permission Matrix */}
            <div className="bg-white p-5 sm:p-7 lg:col-span-8">
              {!selectedRole ? (
                <p className="text-sm text-[#52524E]">
                  Select a role to inspect its permissions.
                </p>
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-col gap-4 border-b border-[#101010]/10 pb-5 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-[family-name:var(--font-admin-mono)] text-[11px] text-[#52524E]">
                        {selectedRole.roleKey} ·{" "}
                        {selectedRole.isSystem ? "Built-in role" : "Custom role"}
                      </p>
                      <h3 className="mt-1.5 font-[family-name:var(--font-admin-display)] text-2xl font-extrabold tracking-tight text-[#101010]">
                        {selectedRole.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#52524E]">
                        {selectedRole.description ?? "No description set."}
                      </p>
                      <p className="mt-2 font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E] tabular-nums">
                        Assigned to {selectedRole.assignedAdminCount} active
                        administrator
                        {selectedRole.assignedAdminCount === 1 ? "" : "s"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {permissions.isSuperAdmin &&
                        selectedRole.roleKey !== "super_admin" && (
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => setConfirmToggleActive(true)}
                            className="inline-flex min-h-10 items-center rounded-sm border border-[#101010]/20 bg-white px-3.5 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F4F4F0]"
                          >
                            {selectedRole.isActive ? "Deactivate" : "Activate"}
                          </button>
                        )}
                      {canEditSelectedRole && hasUnsavedChanges && (
                        <>
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => setDraftPerms(null)}
                            className="inline-flex min-h-10 items-center rounded-sm border border-[#101010]/20 bg-white px-3.5 text-xs font-semibold text-[#52524E] hover:border-[#101010] hover:text-[#101010]"
                          >
                            Reset
                          </button>
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => setConfirmSaveOpen(true)}
                            className="inline-flex min-h-10 items-center rounded-sm bg-[#FFD400] px-4 text-xs font-bold text-[#101010] hover:bg-[#101010] hover:text-white"
                          >
                            Save changes
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {isSuperAdminRole && (
                    <div className="flex items-start gap-3 border border-[#101010]/12 bg-[#FAF9F3] p-4 text-xs leading-relaxed text-[#52524E]">
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#101010]"
                        aria-hidden="true"
                      />
                      <p>
                        <strong className="font-semibold text-[#101010]">
                          Protected system role:
                        </strong>{" "}
                        Super Admin retains unrestricted bypass access in both
                        application authorization and PostgreSQL RLS policies.
                        Multiple Super Admins remain supported and database
                        triggers prevent removing the last active Super Admin.
                      </p>
                    </div>
                  )}

                  {/* Permission Groups */}
                  <div className="space-y-6">
                    {groupedPermissions.map((group) => (
                      <fieldset
                        key={group.key}
                        className="border border-[#101010]/12 p-4 sm:p-5"
                      >
                        <legend className="px-2 font-[family-name:var(--font-admin-display)] text-sm font-bold text-[#101010]">
                          {group.label}
                        </legend>
                        <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {group.items.map((perm) => {
                            const checked =
                              isSuperAdminRole ||
                              currentPermIds.includes(perm.id);
                            return (
                              <label
                                key={perm.id}
                                className={`flex items-start gap-3 border p-3 text-left transition-colors ${
                                  checked
                                    ? "border-[#101010]/30 bg-[#FAF9F3]"
                                    : "border-[#101010]/10 bg-white"
                                } ${
                                  canEditSelectedRole
                                    ? "cursor-pointer hover:border-[#101010]"
                                    : "cursor-default opacity-85"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={!canEditSelectedRole}
                                  onChange={() => togglePermission(perm.id)}
                                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#101010]"
                                />
                                <span className="min-w-0">
                                  <span className="block text-xs font-semibold text-[#101010]">
                                    {perm.name}
                                  </span>
                                  <span className="mt-0.5 block font-[family-name:var(--font-admin-mono)] text-[10.5px] text-[#52524E]">
                                    {perm.permissionKey}
                                  </span>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    ))}
                  </div>

                  {/* Assigned Administrators Reference */}
                  <div className="border-t border-[#101010]/10 pt-5 text-xs text-[#52524E]">
                    <p className="font-semibold text-[#101010]">
                      Assigned administrators
                    </p>
                    {selectedRole.assignedMembershipIds.length === 0 ? (
                      <p className="mt-1">
                        No active administrators currently hold this role.
                      </p>
                    ) : (
                      <p className="mt-1.5 flex flex-wrap gap-2 font-[family-name:var(--font-admin-mono)] text-[11px]">
                        {selectedRole.assignedMembershipIds.map((id) => (
                          <span
                            key={id}
                            className="border border-[#101010]/12 bg-[#F4F4F0]/70 px-2 py-1 text-[#101010]"
                          >
                            {id.slice(0, 8)}
                          </span>
                        ))}
                      </p>
                    )}
                    <p className="mt-2">
                      Administrator membership assignments are managed through{" "}
                      <span className="font-[family-name:var(--font-admin-mono)]">
                        admin_membership_roles
                      </span>{" "}
                      in{" "}
                      <Link
                        href={
                          isPreviewMode
                            ? "/admin/preview/administrators"
                            : "/admin/administrators"
                        }
                        className="font-semibold text-[#101010] underline decoration-[#FFD400] decoration-2 underline-offset-4 hover:decoration-[#101010]"
                      >
                        Administrators Management
                      </Link>
                      .
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.section>

      {/* Save Confirmation Dialog */}
      <ContentConfirmDialog
        open={confirmSaveOpen}
        onOpenChange={setConfirmSaveOpen}
        title="Save permission changes?"
        description={`This updates database permissions for "${selectedRole?.name ?? ""}" and records the change in public.admin_audit_logs.`}
        confirmLabel="Confirm & save"
        pending={pending}
        onConfirm={handleSavePermissions}
      />

      {/* Toggle Active Confirmation Dialog */}
      <ContentConfirmDialog
        open={confirmToggleActive}
        onOpenChange={setConfirmToggleActive}
        title={
          selectedRole?.isActive
            ? `Deactivate "${selectedRole.name}"?`
            : `Activate "${selectedRole?.name}"?`
        }
        description={
          selectedRole?.isActive
            ? "Deactivating a role immediately removes its granted permissions from assigned administrators until reactivated."
            : "Activating this role restores its granted permissions for assigned administrators."
        }
        confirmLabel={selectedRole?.isActive ? "Deactivate" : "Activate"}
        destructive={Boolean(selectedRole?.isActive)}
        pending={pending}
        onConfirm={handleToggleRoleActive}
      />

      {/* Create Custom Role Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[88vh] max-w-[calc(100%-2rem)] overflow-y-auto rounded-sm border border-[#101010]/15 bg-white p-6 text-[#101010] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-admin-display)] text-lg font-bold">
              Create custom role
            </DialogTitle>
            <DialogDescription className="text-xs text-[#52524E]">
              Adds a non-system role to public.admin_roles and records creation
              in the audit log.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateRole} className="mt-2 space-y-4">
            <div className="space-y-1">
              <label
                htmlFor="new-role-name"
                className="text-xs font-semibold text-[#101010]"
              >
                Role name
              </label>
              <input
                id="new-role-name"
                type="text"
                required
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                placeholder="e.g. Producer"
                className="h-10 w-full rounded-sm border border-[#101010]/18 px-3 text-sm outline-none focus:border-[#101010]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="new-role-key"
                className="text-xs font-semibold text-[#101010]"
              >
                Role key
              </label>
              <input
                id="new-role-key"
                type="text"
                required
                value={newRoleKey}
                onChange={(e) =>
                  setNewRoleKey(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_"))
                }
                placeholder="e.g. campus_producer"
                className="h-10 w-full rounded-sm border border-[#101010]/18 px-3 font-[family-name:var(--font-admin-mono)] text-xs outline-none focus:border-[#101010]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="new-role-desc"
                className="text-xs font-semibold text-[#101010]"
              >
                Description
              </label>
              <textarea
                id="new-role-desc"
                rows={2}
                value={newRoleDesc}
                onChange={(e) => setNewRoleDesc(e.target.value)}
                className="w-full rounded-sm border border-[#101010]/18 p-3 text-sm outline-none focus:border-[#101010]"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#101010]">
                Initial permissions ({newRolePermIds.length} selected)
              </p>
              <div className="max-h-48 space-y-1.5 overflow-y-auto border border-[#101010]/12 p-3">
                {data.permissions.map((perm) => {
                  const active = newRolePermIds.includes(perm.id);
                  return (
                    <label
                      key={perm.id}
                      className="flex cursor-pointer items-center gap-2.5 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() =>
                          setNewRolePermIds((prev) =>
                            prev.includes(perm.id)
                              ? prev.filter((id) => id !== perm.id)
                              : [...prev, perm.id]
                          )
                        }
                        className="h-4 w-4 accent-[#101010]"
                      />
                      <span className="font-medium text-[#101010]">
                        {perm.name}
                      </span>
                      <span className="font-[family-name:var(--font-admin-mono)] text-[10px] text-[#52524E]">
                        {perm.permissionKey}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="inline-flex min-h-10 items-center justify-center rounded-sm border border-[#101010]/20 bg-white px-4 text-xs font-semibold text-[#101010]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pending}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-sm bg-[#FFD400] px-4 text-xs font-bold text-[#101010] hover:bg-[#101010] hover:text-white disabled:opacity-40"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pending ? "Creating..." : "Create role"}</span>
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Honest limitation footer */}
      <div className="flex flex-wrap items-start gap-3 border border-[#101010]/12 bg-white px-5 py-4 text-xs text-[#52524E]">
        {permissions.canManage ? (
          <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#101010]" aria-hidden="true" />
        ) : (
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#52524E]" aria-hidden="true" />
        )}
        <p className="leading-relaxed">
          Role deletion is intentionally omitted until a safe reassignment
          workflow exists in the Administrators module. Changes to built-in
          system role keys and deactivation of Super Admin remain blocked by
          database triggers in{" "}
          <span className="font-[family-name:var(--font-admin-mono)]">
            002_dynamic_admin_roles.sql
          </span>
          .
        </p>
      </div>
    </div>
  );
}
