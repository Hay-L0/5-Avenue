import { z } from "zod";
import { hasAdminPermission } from "@/lib/admin/navigation";

export type AdminRoleSummary = {
  id: string;
  roleKey: string;
  name: string;
  isSystem: boolean;
  isActive: boolean;
};

export type AdminMemberRecord = {
  membershipId: string;
  userId: string;
  email: string | null;
  isActive: boolean;
  roles: AdminRoleSummary[];
  createdAt: string;
  updatedAt: string;
};

export type AdministratorsPermissionFlags = {
  canView: boolean;
  canInvite: boolean;
  canManage: boolean;
  canViewRoles: boolean;
  isSuperAdmin: boolean;
};

export function getAdministratorsPermissionFlags(
  roles: readonly string[] | undefined,
  permissions: readonly string[] | undefined
): AdministratorsPermissionFlags {
  const isSuperAdmin = Boolean(roles?.includes("super_admin"));
  return {
    canView:
      isSuperAdmin ||
      hasAdminPermission(permissions, "admins.view") ||
      hasAdminPermission(permissions, "admins.manage") ||
      hasAdminPermission(permissions, "admins.invite"),
    canInvite: isSuperAdmin || hasAdminPermission(permissions, "admins.invite"),
    canManage: isSuperAdmin || hasAdminPermission(permissions, "admins.manage"),
    canViewRoles:
      isSuperAdmin ||
      hasAdminPermission(permissions, "roles.view") ||
      hasAdminPermission(permissions, "roles.manage"),
    isSuperAdmin,
  };
}

export type AdministratorsBackendState =
  | "live"
  | "unconfigured"
  | "awaiting_schema"
  | "restricted"
  | "unavailable";

export type AdministratorsPageData = {
  state: AdministratorsBackendState;
  supabaseConfigured: boolean;
  isPreviewMode: boolean;
  currentMembershipId: string | null;
  members: AdminMemberRecord[];
  availableRoles: AdminRoleSummary[];
  activeSuperAdminCount: number | null;
  emailLookupAvailable: boolean;
  message: string;
};

export const inviteAdminSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(254, "Email address is too long."),
  roleIds: z
    .array(z.string().min(1))
    .min(1, "Select at least one role for this administrator."),
});

export const updateAdminRolesSchema = z.object({
  membershipId: z.string().min(1, "Invalid administrator membership."),
  roleIds: z
    .array(z.string().min(1))
    .min(1, "An administrator must retain at least one assigned role."),
});

export const toggleAdminActiveSchema = z.object({
  membershipId: z.string().min(1, "Invalid administrator membership."),
  isActive: z.boolean(),
});
