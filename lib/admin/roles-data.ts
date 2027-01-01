import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import {
  getRolesPermissionFlags,
  type AdminPermissionRecord,
  type AdminRoleRecord,
  type RolesPageData,
} from "@/lib/admin/roles-types";

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("could not find the table");
}

export async function getRolesPageData(
  admin: AdminContext | null,
  options?: { preview?: boolean }
): Promise<RolesPageData> {
  const supabaseConfigured = isSupabaseAdminConfigured();
  const isPreviewMode = Boolean(options?.preview);

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      supabaseConfigured,
      isPreviewMode,
      roles: [],
      permissions: [],
      totalActiveAdmins: null,
      message: isPreviewMode
        ? "UI preview mode: connect Supabase and sign in with roles.view or roles.manage to inspect and edit live dynamic roles."
        : "Supabase environment variables are not configured.",
    };
  }

  const flags = getRolesPermissionFlags(admin.roles, admin.permissions);
  if (!flags.canView) {
    return {
      state: "restricted",
      supabaseConfigured,
      isPreviewMode,
      roles: [],
      permissions: [],
      totalActiveAdmins: null,
      message:
        "Your assigned role does not include roles.view or roles.manage.",
    };
  }

  const adminClient = createAdminClient();

  try {
    const [rolesRes, permsRes, rolePermsRes, memberRolesRes, activeAdminsRes] =
      await Promise.all([
        adminClient
          .from("admin_roles")
          .select("id, role_key, name, description, is_system, is_active, created_at, updated_at")
          .order("is_system", { ascending: false })
          .order("name", { ascending: true }),
        adminClient
          .from("admin_permissions")
          .select("id, permission_key, name, description, category")
          .order("category", { ascending: true })
          .order("permission_key", { ascending: true }),
        adminClient
          .from("admin_role_permissions")
          .select("role_id, permission_id"),
        adminClient
          .from("admin_membership_roles")
          .select("membership_id, role_id, admin_memberships!inner(id, is_active)")
          .eq("admin_memberships.is_active", true),
        adminClient
          .from("admin_memberships")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
      ]);

    if (rolesRes.error || permsRes.error) {
      const err = rolesRes.error ?? permsRes.error;
      if (isMissingTableError(err)) {
        return {
          state: "awaiting_schema",
          supabaseConfigured,
          isPreviewMode,
          roles: [],
          permissions: [],
          totalActiveAdmins: null,
          message:
            "Dynamic role tables (admin_roles / admin_permissions) were not found in Supabase. Run migration 002_dynamic_admin_roles.sql.",
        };
      }
      return {
        state: "unavailable",
        supabaseConfigured,
        isPreviewMode,
        roles: [],
        permissions: [],
        totalActiveAdmins: null,
        message: "Roles and permissions could not be loaded from Supabase.",
      };
    }

    const permissions: AdminPermissionRecord[] = Array.isArray(permsRes.data)
      ? permsRes.data.map((p) => ({
          id: String(p.id),
          permissionKey: String(p.permission_key),
          name: String(p.name),
          description: p.description ? String(p.description) : null,
          category: String(p.category ?? "other"),
        }))
      : [];

    const permKeyById = new Map(permissions.map((p) => [p.id, p.permissionKey]));
    const permIdsByRole = new Map<string, string[]>();
    if (Array.isArray(rolePermsRes.data)) {
      for (const link of rolePermsRes.data) {
        const roleId = String(link.role_id);
        const permId = String(link.permission_id);
        const list = permIdsByRole.get(roleId) ?? [];
        list.push(permId);
        permIdsByRole.set(roleId, list);
      }
    }

    const membersByRole = new Map<string, string[]>();
    if (Array.isArray(memberRolesRes.data)) {
      for (const link of memberRolesRes.data) {
        const roleId = String(link.role_id);
        const memId = String(link.membership_id);
        const list = membersByRole.get(roleId) ?? [];
        if (!list.includes(memId)) list.push(memId);
        membersByRole.set(roleId, list);
      }
    }

    const roles: AdminRoleRecord[] = Array.isArray(rolesRes.data)
      ? rolesRes.data.map((r) => {
          const id = String(r.id);
          const roleKey = String(r.role_key);
          const assignedIds = permIdsByRole.get(id) ?? [];
          const assignedMembers = membersByRole.get(id) ?? [];
          return {
            id,
            roleKey,
            name: String(r.name),
            description: r.description ? String(r.description) : null,
            isSystem: Boolean(r.is_system),
            isActive: Boolean(r.is_active),
            assignedAdminCount: assignedMembers.length,
            assignedMembershipIds: assignedMembers,
            permissionIds: assignedIds,
            permissionKeys:
              roleKey === "super_admin"
                ? ["*"]
                : assignedIds
                    .map((pid) => permKeyById.get(pid))
                    .filter((k): k is string => Boolean(k)),
            createdAt: String(r.created_at ?? new Date().toISOString()),
            updatedAt: String(r.updated_at ?? r.created_at ?? new Date().toISOString()),
          };
        })
      : [];

    return {
      state: "live",
      supabaseConfigured,
      isPreviewMode,
      roles,
      permissions,
      totalActiveAdmins:
        !activeAdminsRes.error && typeof activeAdminsRes.count === "number"
          ? activeAdminsRes.count
          : null,
      message: "Loaded from public.admin_roles and public.admin_permissions.",
    };
  } catch {
    return {
      state: "unavailable",
      supabaseConfigured,
      isPreviewMode,
      roles: [],
      permissions: [],
      totalActiveAdmins: null,
      message: "An unexpected error occurred while loading roles.",
    };
  }
}
