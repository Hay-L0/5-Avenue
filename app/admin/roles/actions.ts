"use server";

import { revalidatePath } from "next/cache";

import { getAdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { hasAdminPermission } from "@/lib/admin/navigation";
import {
  createRoleSchema,
  updateRolePermissionsSchema,
} from "@/lib/admin/roles-types";

export type RolesActionResult = {
  ok: boolean;
  code:
    | "ok"
    | "unauthenticated"
    | "forbidden"
    | "unconfigured"
    | "protected"
    | "validation_error"
    | "server_error";
  message: string;
};

export async function updateRolePermissionsAction(
  roleId: string,
  permissionIds: string[]
): Promise<RolesActionResult> {
  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      code: "unconfigured",
      message: "Supabase environment variables are not configured.",
    };
  }

  const admin = await getAdminContext();
  if (!admin) {
    return {
      ok: false,
      code: "unauthenticated",
      message: "Sign in as an active administrator to edit permissions.",
    };
  }

  if (
    !admin.roles.includes("super_admin") &&
    !hasAdminPermission(admin.permissions, "roles.manage")
  ) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the roles.manage permission.",
    };
  }

  const parsed = updateRolePermissionsSchema.safeParse({ roleId, permissionIds });
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation_error",
      message: "Invalid role or permission selection.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { data: role, error: roleError } = await adminClient
      .from("admin_roles")
      .select("id, role_key, name, is_system")
      .eq("id", parsed.data.roleId)
      .maybeSingle();

    if (roleError || !role) {
      return {
        ok: false,
        code: "validation_error",
        message: "Selected role could not be found.",
      };
    }

    if (role.role_key === "super_admin") {
      return {
        ok: false,
        code: "protected",
        message:
          "Super Admin retains unrestricted bypass access and cannot be restricted here.",
      };
    }

    // Validate permission IDs actually exist in admin_permissions.
    const uniquePermIds = [...new Set(parsed.data.permissionIds)];
    if (uniquePermIds.length > 0) {
      const { data: validPerms } = await adminClient
        .from("admin_permissions")
        .select("id")
        .in("id", uniquePermIds);

      if (!validPerms || validPerms.length !== uniquePermIds.length) {
        return {
          ok: false,
          code: "validation_error",
          message: "One or more selected permission IDs are invalid.",
        };
      }
    }

    const { data: previousLinks } = await adminClient
      .from("admin_role_permissions")
      .select("permission_id")
      .eq("role_id", parsed.data.roleId);

    const prevIds = (previousLinks ?? []).map((p) => String(p.permission_id));

    const { error: deleteError } = await adminClient
      .from("admin_role_permissions")
      .delete()
      .eq("role_id", parsed.data.roleId);

    if (deleteError) {
      return {
        ok: false,
        code: "server_error",
        message: "Unable to replace existing role permissions.",
      };
    }

    if (uniquePermIds.length > 0) {
      const { error: insertError } = await adminClient
        .from("admin_role_permissions")
        .insert(
          uniquePermIds.map((permissionId) => ({
            role_id: parsed.data.roleId,
            permission_id: permissionId,
          }))
        );

      if (insertError) {
        return {
          ok: false,
          code: "server_error",
          message: "Failed to save the updated permission assignments.",
        };
      }
    }

    await adminClient.from("admin_audit_logs").insert({
      actor_membership_id: admin.membershipId,
      action: "role_permissions_updated",
      entity_type: "admin_role",
      entity_id: parsed.data.roleId,
      details: {
        role_key: role.role_key,
        previous_count: prevIds.length,
        new_count: uniquePermIds.length,
      },
    });

    revalidatePath("/admin/roles");
    revalidatePath("/admin/audit");
    return {
      ok: true,
      code: "ok",
      message: `Updated permissions for ${role.name}.`,
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while saving role permissions.",
    };
  }
}

export async function createCustomRoleAction(payload: {
  roleKey: string;
  name: string;
  description?: string;
  permissionIds: string[];
}): Promise<RolesActionResult> {
  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      code: "unconfigured",
      message: "Supabase environment variables are not configured.",
    };
  }

  const admin = await getAdminContext();
  if (!admin) {
    return {
      ok: false,
      code: "unauthenticated",
      message: "Sign in as a Super Admin to create custom roles.",
    };
  }

  if (!admin.roles.includes("super_admin")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Only Super Admins can create custom roles.",
    };
  }

  const parsed = createRoleSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation_error",
      message: parsed.error.issues[0]?.message ?? "Check role details.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { data: created, error } = await adminClient
      .from("admin_roles")
      .insert({
        role_key: parsed.data.roleKey,
        name: parsed.data.name,
        description: parsed.data.description || null,
        is_system: false,
        is_active: true,
      })
      .select("id, role_key, name")
      .single();

    if (error || !created) {
      return {
        ok: false,
        code: "server_error",
        message:
          error?.code === "23505"
            ? "A role with this key already exists."
            : "Unable to create custom role.",
      };
    }

    const uniquePermIds = [...new Set(parsed.data.permissionIds)];
    if (uniquePermIds.length > 0) {
      await adminClient.from("admin_role_permissions").insert(
        uniquePermIds.map((permissionId) => ({
          role_id: created.id,
          permission_id: permissionId,
        }))
      );
    }

    await adminClient.from("admin_audit_logs").insert({
      actor_membership_id: admin.membershipId,
      action: "role_created",
      entity_type: "admin_role",
      entity_id: created.id,
      details: {
        role_key: created.role_key,
        permission_count: uniquePermIds.length,
      },
    });

    revalidatePath("/admin/roles");
    revalidatePath("/admin/audit");
    return {
      ok: true,
      code: "ok",
      message: `Created custom role "${created.name}".`,
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while creating this role.",
    };
  }
}

export async function toggleRoleActiveAction(
  roleId: string,
  isActive: boolean
): Promise<RolesActionResult> {
  if (!isSupabaseAdminConfigured()) {
    return {
      ok: false,
      code: "unconfigured",
      message: "Supabase environment variables are not configured.",
    };
  }

  const admin = await getAdminContext();
  if (!admin) {
    return {
      ok: false,
      code: "unauthenticated",
      message: "Sign in as a Super Admin to change role status.",
    };
  }

  if (!admin.roles.includes("super_admin")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Only Super Admins can activate or deactivate roles.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const { data: role, error: lookupErr } = await adminClient
      .from("admin_roles")
      .select("id, role_key, name, is_system")
      .eq("id", roleId)
      .maybeSingle();

    if (lookupErr || !role) {
      return {
        ok: false,
        code: "validation_error",
        message: "Role could not be found.",
      };
    }

    if (role.role_key === "super_admin" && !isActive) {
      return {
        ok: false,
        code: "protected",
        message: "The Super Admin role cannot be deactivated.",
      };
    }

    const { error } = await adminClient
      .from("admin_roles")
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq("id", roleId);

    if (error) {
      return {
        ok: false,
        code: "server_error",
        message: "Unable to update role active state.",
      };
    }

    await adminClient.from("admin_audit_logs").insert({
      actor_membership_id: admin.membershipId,
      action: isActive ? "role_activated" : "role_deactivated",
      entity_type: "admin_role",
      entity_id: roleId,
      details: { role_key: role.role_key },
    });

    revalidatePath("/admin/roles");
    revalidatePath("/admin/audit");
    return {
      ok: true,
      code: "ok",
      message: `${role.name} marked as ${isActive ? "active" : "inactive"}.`,
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while updating role status.",
    };
  }
}
