import {
  IconAdmins,
  IconAlerts,
  IconAnalytics,
  IconAudit,
  IconCommunity,
  IconContent,
  IconInbox,
  IconOverview,
  IconParticipation,
  IconRoles,
  IconSettings,
  IconShows,
  type AvenueIconComponent,
} from "@/components/icons";

export type AdminNavItem = {
  id: string;
  label: string;
  shortLabel: string;
  href: string;
  icon: AvenueIconComponent;
  implemented: boolean;
  requiredPermission?: string;
  description: string;
};

export type AdminNavGroup = {
  label: string;
  items: AdminNavItem[];
};

export const adminNavigationGroups: AdminNavGroup[] = [
  {
    label: "Workspace",
    items: [
      { id: "overview", label: "Overview", shortLabel: "Overview", href: "/admin", icon: IconOverview, implemented: true, requiredPermission: "dashboard.view", description: "Operational snapshot and platform navigation." },
      { id: "content", label: "Content", shortLabel: "Content", href: "/admin/content", icon: IconContent, implemented: true, requiredPermission: "content.view", description: "Articles, video features, and homepage highlights." },
      { id: "shows", label: "Shows & Episodes", shortLabel: "Shows", href: "/admin/shows", icon: IconShows, implemented: false, requiredPermission: "shows.manage", description: "Campus series, episode schedules, and categories." },
    ],
  },
  {
    label: "Community",
    items: [
      { id: "inbox", label: "Avenue Inbox", shortLabel: "Inbox", href: "/admin/inbox", icon: IconInbox, implemented: true, requiredPermission: "submissions.view", description: "Enquiries, tips, and routed administrative messages." },
      { id: "participation", label: "Participation", shortLabel: "Participation", href: "/admin/participation", icon: IconParticipation, implemented: true, requiredPermission: "submissions.view", description: "Student crew applications and on-air talent calls." },
      { id: "community", label: "Community", shortLabel: "Community", href: "/admin/community", icon: IconCommunity, implemented: true, requiredPermission: "submissions.moderate", description: "Community submissions, comments, and moderation." },
    ],
  },
  {
    label: "Administration",
    items: [
      { id: "administrators", label: "Administrators", shortLabel: "Admins", href: "/admin/administrators", icon: IconAdmins, implemented: true, requiredPermission: "admins.view", description: "Active memberships, invitations, and role assignments." },
      { id: "roles", label: "Roles & Permissions", shortLabel: "Roles", href: "/admin/roles", icon: IconRoles, implemented: true, requiredPermission: "roles.view", description: "Dynamic role matrix and permission policies." },
      { id: "notifications", label: "Notifications", shortLabel: "Alerts", href: "/admin/notifications", icon: IconAlerts, implemented: true, requiredPermission: "notifications.view", description: "Delivery records for administrative notifications." },
    ],
  },
  {
    label: "Insights & System",
    items: [
      { id: "analytics", label: "Analytics", shortLabel: "Analytics", href: "/admin/analytics", icon: IconAnalytics, implemented: true, requiredPermission: "analytics.view", description: "Programming reach, audience trends, and volume." },
      { id: "audit-log", label: "Audit Log", shortLabel: "Audit", href: "/admin/audit", icon: IconAudit, implemented: true, requiredPermission: "audit.view", description: "Traceable record of administrative changes." },
      { id: "settings", label: "Settings", shortLabel: "Settings", href: "/admin/settings", icon: IconSettings, implemented: true, requiredPermission: "settings.manage", description: "Platform identity, channels, and system defaults." },
    ],
  },
];

export type ManagementShortcut = {
  index: string;
  id: string;
  title: string;
  description: string;
  href: string;
  icon: AvenueIconComponent;
  requiredPermission: string;
  implemented: boolean;
  destinationNote: string;
};

export const managementShortcuts: ManagementShortcut[] = [
  { index: "01", id: "content", title: "Content Management", description: "Draft, edit, schedule, and publish campus stories, video drops, and featured homepage slots.", href: "/admin/content", icon: IconContent, requiredPermission: "content.view", implemented: true, destinationNote: "Module active · /admin/content" },
  { index: "02", id: "inbox", title: "Avenue Inbox", description: "Triage inbound enquiries, assign messages across the team, and track administrative responses.", href: "/admin/inbox", icon: IconInbox, requiredPermission: "submissions.view", implemented: true, destinationNote: "Module active · /admin/inbox" },
  { index: "03", id: "participation", title: "Student Participation", description: "Review production crew sign-ups, show casting entries, and campus collaborator requests.", href: "/admin/participation", icon: IconParticipation, requiredPermission: "submissions.view", implemented: true, destinationNote: "Module active · /admin/participation" },
  { index: "04", id: "community", title: "Community", description: "Moderate public submissions, student opinions, and discussion threads across campus.", href: "/admin/community", icon: IconCommunity, requiredPermission: "submissions.moderate", implemented: true, destinationNote: "Module active · /admin/community" },
  { index: "05", id: "administrators", title: "Administrators", description: "Audit active administrator memberships, manage invitations, and assign dynamic platform roles.", href: "/admin/administrators", icon: IconAdmins, requiredPermission: "admins.view", implemented: true, destinationNote: "Module active · /admin/administrators" },
  { index: "06", id: "analytics", title: "Analytics", description: "Monitor audience engagement, programming output, and submission turnaround over time.", href: "/admin/analytics", icon: IconAnalytics, requiredPermission: "analytics.view", implemented: true, destinationNote: "Module active · /admin/analytics" },
];

export function hasAdminPermission(
  permissions: readonly string[] | undefined,
  required?: string
): boolean {
  if (!permissions || permissions.length === 0) return false;
  if (!required) return true;
  return permissions.includes("*") || permissions.includes(required);
}

export function formatRoleLabel(roleKey: string): string {
  return roleKey
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
