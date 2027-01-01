import "server-only";

import type { AdminContext } from "@/utils/admin/authorization";
import { createAdminClient } from "@/utils/supabase/admin";
import { hasAdminPermission } from "@/lib/admin/navigation";

export type DataSourceState =
  | "live"
  | "unconfigured"
  | "restricted"
  | "awaiting_schema"
  | "unavailable";

export type OverviewMetric = {
  id: string;
  label: string;
  value: number | null;
  state: DataSourceState;
  note: string;
  sourceLabel: string;
};

export type AuditActivityItem = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
};

export type ModuleReadinessItem = {
  id: string;
  label: string;
  stateLabel: string;
  ready: boolean;
  detail: string;
};

export type AdminOverviewData = {
  supabaseConfigured: boolean;
  isPreviewMode: boolean;
  generatedDateLabel: string;
  metrics: OverviewMetric[];
  activityState: DataSourceState;
  recentActivity: AuditActivityItem[];
  modules: ModuleReadinessItem[];
};

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
      process.env.SUPABASE_SECRET_KEY
  );
}

function formatEditorialDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export async function getAdminOverviewData(
  admin: AdminContext | null,
  options?: { preview?: boolean }
): Promise<AdminOverviewData> {
  const supabaseConfigured = isSupabaseAdminConfigured();
  const isPreviewMode = Boolean(options?.preview);
  const generatedDateLabel = formatEditorialDate(new Date());

  const baseModules: ModuleReadinessItem[] = [
    {
      id: "auth",
      label: "Authentication",
      stateLabel: supabaseConfigured ? "Configured" : "Env missing",
      ready: supabaseConfigured,
      detail: supabaseConfigured
        ? "Supabase session checks active."
        : "Set Supabase variables in .env.local.",
    },
    {
      id: "rbac",
      label: "Roles & RBAC",
      stateLabel: "Schema present",
      ready: true,
      detail: "Dynamic roles, permissions, and audit log tables defined.",
    },
    {
      id: "content",
      label: "Content & Shows",
      stateLabel: "Awaiting backend",
      ready: false,
      detail: "Tables and management routes not yet implemented.",
    },
    {
      id: "inbox",
      label: "Inbox & Participation",
      stateLabel: "Awaiting UI routes",
      ready: false,
      detail: "Policies exist; dashboard views not yet implemented.",
    },
  ];

  // If no authenticated admin session or Supabase env is not configured,
  // return strictly empty, honest states with zero fabricated metrics.
  if (!supabaseConfigured || !admin) {
    return {
      supabaseConfigured,
      isPreviewMode,
      generatedDateLabel,
      metrics: [
        {
          id: "published-content",
          label: "Published Content",
          value: null,
          state: "awaiting_schema",
          note: "No content table defined in repository migrations.",
          sourceLabel: "Awaiting backend",
        },
        {
          id: "pending-applications",
          label: "Pending Applications",
          value: null,
          state: "awaiting_schema",
          note: "Application status filters await participation backend.",
          sourceLabel: "Awaiting backend",
        },
        {
          id: "submissions-total",
          label: "Recorded Submissions",
          value: null,
          state: "unconfigured",
          note: supabaseConfigured
            ? "Sign in with submissions.view to load counts."
            : "Connect Supabase to query submissions.",
          sourceLabel: supabaseConfigured ? "Sign in required" : "Not connected",
        },
        {
          id: "active-admins",
          label: "Active Administrators",
          value: null,
          state: "unconfigured",
          note: supabaseConfigured
            ? "Sign in with admins.view to load counts."
            : "Connect Supabase to query admin_memberships.",
          sourceLabel: supabaseConfigured ? "Sign in required" : "Not connected",
        },
      ],
      activityState: "unconfigured",
      recentActivity: [],
      modules: baseModules,
    };
  }

  const adminClient = createAdminClient();
  const canViewAdmins = hasAdminPermission(admin.permissions, "admins.view");
  const canViewSubmissions =
    hasAdminPermission(admin.permissions, "submissions.view") ||
    hasAdminPermission(admin.permissions, "submissions.manage");
  const canViewAudit = hasAdminPermission(admin.permissions, "audit.view");

  // Query active administrator count only when permitted.
  let activeAdminsMetric: OverviewMetric = {
    id: "active-admins",
    label: "Active Administrators",
    value: null,
    state: "restricted",
    note: "Requires admins.view permission.",
    sourceLabel: "Restricted",
  };

  if (canViewAdmins) {
    try {
      const { count, error } = await adminClient
        .from("admin_memberships")
        .select("id", { count: "exact", head: true })
        .eq("is_active", true);

      if (!error && typeof count === "number") {
        activeAdminsMetric = {
          id: "active-admins",
          label: "Active Administrators",
          value: count,
          state: "live",
          note: "Active rows in public.admin_memberships.",
          sourceLabel: "Live query",
        };
      } else {
        activeAdminsMetric = {
          id: "active-admins",
          label: "Active Administrators",
          value: null,
          state: "unavailable",
          note: "Could not read admin_memberships right now.",
          sourceLabel: "Unavailable",
        };
      }
    } catch {
      activeAdminsMetric = {
        id: "active-admins",
        label: "Active Administrators",
        value: null,
        state: "unavailable",
        note: "Database query failed.",
        sourceLabel: "Unavailable",
      };
    }
  }

  // Query total submissions safely without assuming unverified status columns.
  let submissionsMetric: OverviewMetric = {
    id: "submissions-total",
    label: "Recorded Submissions",
    value: null,
    state: "restricted",
    note: "Requires submissions.view permission.",
    sourceLabel: "Restricted",
  };

  if (canViewSubmissions) {
    try {
      const { count, error } = await adminClient
        .from("submissions")
        .select("id", { count: "exact", head: true });

      if (!error && typeof count === "number") {
        submissionsMetric = {
          id: "submissions-total",
          label: "Recorded Submissions",
          value: count,
          state: "live",
          note: "Total records in public.submissions (status breakdown pending).",
          sourceLabel: "Live query",
        };
      } else {
        submissionsMetric = {
          id: "submissions-total",
          label: "Recorded Submissions",
          value: null,
          state: "unavailable",
          note: "Could not read submissions table.",
          sourceLabel: "Unavailable",
        };
      }
    } catch {
      submissionsMetric = {
        id: "submissions-total",
        label: "Recorded Submissions",
        value: null,
        state: "unavailable",
        note: "Database query failed.",
        sourceLabel: "Unavailable",
      };
    }
  }

  // Query recent admin audit logs only when permitted.
  let activityState: DataSourceState = "restricted";
  let recentActivity: AuditActivityItem[] = [];

  if (canViewAudit) {
    try {
      const { data, error } = await adminClient
        .from("admin_audit_logs")
        .select("id, action, entity_type, entity_id, created_at")
        .order("created_at", { ascending: false })
        .limit(6);

      if (!error && Array.isArray(data)) {
        activityState = "live";
        recentActivity = data.map((row) => ({
          id: String(row.id),
          action: String(row.action),
          entityType: String(row.entity_type),
          entityId: row.entity_id ? String(row.entity_id) : null,
          createdAt: String(row.created_at),
        }));
      } else {
        activityState = "unavailable";
      }
    } catch {
      activityState = "unavailable";
    }
  }

  return {
    supabaseConfigured,
    isPreviewMode,
    generatedDateLabel,
    metrics: [
      {
        id: "published-content",
        label: "Published Content",
        value: null,
        state: "awaiting_schema",
        note: "No content table defined in repository migrations.",
        sourceLabel: "Awaiting backend",
      },
      {
        id: "pending-applications",
        label: "Pending Applications",
        value: null,
        state: "awaiting_schema",
        note: "Application status filters await participation backend.",
        sourceLabel: "Awaiting backend",
      },
      submissionsMetric,
      activeAdminsMetric,
    ],
    activityState,
    recentActivity,
    modules: baseModules,
  };
}
