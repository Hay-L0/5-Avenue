"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { getAdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { hasAdminPermission } from "@/lib/admin/navigation";
import {
  inviteAdminSchema,
  toggleAdminActiveSchema,
  updateAdminRolesSchema,
} from "@/lib/admin/administrators-types";

export type AdministratorsActionResult = {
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

function isLastSuperAdminTriggerError(error: { message?: string } | null): boolean {
  const msg = (error?.message ?? "").toLowerCase();
  return msg.includes("last") && msg.includes("super");
}

async function resolveInviteRedirectUrl(): Promise<string | undefined> {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return `${envUrl.replace(/\/+$/, "")}/admin/login`;
  }

  try {
    const hdrs = await headers();
    const host = hdrs.get("x-forwarded-host") ?? hdrs.get("host");
    const proto = hdrs.get("x-forwarded-proto") ?? "https";
    if (host && /^[a-z0-9.:-]+$/i.test(host) && (proto === "https" || proto === "http")) {
      return `${proto}://${host}/admin/login`;
    }
  } catch {
    // Ignore header access errors outside request scope.
  }

  return undefined;
}

export async function toggleAdminActiveAction(
  membershipId: string,
  isActive: boolean
): Promise<AdministratorsActionResult> {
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
      message: "Sign in as an active administrator to manage memberships.",
    };
  }

  const isSuperAdmin = admin.roles.includes("super_admin");
  if (!isSuperAdmin && !hasAdminPermission(admin.permissions, "admins.manage")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the admins.manage permission.",
    };
  }

  const parsed = toggleAdminActiveSchema.safeParse({ membershipId, isActive });
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation_error",
      message: parsed.error.issues[0]?.message ?? "Invalid membership update.",
    };
  }

  const adminClient = createAdminClient();

  try {
    const { data: target, error: targetErr } = await adminClient
      .from("admin_memberships")
      .select("id, user_id, is_active")
      .eq("id", parsed.data.membershipId)
      .maybeSingle();

    if (targetErr || !target) {
      return {
        ok: false,
        code: "validation_error",
        message: "Administrator membership could not be found.",
      };
    }

    // Load target's roles to enforce Super Admin safeguards.
    const { data: targetRoleLinks } = await adminClient
      .from("admin_membership_roles")
      .select("role_id, admin_roles!inner(role_key, is_active)")
      .eq("membership_id", target.id);

    const targetHasSuperAdmin = (targetRoleLinks ?? []).some((link) => {
      const role = link.admin_roles as unknown as {
        role_key: string;
        is_active: boolean;
      };
      return role?.role_key === "super_admin" && role.is_active;
    });

    if (targetHasSuperAdmin && !isSuperAdmin) {
      return {
        ok: false,
        code: "forbidden",
        message: "Only a Super Admin can modify another Super Admin account.",
      };
    }

    if (targetHasSuperAdmin && !parsed.data.isActive && target.is_active) {
      const { data: activeSuperLinks } = await adminClient
        .from("admin_membership_roles")
        .select(
          "membership_id, admin_roles!inner(role_key, is_active), admin_memberships!inner(id, is_active)"
        )
        .eq("admin_roles.role_key", "super_admin")
        .eq("admin_roles.is_active", true)
        .eq("admin_memberships.is_active", true);

      const distinctActiveSupers = new Set(
        (activeSuperLinks ?? []).map((row) => String(row.membership_id))
      );
      if (distinctActiveSupers.size <= 1) {
        return {
          ok: false,
          code: "protected",
          message:
            "Cannot deactivate the last active Super Admin. Assign another active Super Admin first.",
        };
      }
    }

    const { error: updateErr } = await adminClient
      .from("admin_memberships")
      .update({
        is_active: parsed.data.isActive,
        updated_at: new Date().toISOString(),
      })
      .eq("id", target.id);

    if (updateErr) {
      return {
        ok: false,
        code: isLastSuperAdminTriggerError(updateErr) ? "protected" : "server_error",
        message: isLastSuperAdminTriggerError(updateErr)
          ? "Database safeguards blocked deactivating the last active Super Admin."
          : "Unable to update administrator status.",
      };
    }

    await adminClient.from("admin_audit_logs").insert({
      actor_membership_id: admin.membershipId,
      action: parsed.data.isActive
        ? "admin_membership_activated"
        : "admin_membership_deactivated",
      entity_type: "admin_membership",
      entity_id: target.id,
      details: {
        previous_is_active: Boolean(target.is_active),
        new_is_active: parsed.data.isActive,
        self_action: target.id === admin.membershipId,
      },
    });

    revalidatePath("/admin/administrators");
    revalidatePath("/admin/roles");
    revalidatePath("/admin/audit");
    revalidatePath("/admin");

    return {
      ok: true,
      code: "ok",
      message: parsed.data.isActive
        ? "Administrator membership activated."
        : "Administrator membership deactivated.",
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while updating membership status.",
    };
  }
}

