import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { isSupabaseAdminConfigured } from "@/lib/admin/overview-data";
import { formatRoleLabel, hasAdminPermission } from "@/lib/admin/navigation";

const SENSITIVE_KEY_PATTERN = /password|token|secret|api_?key|credential|authorization/i;

function sanitizeDetails(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (SENSITIVE_KEY_PATTERN.test(k)) {
      result[k] = "[redacted]";
      continue;
    }
    if (v === null || v === undefined) continue;
    result[k] = typeof v === "object" ? JSON.stringify(v) : String(v);
  }
  return result;
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") return true;
  const msg = (error.message ?? "").toLowerCase();
  return msg.includes("does not exist") || msg.includes("could not find the table");
}

export type AuditLogEntry = {
  id: string;
  actorMembershipId: string | null;
  actorLabel: string;
  targetMembershipId: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  details: Record<string, string>;
  createdAt: string;
};

export type AuditPageData = {
  state: "live" | "unconfigured" | "awaiting_schema" | "restricted" | "unavailable";
  isPreviewMode: boolean;
  entries: AuditLogEntry[];
  actionTypes: string[];
  entityTypes: string[];
  totalCount: number | null;
  message: string;
};

export async function getAuditPageData(
  admin: AdminContext | null,
  options?: { preview?: boolean }
): Promise<AuditPageData> {
  const supabaseConfigured = isSupabaseAdminConfigured();
  const isPreviewMode = Boolean(options?.preview);

  if (!supabaseConfigured || !admin) {
    return {
      state: "unconfigured",
      isPreviewMode,
      entries: [],
      actionTypes: [],
      entityTypes: [],
      totalCount: null,
      message: isPreviewMode
        ? "UI preview mode: connect Supabase and sign in with audit.view to inspect public.admin_audit_logs."
        : "Supabase environment variables are not configured.",
    };
  }

  if (!hasAdminPermission(admin.permissions, "audit.view")) {
    return {
      state: "restricted",
      isPreviewMode,
      entries: [],
      actionTypes: [],
      entityTypes: [],
      totalCount: null,
      message: "Your assigned role does not include audit.view.",
    };
  }

  const adminClient = createAdminClient();
  try {
    const actorLabels = new Map<string, string>();
    try {
      const { data: memberships } = await adminClient
        .from("admin_memberships")
        .select(
          "id, admin_membership_roles(admin_roles(role_key, is_active))"
        );

      if (Array.isArray(memberships)) {
        for (const m of memberships as Array<Record<string, unknown>>) {
          const id = String(m.id ?? "");
          if (!id) continue;
          const links = Array.isArray(m.admin_membership_roles)
            ? (m.admin_membership_roles as Array<Record<string, unknown>>)
            : [];
          const roles = links
            .map((l) => {
              const role = l.admin_roles as Record<string, unknown> | null;
              return role?.role_key ? formatRoleLabel(String(role.role_key)) : null;
            })
            .filter((r): r is string => Boolean(r));
          actorLabels.set(
            id,
            roles.length > 0
              ? `Admin (${id.slice(0, 8)}) · ${roles.join(", ")}`
              : `Admin (${id.slice(0, 8)})`
          );
        }
      }
    } catch {
      // Fall back to short ID labels.
    }

    const { data: rows, error, count } = await adminClient
      .from("admin_audit_logs")
      .select(
        "id, actor_membership_id, target_membership_id, action, entity_type, entity_id, details, created_at",
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      if (isMissingTableError(error)) {
        return {
          state: "awaiting_schema",
          isPreviewMode,
          entries: [],
          actionTypes: [],
          entityTypes: [],
          totalCount: null,
          message:
            "The public.admin_audit_logs table was not found. Run migration 002_dynamic_admin_roles.sql.",
        };
      }
      return {
        state: "unavailable",
        isPreviewMode,
        entries: [],
        actionTypes: [],
        entityTypes: [],
        totalCount: null,
        message: "Audit log records could not be loaded from Supabase.",
      };
    }

    const entries: AuditLogEntry[] = Array.isArray(rows)
      ? rows.map((raw) => {
          const r = raw as Record<string, unknown>;
          const actorId = r.actor_membership_id
            ? String(r.actor_membership_id)
            : null;
          return {
            id: String(r.id ?? ""),
            actorMembershipId: actorId,
            actorLabel: actorId
              ? actorLabels.get(actorId) ?? `Admin (${actorId.slice(0, 8)})`
              : "System",
            targetMembershipId: r.target_membership_id
              ? String(r.target_membership_id)
              : null,
            action: String(r.action ?? "unknown_action"),
            entityType: String(r.entity_type ?? "unknown"),
            entityId: r.entity_id ? String(r.entity_id) : null,
            details: sanitizeDetails(r.details),
            createdAt: String(r.created_at ?? new Date().toISOString()),
          };
        })
      : [];

    return {
      state: "live",
      isPreviewMode,
      entries,
      actionTypes: [...new Set(entries.map((e) => e.action))].sort(),
      entityTypes: [...new Set(entries.map((e) => e.entityType))].sort(),
      totalCount: typeof count === "number" ? count : entries.length,
      message: "Loaded from immutable public.admin_audit_logs.",
    };
  } catch {
    return {
      state: "unavailable",
      isPreviewMode,
      entries: [],
      actionTypes: [],
      entityTypes: [],
      totalCount: null,
      message: "An unexpected error occurred while loading audit logs.",
    };
  }
}
