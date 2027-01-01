
import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";

export type AdminContext = {
  userId: string;
  membershipId: string;
  roles: string[];
  permissions: string[];
};

export async function getAdminContext(): Promise<AdminContext | null> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    !process.env.SUPABASE_SECRET_KEY
  ) {
    return null;
  }

  // Verify the user's actual Supabase session.
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  // Use the trusted server client for authorization data.
  const adminClient = createAdminClient();

  const { data: membership, error: membershipError } =
    await adminClient
      .from("admin_memberships")
      .select("id, is_active")
      .eq("user_id", user.id)
      .maybeSingle();

  if (
    membershipError ||
    !membership ||
    !membership.is_active
  ) {
    return null;
  }

  // Load all active roles assigned to this administrator.
  const { data: assignments, error: rolesError } =
    await adminClient
      .from("admin_membership_roles")
      .select(`
        role_id,
        admin_roles!inner (
          role_key,
          is_active
        )
      `)
      .eq("membership_id", membership.id)
      .eq("admin_roles.is_active", true);

  if (rolesError || !assignments || assignments.length === 0) {
    return null;
  }

  const roles = assignments.map((assignment) => {
    const role = assignment.admin_roles as unknown as {
      role_key: string;
      is_active: boolean;
    };

    return role.role_key;
  });

  // Super Admin has unrestricted permissions.
  if (roles.includes("super_admin")) {
    return {
      userId: user.id,
      membershipId: membership.id,
      roles,
      permissions: ["*"],
    };
  }

  const roleIds = assignments.map((assignment) => assignment.role_id);

  // Collect permissions from every assigned role.
  const { data: permissionAssignments, error: permissionsError } =
    await adminClient
      .from("admin_role_permissions")
      .select(`
        admin_permissions!inner (
          permission_key
        )
      `)
      .in("role_id", roleIds);

  if (permissionsError || !permissionAssignments) {
    return null;
  }

  const permissions = [
    ...new Set(
      permissionAssignments.map((assignment) => {
        const permission =
          assignment.admin_permissions as unknown as {
            permission_key: string;
          };

        return permission.permission_key;
      })
    ),
  ];

  return {
    userId: user.id,
    membershipId: membership.id,
    roles,
    permissions,
  };
}

export async function requireAdmin() {
  const admin = await getAdminContext();

  if (!admin) {
    redirect("/admin/login");
  }

  return admin;
}

export async function requireAdminPermission(
  permission: string
) {
  const admin = await requireAdmin();

  if (
    !admin.permissions.includes("*") &&
    !admin.permissions.includes(permission)
  ) {
    redirect("/admin/login?error=access_denied");
  }

  return admin;
}