export async function updateAdminRolesAction(
  membershipId: string,
  roleIds: string[]
): Promise<AdministratorsActionResult> {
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
      message: "Sign in as an active administrator to edit role assignments.",
    };
  }

  const isSuperAdmin = admin.roles.includes("super_admin");
  if (!isSuperAdmin && !hasAdminPermission(admin.permissions, "admins.manage")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the admins.manage permission.",
    };
  }

  const parsed = updateAdminRolesSchema.safeParse({ membershipId, roleIds });
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation_error",
      message: parsed.error.issues[0]?.message ?? "Invalid role assignment.",
    };
  }

  const uniqueRoleIds = [...new Set(parsed.data.roleIds)];
  const adminClient = createAdminClient();

  try {
    const [targetRes, allRolesRes, existingLinksRes] = await Promise.all([
      adminClient
        .from("admin_memberships")
        .select("id, is_active")
        .eq("id", parsed.data.membershipId)
        .maybeSingle(),
      adminClient
        .from("admin_roles")
        .select("id, role_key, is_active"),
      adminClient
        .from("admin_membership_roles")
        .select("role_id")
        .eq("membership_id", parsed.data.membershipId),
    ]);

    if (targetRes.error || !targetRes.data) {
      return {
        ok: false,
        code: "validation_error",
        message: "Administrator membership could not be found.",
      };
    }

    const roleMap = new Map(
      (allRolesRes.data ?? []).map((r) => [
        String(r.id),
        { roleKey: String(r.role_key), isActive: Boolean(r.is_active) },
      ])
    );

    // Ensure every submitted roleId actually exists in admin_roles.
    for (const rid of uniqueRoleIds) {
      if (!roleMap.has(rid)) {
        return {
          ok: false,
          code: "validation_error",
          message: "One or more selected roles no longer exist.",
        };
      }
    }

    const previousRoleIds = (existingLinksRes.data ?? []).map((l) =>
      String(l.role_id)
    );
    const superAdminRoleEntry = [...roleMap.entries()].find(
      ([, meta]) => meta.roleKey === "super_admin"
    );
    const superAdminRoleId = superAdminRoleEntry?.[0];

    const previouslyHadSuper = Boolean(
      superAdminRoleId && previousRoleIds.includes(superAdminRoleId)
    );
    const nextHasSuper = Boolean(
      superAdminRoleId && uniqueRoleIds.includes(superAdminRoleId)
    );

    if ((previouslyHadSuper || nextHasSuper) && !isSuperAdmin) {
      return {
        ok: false,
        code: "forbidden",
        message: "Only a Super Admin can modify Super Admin role assignments.",
      };
    }

    // Prevent removing the last active Super Admin assignment.
    if (previouslyHadSuper && !nextHasSuper && targetRes.data.is_active) {
      const { data: activeSuperLinks } = await adminClient
        .from("admin_membership_roles")
        .select(
          "membership_id, admin_roles!inner(role_key, is_active), admin_memberships!inner(id, is_active)"
        )
        .eq("admin_roles.role_key", "super_admin")
        .eq("admin_roles.is_active", true)
        .eq("admin_memberships.is_active", true);

      const distinctActiveSupers = new Set(
        (activeSuperLinks ?? []).map((row) => String(row.membership_id))
      );
      if (distinctActiveSupers.size <= 1) {
        return {
          ok: false,
          code: "protected",
          message:
            "Cannot remove the Super Admin role from the last active Super Admin.",
        };
      }
    }

    const toInsert = uniqueRoleIds.filter((id) => !previousRoleIds.includes(id));
    const toDelete = previousRoleIds.filter((id) => !uniqueRoleIds.includes(id));

    // Insert new roles before deleting removed roles so triggers never see 0 super admins transiently.
    if (toInsert.length > 0) {
      const { error: insertErr } = await adminClient
        .from("admin_membership_roles")
        .insert(
          toInsert.map((roleId) => ({
            membership_id: parsed.data.membershipId,
            role_id: roleId,
          }))
        );

      if (insertErr) {
        return {
          ok: false,
          code: "server_error",
          message: "Unable to assign selected roles.",
        };
      }
    }

    if (toDelete.length > 0) {
      const { error: deleteErr } = await adminClient
        .from("admin_membership_roles")
        .delete()
        .eq("membership_id", parsed.data.membershipId)
        .in("role_id", toDelete);

      if (deleteErr) {
        return {
          ok: false,
          code: isLastSuperAdminTriggerError(deleteErr) ? "protected" : "server_error",
          message: isLastSuperAdminTriggerError(deleteErr)
            ? "Database safeguards blocked removing the last active Super Admin role."
            : "Unable to remove unselected role assignments.",
        };
      }
    }

    await adminClient.from("admin_audit_logs").insert({
      actor_membership_id: admin.membershipId,
      action: "admin_roles_updated",
      entity_type: "admin_membership",
      entity_id: parsed.data.membershipId,
      details: {
        role_keys: uniqueRoleIds
          .map((id) => roleMap.get(id)?.roleKey)
          .filter(Boolean),
        added_count: toInsert.length,
        removed_count: toDelete.length,
      },
    });

    revalidatePath("/admin/administrators");
    revalidatePath("/admin/roles");
    revalidatePath("/admin/audit");

    return {
      ok: true,
      code: "ok",
      message: "Updated administrator role assignments.",
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while saving role assignments.",
    };
  }
}

