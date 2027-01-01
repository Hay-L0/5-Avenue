import { z } from "zod";
import { hasAdminPermission } from "@/lib/admin/navigation";

export type AdminPermissionRecord = {
  id: string;
  permissionKey: string;
  name: string;
  description: string | null;
  category: string;
};

export type AdminRoleRecord = {
  id: string;
  roleKey: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
  assignedAdminCount: number;
  assignedMembershipIds: string[];
  permissionIds: string[];
  permissionKeys: string[];
  createdAt: string;
  updatedAt: string;
};

export type RolesPermissionFlags = {
  canView: boolean;
  canManage: boolean;
  canViewAdmins: boolean;
  isSuperAdmin: boolean;
};

export function getRolesPermissionFlags(
  roles: readonly string[] | undefined,
  permissions: readonly string[] | undefined
): RolesPermissionFlags {
  const isSuperAdmin = Boolean(roles?.includes("super_admin"));
  return {
    canView:
      isSuperAdmin ||
      hasAdminPermission(permissions, "roles.view") ||
      hasAdminPermission(permissions, "roles.manage"),
    canManage: isSuperAdmin || hasAdminPermission(permissions, "roles.manage"),
    canViewAdmins:
      isSuperAdmin || hasAdminPermission(permissions, "admins.view"),
    isSuperAdmin,
  };
}

export const PERMISSION_GROUP_ORDER = [
  { key: "dashboard", label: "Dashboard" },
  { key: "administration", label: "Administrators & Audit" },
  { key: "roles", label: "Roles & Permissions" },
  { key: "content", label: "Content, Shows & Homepage" },
  { key: "inbox", label: "Submissions & Moderation" },
  { key: "notifications", label: "Notifications" },
  { key: "analytics", label: "Analytics" },
  { key: "settings", label: "Settings" },
];

export const createRoleSchema = z.object({
  roleKey: z
    .string()
    .trim()
    .min(2, "Role key must be at least 2 characters.")
    .max(48, "Role key must be under 48 characters.")
    .regex(
      /^[a-z][a-z0-9_]*$/,
      "Use lowercase letters, numbers, and underscores starting with a letter."
    ),
  name: z
    .string()
    .trim()
    .min(2, "Enter a role name.")
    .max(60, "Keep the role name under 60 characters."),
  description: z
    .string()
    .trim()
    .max(240, "Keep the description under 240 characters.")
    .optional(),
  permissionIds: z.array(z.string().min(1)).default([]),
});

export const updateRolePermissionsSchema = z.object({
  roleId: z.string().min(1),
  permissionIds: z.array(z.string().min(1)),
});

export type RolesBackendState =
  | "live"
  | "unconfigured"
  | "awaiting_schema"
  | "restricted"
  | "unavailable";

export type RolesPageData = {
  state: RolesBackendState;
  supabaseConfigured: boolean;
  isPreviewMode: boolean;
  roles: AdminRoleRecord[];
  permissions: AdminPermissionRecord[];
  totalActiveAdmins: number | null;
  message: string;
};
