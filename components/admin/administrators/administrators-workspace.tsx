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
  IconMailPlus as MailPlus,
  IconRefresh as RefreshCw,
  IconSearch as Search,
  IconAdmins as ShieldCheck,
  IconUserManage as UserCog,
} from "@/components/icons";

import type {
  AdminMemberRecord,
  AdministratorsPageData,
  AdministratorsPermissionFlags,
} from "@/lib/admin/administrators-types";
import {
  inviteAdminAction,
  toggleAdminActiveAction,
  updateAdminRolesAction,
} from "@/app/admin/administrators/actions";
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

type AdministratorsWorkspaceProps = {
  data: AdministratorsPageData;
  permissions: AdministratorsPermissionFlags;
  isPreviewMode?: boolean;
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdministratorsWorkspace({
  data,
  permissions,
  isPreviewMode = false,
}: AdministratorsWorkspaceProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [pending, startTransition] = useTransition();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [roleFilter, setRoleFilter] = useState("all");

  const [selectedMember, setSelectedMember] = useState<AdminMemberRecord | null>(null);
  const [draftRoleIds, setDraftRoleIds] = useState<string[]>([]);
  const [confirmToggleTarget, setConfirmToggleTarget] = useState<AdminMemberRecord | null>(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRoleIds, setInviteRoleIds] = useState<string[]>([]);

  const isLive = data.state === "live";

  const assignableRoles = useMemo(
    () =>
      data.availableRoles.filter(
        (role) => role.isActive && (permissions.isSuperAdmin || role.roleKey !== "super_admin")
      ),
    [data.availableRoles, permissions.isSuperAdmin]
  );

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.members.filter((m) => {
      if (statusFilter === "active" && !m.isActive) return false;
      if (statusFilter === "inactive" && m.isActive) return false;
      if (roleFilter !== "all" && !m.roles.some((r) => r.id === roleFilter)) {
        return false;
      }
      if (!q) return true;
      return (
        (m.email ?? "").toLowerCase().includes(q) ||
        m.membershipId.toLowerCase().includes(q) ||
        m.userId.toLowerCase().includes(q) ||
        m.roles.some((r) => r.name.toLowerCase().includes(q) || r.roleKey.toLowerCase().includes(q))
      );
    });
  }, [data.members, query, statusFilter, roleFilter]);

  const activeCount = useMemo(
    () => data.members.filter((m) => m.isActive).length,
    [data.members]
  );
  const inactiveCount = data.members.length - activeCount;

  const isLastActiveSuperAdmin = (member: AdminMemberRecord): boolean =>
    member.isActive &&
    member.roles.some((r) => r.roleKey === "super_admin" && r.isActive) &&
    (data.activeSuperAdminCount ?? 0) <= 1;

  const openManageDialog = (member: AdminMemberRecord) => {
    setSelectedMember(member);
    setDraftRoleIds(member.roles.map((r) => r.id));
  };

  const toggleDraftRole = (roleId: string) => {
    setDraftRoleIds((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId]
    );
  };

  const handleSaveRoles = () => {
    if (!selectedMember) return;
    startTransition(async () => {
      const result = await updateAdminRolesAction(
        selectedMember.membershipId,
        draftRoleIds
      );
      if (result.ok) {
        toast.success(result.message);
        setSelectedMember(null);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleConfirmToggleActive = () => {
    if (!confirmToggleTarget) return;
    startTransition(async () => {
      const result = await toggleAdminActiveAction(
        confirmToggleTarget.membershipId,
        !confirmToggleTarget.isActive
      );
      setConfirmToggleTarget(null);
      if (result.ok) {
        toast.success(result.message);
        setSelectedMember(null);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await inviteAdminAction({
        email: inviteEmail,
        roleIds: inviteRoleIds,
      });
      if (result.ok) {
        toast.success(result.message);
        setInviteOpen(false);
        setInviteEmail("");
        setInviteRoleIds([]);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    });
  };

  const rolesHref = isPreviewMode
    ? "/admin/preview/roles"
    : "/admin/roles";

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
        aria-labelledby="administrators-heading"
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
                public.admin_memberships · admin_membership_roles
              </span>
            </p>

            <h2
              id="administrators-heading"
              className="mt-3 text-balance font-[family-name:var(--font-admin-display)] text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#101010]"
            >
              Administrators
            </h2>

            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.6] text-[#52524E]">
              Review active and inactive administrator memberships, assign
              multiple dynamic roles per member, and invite new teammates via
              Supabase Auth while preserving last-Super-Admin safeguards.
            </p>

            {isPreviewMode && (
              <p className="mt-3 text-xs leading-relaxed text-[#52524E]">
                <strong className="font-semibold text-[#101010]">
                  UI preview mode
                </strong>
                <span aria-hidden="true" className="mx-1.5 text-[#101010]/30">
                  ·
                </span>
                No live Supabase session connected. Administrator memberships
                load strictly from Supabase once configured.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isLive && permissions.canInvite && (
              <button
                type="button"
                onClick={() => setInviteOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm bg-[#FFD400] px-4 py-2 text-xs font-bold text-[#101010] transition-colors hover:bg-[#101010] hover:text-white sm:min-h-10"
              >
                <MailPlus className="h-4 w-4" aria-hidden="true" />
                <span>Invite administrator</span>
              </button>
            )}

            <Link
              href={rolesHref}
              className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-sm border border-[#101010]/20 bg-white px-4 py-2 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#101010] hover:text-white sm:min-h-10"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Roles &amp; Permissions</span>
            </Link>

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
        aria-label="Administrator summary"
        className="grid grid-cols-2 gap-px border border-[#101010]/12 bg-[#101010]/12 lg:grid-cols-4"
      >
        <article className="bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#52524E]">Total members</p>
          <p
            className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
              isLive ? "text-[#101010]" : "text-[#101010]/30"
            }`}
          >
            {isLive ? data.members.length : "—"}
          </p>
          <p className="mt-2 text-xs text-[#52524E]">
            From public.admin_memberships
          </p>
        </article>

        <article className="bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#52524E]">Active</p>
          <p
            className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
              isLive ? "text-[#101010]" : "text-[#101010]/30"
            }`}
          >
            {isLive ? activeCount : "—"}
          </p>
          <p className="mt-2 text-xs text-[#52524E]">Enabled for portal sign-in</p>
        </article>

        <article className="bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#52524E]">Inactive</p>
          <p
            className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
              isLive ? "text-[#101010]" : "text-[#101010]/30"
            }`}
          >
            {isLive ? inactiveCount : "—"}
          </p>
          <p className="mt-2 text-xs text-[#52524E]">Access suspended</p>
        </article>

        <article className="bg-white p-5 sm:p-6">
          <p className="text-xs font-semibold text-[#52524E]">
            Active Super Admins
          </p>
          <p
            className={`mt-4 font-[family-name:var(--font-admin-display)] text-3xl font-extrabold leading-none tabular-nums ${
              isLive && data.activeSuperAdminCount !== null
                ? "text-[#101010]"
                : "text-[#101010]/30"
            }`}
          >
            {isLive && data.activeSuperAdminCount !== null
              ? data.activeSuperAdminCount
              : "—"}
          </p>
          <p className="mt-2 text-xs text-[#52524E]">
            Protected minimum: 1 active
          </p>
        </article>
      </motion.section>

      {/* Main Directory */}
      <motion.section {...reveal(0.08)} aria-label="Administrator directory">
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
                ? "Schema required"
                : data.state === "restricted"
                ? "Permission required"
                : data.state === "unavailable"
                ? "Query unavailable"
                : "Backend not connected"
            }
            title={
              data.state === "restricted"
                ? "Administrator directory restricted by role"
                : data.state === "awaiting_schema"
                ? "Administrator tables not yet available"
                : data.state === "unavailable"
                ? "Unable to load administrators"
                : "No live administrator directory connected"
            }
            description={data.message}
            secondaryNote="Required permissions: admins.view, admins.invite, or admins.manage · Invitations use Supabase Auth (inviteUserByEmail) and write memberships plus admin_membership_roles safely."
          />
        ) : (
          <div className="border border-[#101010]/12 bg-white">
            {/* Filters */}
            <div className="flex flex-col gap-3 border-b border-[#101010]/10 bg-[#F4F4F0]/55 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="relative w-full sm:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52524E]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search email, ID, or role..."
                  aria-label="Search administrators"
                  className="h-10 w-full rounded-sm border border-[#101010]/15 bg-white pl-9 pr-3 text-xs text-[#101010] outline-none focus:border-[#101010]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as "all" | "active" | "inactive")
                  }
                  aria-label="Filter by status"
                  className="h-10 rounded-sm border border-[#101010]/15 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>

                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  aria-label="Filter by role"
                  className="h-10 rounded-sm border border-[#101010]/15 bg-white px-3 text-xs font-medium text-[#101010] outline-none focus:border-[#101010]"
                >
                  <option value="all">All roles</option>
                  {data.availableRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredMembers.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[#52524E]">
                No administrator memberships match your current filters.
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#101010]/10 bg-[#F4F4F0]/40 text-[11px] font-semibold text-[#52524E]">
                        <th className="px-6 py-3">Administrator</th>
                        <th className="px-4 py-3">Assigned roles</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Joined</th>
                        <th className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#101010]/10">
                      {filteredMembers.map((member) => {
                        const isSelf =
                          member.membershipId === data.currentMembershipId;
                        const lockedSuper = isLastActiveSuperAdmin(member);
                        return (
                          <tr
                            key={member.membershipId}
                            className="transition-colors hover:bg-[#FAF9F3]"
                          >
                            <td className="px-6 py-4">
                              <p className="text-[13px] font-semibold text-[#101010]">
                                {member.email ?? `User ${member.userId.slice(0, 8)}`}
                                {isSelf && (
                                  <span className="ml-2 font-[family-name:var(--font-admin-mono)] text-[10px] font-normal text-[#52524E]">
                                    (You)
                                  </span>
                                )}
                              </p>
                              <p className="mt-0.5 font-[family-name:var(--font-admin-mono)] text-[10.5px] text-[#52524E]">
                                Membership {member.membershipId.slice(0, 8)}
                              </p>
                            </td>

                            <td className="px-4 py-4">
                              {member.roles.length === 0 ? (
                                <span className="text-xs text-[#991B1B]">
                                  No roles assigned
                                </span>
                              ) : (
                                <div className="flex flex-wrap gap-1.5">
                                  {member.roles.map((r) => (
                                    <span
                                      key={r.id}
                                      className={`border px-2 py-0.5 font-[family-name:var(--font-admin-mono)] text-[10.5px] ${
                                        r.roleKey === "super_admin"
                                          ? "border-[#101010] bg-[#101010] text-[#FFD400]"
                                          : r.isActive
                                          ? "border-[#101010]/15 bg-[#F4F4F0] text-[#101010]"
                                          : "border-[#101010]/10 bg-white text-[#52524E] line-through"
                                      }`}
                                    >
                                      {r.name}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </td>

                            <td className="px-4 py-4">
                              <span
                                className={`font-[family-name:var(--font-admin-mono)] text-[11px] font-medium ${
                                  member.isActive
                                    ? "text-[#101010]"
                                    : "text-[#991B1B]"
                                }`}
                              >
                                {member.isActive ? "Active" : "Inactive"}
                              </span>
                              {lockedSuper && (
                                <p className="mt-0.5 text-[10px] text-[#52524E]">
                                  Last active Super Admin
                                </p>
                              )}
                            </td>

                            <td className="px-4 py-4 font-[family-name:var(--font-admin-mono)] text-xs text-[#52524E] tabular-nums">
                              {formatDate(member.createdAt)}
                            </td>

                            <td className="px-6 py-4 text-right">
                              {permissions.canManage &&
                              (permissions.isSuperAdmin ||
                                !member.roles.some(
                                  (r) => r.roleKey === "super_admin"
                                )) ? (
                                <button
                                  type="button"
                                  onClick={() => openManageDialog(member)}
                                  className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-[#101010]/20 bg-white px-3 text-xs font-semibold text-[#101010] transition-colors hover:border-[#101010] hover:bg-[#101010] hover:text-white"
                                >
                                  <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Manage</span>
                                </button>
                              ) : (
                                <span className="text-[11px] text-[#52524E]">
                                  {permissions.canManage
                                    ? "Super Admin only"
                                    : "View only"}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Cards */}
                <ul className="divide-y divide-[#101010]/10 md:hidden">
                  {filteredMembers.map((member) => {
                    const isSelf =
                      member.membershipId === data.currentMembershipId;
                    return (
                      <li key={member.membershipId} className="space-y-3 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#101010]">
                              {member.email ?? `User ${member.userId.slice(0, 8)}`}
                              {isSelf ? " (You)" : ""}
                            </p>
                            <p className="mt-0.5 font-[family-name:var(--font-admin-mono)] text-[10.5px] text-[#52524E]">
                              {member.membershipId.slice(0, 8)} ·{" "}
                              {formatDate(member.createdAt)}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 font-[family-name:var(--font-admin-mono)] text-[11px] font-medium ${
                              member.isActive
                                ? "text-[#101010]"
                                : "text-[#991B1B]"
                            }`}
                          >
                            {member.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {member.roles.length === 0 ? (
                            <span className="text-xs text-[#991B1B]">
                              No roles assigned
                            </span>
                          ) : (
                            member.roles.map((r) => (
                              <span
                                key={r.id}
                                className={`border px-2 py-0.5 font-[family-name:var(--font-admin-mono)] text-[10.5px] ${
                                  r.roleKey === "super_admin"
                                    ? "border-[#101010] bg-[#101010] text-[#FFD400]"
                                    : "border-[#101010]/15 bg-[#F4F4F0] text-[#101010]"
                                }`}
                              >
                                {r.name}
                              </span>
                            ))
                          )}
                        </div>

                        {permissions.canManage &&
                        (permissions.isSuperAdmin ||
                          !member.roles.some(
                            (r) => r.roleKey === "super_admin"
                          )) ? (
                          <button
                            type="button"
                            onClick={() => openManageDialog(member)}
                            className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-sm border border-[#101010]/20 bg-white px-3 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#101010] hover:text-white"
                          >
                            <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Manage roles &amp; status</span>
                          </button>
                        ) : permissions.canManage ? (
                          <p className="text-[11px] text-[#52524E]">
                            Managed by Super Admins only
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        )}
      </motion.section>

      {/* Safeguard note */}
      <div className="flex flex-wrap items-start gap-3 border border-[#101010]/12 bg-white px-5 py-4 text-xs text-[#52524E]">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0 text-[#101010]"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          Multiple Super Admins are supported. Deactivating or removing the
          Super Admin role from the last active Super Admin is blocked in both
          server actions and database triggers.
          {isLive && !data.emailLookupAvailable && (
            <>
              {" "}
              Supabase Auth email lookup was unavailable for this session, so
              verified user IDs are shown without fabricating emails.
            </>
          )}
        </p>
      </div>

      {/* Manage Administrator Dialog */}
      <Dialog
        open={Boolean(selectedMember)}
        onOpenChange={(open) => {
          if (!open) setSelectedMember(null);
        }}
      >
        <DialogContent className="max-h-[88vh] max-w-[calc(100%-2rem)] overflow-y-auto rounded-sm border border-[#101010]/15 bg-white p-6 text-[#101010] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-admin-display)] text-lg font-bold">
              Manage administrator
            </DialogTitle>
            <DialogDescription className="text-xs text-[#52524E]">
              {selectedMember?.email ??
                `User ${selectedMember?.userId.slice(0, 8) ?? ""}`}{" "}
              · Membership {selectedMember?.membershipId.slice(0, 8) ?? ""}
            </DialogDescription>
          </DialogHeader>

          {selectedMember && (
            <div className="mt-3 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#101010]">
                  Assigned roles ({draftRoleIds.length} selected)
                </p>
                <div className="space-y-2 border border-[#101010]/12 p-3">
                  {data.availableRoles.map((role) => {
                    const checked = draftRoleIds.includes(role.id);
                    const isSuperRole = role.roleKey === "super_admin";
                    const disabled =
                      pending ||
                      (!role.isActive && !checked) ||
                      (isSuperRole && !permissions.isSuperAdmin) ||
                      (isSuperRole &&
                        checked &&
                        isLastActiveSuperAdmin(selectedMember));

                    return (
                      <label
                        key={role.id}
                        className={`flex items-start gap-2.5 text-xs ${
                          disabled ? "opacity-60" : "cursor-pointer"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggleDraftRole(role.id)}
                          className="mt-0.5 h-4 w-4 accent-[#101010]"
                        />
                        <span>
                          <span className="font-semibold text-[#101010]">
                            {role.name}
                          </span>
                          <span className="ml-1.5 font-[family-name:var(--font-admin-mono)] text-[10px] text-[#52524E]">
                            {role.roleKey}
                            {!role.isActive ? " · inactive" : ""}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#101010]/10 pt-4">
                <div>
                  <p className="text-xs font-semibold text-[#101010]">
                    Membership status
                  </p>
                  <p className="text-[11px] text-[#52524E]">
                    {selectedMember.isActive
                      ? "Active — can sign in to /admin."
                      : "Inactive — sign-in blocked."}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={
                    pending ||
                    (selectedMember.isActive &&
                      isLastActiveSuperAdmin(selectedMember))
                  }
                  onClick={() => setConfirmToggleTarget(selectedMember)}
                  className="inline-flex min-h-9 items-center rounded-sm border border-[#101010]/20 bg-white px-3 text-xs font-semibold text-[#101010] hover:border-[#101010] hover:bg-[#F4F4F0] disabled:opacity-45"
                >
                  {selectedMember.isActive ? "Deactivate" : "Reactivate"}
                </button>
              </div>

              <DialogFooter className="gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="inline-flex min-h-10 items-center justify-center rounded-sm border border-[#101010]/20 bg-white px-4 text-xs font-semibold text-[#101010]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={pending || draftRoleIds.length === 0}
                  onClick={handleSaveRoles}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-sm bg-[#FFD400] px-4 text-xs font-bold text-[#101010] hover:bg-[#101010] hover:text-white disabled:opacity-40"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pending ? "Saving..." : "Save roles"}</span>
                </button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Invite Administrator Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="max-h-[88vh] max-w-[calc(100%-2rem)] overflow-y-auto rounded-sm border border-[#101010]/15 bg-white p-6 text-[#101010] sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-admin-display)] text-lg font-bold">
              Invite administrator
            </DialogTitle>
            <DialogDescription className="text-xs text-[#52524E]">
              Sends an authentic Supabase Auth invite email and creates the
              admin_memberships + admin_membership_roles records. Requires Auth
              SMTP to be configured in Supabase.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleInvite} className="mt-2 space-y-4">
            <div className="space-y-1">
              <label
                htmlFor="invite-admin-email"
                className="text-xs font-semibold text-[#101010]"
              >
                Email address
              </label>
              <input
                id="invite-admin-email"
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="teammate@bellsuniversity.edu.ng"
                className="h-10 w-full rounded-sm border border-[#101010]/18 px-3 text-sm outline-none focus:border-[#101010]"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#101010]">
                Initial roles ({inviteRoleIds.length} selected)
              </p>
              <div className="max-h-48 space-y-2 overflow-y-auto border border-[#101010]/12 p-3">
                {assignableRoles.map((role) => {
                  const active = inviteRoleIds.includes(role.id);
                  return (
                    <label
                      key={role.id}
                      className="flex cursor-pointer items-center gap-2.5 text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() =>
                          setInviteRoleIds((prev) =>
                            prev.includes(role.id)
                              ? prev.filter((id) => id !== role.id)
                              : [...prev, role.id]
                          )
                        }
                        className="h-4 w-4 accent-[#101010]"
                      />
                      <span className="font-medium text-[#101010]">
                        {role.name}
                      </span>
                      <span className="font-[family-name:var(--font-admin-mono)] text-[10px] text-[#52524E]">
                        {role.roleKey}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="inline-flex min-h-10 items-center justify-center rounded-sm border border-[#101010]/20 bg-white px-4 text-xs font-semibold text-[#101010]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pending || inviteRoleIds.length === 0}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-sm bg-[#FFD400] px-4 text-xs font-bold text-[#101010] hover:bg-[#101010] hover:text-white disabled:opacity-40"
              >
                <MailPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{pending ? "Sending..." : "Send invitation"}</span>
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirm Activate / Deactivate */}
      <ContentConfirmDialog
        open={Boolean(confirmToggleTarget)}
        onOpenChange={(open) => {
          if (!open) setConfirmToggleTarget(null);
        }}
        title={
          confirmToggleTarget?.isActive
            ? "Deactivate administrator?"
            : "Reactivate administrator?"
        }
        description={
          confirmToggleTarget?.isActive
            ? "Deactivating immediately blocks this administrator from signing in and logs the change to public.admin_audit_logs."
            : "Reactivating restores access under this administrator's currently assigned roles."
        }
        confirmLabel={
          confirmToggleTarget?.isActive ? "Deactivate" : "Reactivate"
        }
        destructive={Boolean(confirmToggleTarget?.isActive)}
        pending={pending}
        onConfirm={handleConfirmToggleActive}
      />
    </div>
  );
}