export async function inviteAdminAction(payload: {
  email: string;
  roleIds: string[];
}): Promise<AdministratorsActionResult> {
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
      message: "Sign in as an active administrator to invite teammates.",
    };
  }

  const isSuperAdmin = admin.roles.includes("super_admin");
  if (!isSuperAdmin && !hasAdminPermission(admin.permissions, "admins.invite")) {
    return {
      ok: false,
      code: "forbidden",
      message: "Your role lacks the admins.invite permission.",
    };
  }

  const parsed = inviteAdminSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation_error",
      message: parsed.error.issues[0]?.message ?? "Check invitation details.",
    };
  }

  const uniqueRoleIds = [...new Set(parsed.data.roleIds)];
  const adminClient = createAdminClient();

  try {
    const { data: validRoles, error: rolesErr } = await adminClient
      .from("admin_roles")
      .select("id, role_key, is_active")
      .in("id", uniqueRoleIds);

    if (rolesErr || !validRoles || validRoles.length !== uniqueRoleIds.length) {
      return {
        ok: false,
        code: "validation_error",
        message: "One or more selected roles are invalid.",
      };
    }

    if (validRoles.some((r) => !r.is_active)) {
      return {
        ok: false,
        code: "validation_error",
        message: "Cannot assign an inactive role to a new administrator.",
      };
    }

    if (
      validRoles.some((r) => r.role_key === "super_admin") &&
      !isSuperAdmin
    ) {
      return {
        ok: false,
        code: "forbidden",
        message: "Only a Super Admin can invite another Super Admin.",
      };
    }

    const redirectTo = await resolveInviteRedirectUrl();
    const { data: inviteData, error: inviteErr } =
      await adminClient.auth.admin.inviteUserByEmail(parsed.data.email, {
        redirectTo,
      });

    if (inviteErr || !inviteData?.user) {
      return {
        ok: false,
        code: "server_error",
        message:
          inviteErr?.message?.trim() ||
          "Supabase could not send the invitation email. Confirm Auth SMTP settings and redirect URLs.",
      };
    }

    const { data: membership, error: memErr } = await adminClient
      .from("admin_memberships")
      .insert({
        user_id: inviteData.user.id,
        is_active: true,
      })
      .select("id")
      .single();

    if (memErr || !membership) {
      return {
        ok: false,
        code: "server_error",
        message:
          memErr?.code === "23505"
            ? "An administrator membership already exists for this account."
            : "Invitation was sent, but creating the admin_memberships record failed.",
      };
    }

    const { error: linkErr } = await adminClient
      .from("admin_membership_roles")
      .insert(
        uniqueRoleIds.map((roleId) => ({
          membership_id: membership.id,
          role_id: roleId,
        }))
      );

    if (linkErr) {
      await adminClient
        .from("admin_memberships")
        .delete()
        .eq("id", membership.id);

      return {
        ok: false,
        code: "server_error",
        message: "Unable to attach initial roles to the invited administrator.",
      };
    }

    await adminClient.from("admin_audit_logs").insert({
      actor_membership_id: admin.membershipId,
      action: "admin_invited",
      entity_type: "admin_membership",
      entity_id: membership.id,
      details: {
        role_keys: validRoles.map((r) => r.role_key),
      },
    });

    revalidatePath("/admin/administrators");
    revalidatePath("/admin/roles");
    revalidatePath("/admin/audit");
    revalidatePath("/admin");

    return {
      ok: true,
      code: "ok",
      message: `Invitation sent to ${parsed.data.email}.`,
    };
  } catch {
    return {
      ok: false,
      code: "server_error",
      message: "An unexpected error occurred while inviting the administrator.",
    };
  }
}
