import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import {
  getAdministratorsPermissionFlags,
  type AdminMemberRecord,
  type AdminRoleSummary,
  type AdministratorsPageData,
} from "@/lib/admin/administrators-types";

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("could not find the table");
}

export async function getAdministratorsPageData(
  admin: AdminContext | null,
  options?: { preview?: boolean }
): Promise<AdministratorsPageData> {
  const supabaseConfigured = isSupabaseAdminConfigured();
  const isPreviewMode = Boolean(options?.preview);

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      supabaseConfigured,
      isPreviewMode,
      currentMembershipId: null,
      members: [],
      availableRoles: [],
      activeSuperAdminCount: null,
      emailLookupAvailable: false,
      message: isPreviewMode
        ? "UI preview mode: connect Supabase and sign in with admins.view, admins.invite, or admins.manage to review live administrator memberships."
        : "Supabase environment variables are not configured.",
    };
  }

  const flags = getAdministratorsPermissionFlags(admin.roles, admin.permissions);
  if (!flags.canView) {
    return {
      state: "restricted",
      supabaseConfigured,
      isPreviewMode,
      currentMembershipId: admin.membershipId,
      members: [],
      availableRoles: [],
      activeSuperAdminCount: null,
      emailLookupAvailable: false,
      message:
        "Your assigned role does not include admins.view, admins.invite, or admins.manage.",
    };
  }

  const adminClient = createAdminClient();

  try {
    const [membershipsRes, rolesRes, linksRes] = await Promise.all([
      adminClient
        .from("admin_memberships")
        .select("id, user_id, is_active, created_at, updated_at")
        .order("is_active", { ascending: false })
        .order("created_at", { ascending: true }),
      adminClient
        .from("admin_roles")
        .select("id, role_key, name, is_system, is_active")
        .order("is_system", { ascending: false })
        .order("name", { ascending: true }),
      adminClient
        .from("admin_membership_roles")
        .select("membership_id, role_id"),
    ]);

    if (membershipsRes.error || rolesRes.error || linksRes.error) {
      const err = membershipsRes.error ?? rolesRes.error ?? linksRes.error;
      if (isMissingTableError(err)) {
        return {
          state: "awaiting_schema",
          supabaseConfigured,
          isPreviewMode,
          currentMembershipId: admin.membershipId,
          members: [],
          availableRoles: [],
          activeSuperAdminCount: null,
          emailLookupAvailable: false,
          message:
            "Administrator tables (admin_memberships, admin_roles, admin_membership_roles) were not found in Supabase.",
        };
      }
      return {
        state: "unavailable",
        supabaseConfigured,
        isPreviewMode,
        currentMembershipId: admin.membershipId,
        members: [],
        availableRoles: [],
        activeSuperAdminCount: null,
        emailLookupAvailable: false,
        message: "Administrator memberships could not be loaded from Supabase.",
      };
    }

    const availableRoles: AdminRoleSummary[] = Array.isArray(rolesRes.data)
      ? rolesRes.data.map((r) => ({
          id: String(r.id),
          roleKey: String(r.role_key),
          name: String(r.name),
          isSystem: Boolean(r.is_system),
          isActive: Boolean(r.is_active),
        }))
      : [];

    const roleById = new Map(availableRoles.map((r) => [r.id, r]));
    const rolesByMembership = new Map<string, AdminRoleSummary[]>();

    if (Array.isArray(linksRes.data)) {
      for (const link of linksRes.data) {
        const membershipId = String(link.membership_id);
        const roleId = String(link.role_id);
        const role = roleById.get(roleId);
        if (!role) continue;
        const list = rolesByMembership.get(membershipId) ?? [];
        if (!list.some((existing) => existing.id === role.id)) {
          list.push(role);
        }
        rolesByMembership.set(membershipId, list);
      }
    }

    const rawMembers = Array.isArray(membershipsRes.data)
      ? membershipsRes.data
      : [];

    // Safely enrich emails from Supabase Auth without ever fabricating names/emails.
    let emailLookupAvailable = true;
    const emailByUserId = new Map<string, string | null>();
    const uniqueUserIds = [
      ...new Set(rawMembers.map((m) => String(m.user_id))),
    ];

    if (uniqueUserIds.length > 0) {
      const lookups = await Promise.allSettled(
        uniqueUserIds.map(async (uid) => {
          const { data, error } = await adminClient.auth.admin.getUserById(uid);
          if (error || !data?.user) {
            throw error ?? new Error("User not found");
          }
          return { uid, email: data.user.email ?? null };
        })
      );

      let fulfilledCount = 0;
      for (const res of lookups) {
        if (res.status === "fulfilled") {
          fulfilledCount += 1;
          emailByUserId.set(res.value.uid, res.value.email);
        }
      }
      if (fulfilledCount === 0) {
        emailLookupAvailable = false;
      }
    }

    const members: AdminMemberRecord[] = rawMembers.map((m) => {
      const membershipId = String(m.id);
      const userId = String(m.user_id);
      const assignedRoles = rolesByMembership.get(membershipId) ?? [];
      return {
        membershipId,
        userId,
        email: emailByUserId.get(userId) ?? null,
        isActive: Boolean(m.is_active),
        roles: assignedRoles,
        createdAt: String(m.created_at ?? new Date().toISOString()),
        updatedAt: String(m.updated_at ?? m.created_at ?? new Date().toISOString()),
      };
    });

    const activeSuperAdminCount = members.filter(
      (m) =>
        m.isActive &&
        m.roles.some((r) => r.roleKey === "super_admin" && r.isActive)
    ).length;

    return {
      state: "live",
      supabaseConfigured,
      isPreviewMode,
      currentMembershipId: admin.membershipId,
      members,
      availableRoles,
      activeSuperAdminCount,
      emailLookupAvailable,
      message:
        "Loaded from public.admin_memberships and public.admin_membership_roles.",
    };
  } catch {
    return {
      state: "unavailable",
      supabaseConfigured,
      isPreviewMode,
      currentMembershipId: admin.membershipId,
      members: [],
      availableRoles: [],
      activeSuperAdminCount: null,
      emailLookupAvailable: false,
      message: "An unexpected error occurred while loading administrators.",
    };
  }
}
