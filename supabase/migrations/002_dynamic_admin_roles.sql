
BEGIN;

-- =========================================================
-- 1. DYNAMIC ADMIN ROLES
-- =========================================================

CREATE TABLE public.admin_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_key TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    is_system BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT admin_roles_key_format
        CHECK (role_key ~ '^[a-z][a-z0-9_]*$')
);

-- =========================================================
-- 2. DYNAMIC PERMISSIONS
-- =========================================================

CREATE TABLE public.admin_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    permission_key TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT admin_permissions_key_format
        CHECK (permission_key ~ '^[a-z][a-z0-9_.]*$')
);

-- =========================================================
-- 3. ROLE-PERMISSION RELATIONSHIPS
-- =========================================================

CREATE TABLE public.admin_role_permissions (
    role_id UUID NOT NULL
        REFERENCES public.admin_roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL
        REFERENCES public.admin_permissions(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (role_id, permission_id)
);

-- =========================================================
-- 4. MULTIPLE ROLES PER ADMINISTRATOR
-- =========================================================

CREATE TABLE public.admin_membership_roles (
    membership_id UUID NOT NULL
        REFERENCES public.admin_memberships(id) ON DELETE CASCADE,
    role_id UUID NOT NULL
        REFERENCES public.admin_roles(id) ON DELETE RESTRICT,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (membership_id, role_id)
);

-- =========================================================
-- 5. ADMIN AUDIT LOGS
-- =========================================================

CREATE TABLE public.admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_membership_id UUID
        REFERENCES public.admin_memberships(id) ON DELETE SET NULL,
    target_membership_id UUID
        REFERENCES public.admin_memberships(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    details JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================
-- 6. BUILT-IN ROLES
-- =========================================================

INSERT INTO public.admin_roles
    (role_key, name, description, is_system)
VALUES
    ('super_admin', 'Super Admin',
     'Full platform administration and control.', TRUE),

    ('content_admin', 'Content Admin',
     'Manages content, shows and homepage content.', TRUE),

    ('inbox_manager', 'Inbox Manager',
     'Manages submissions, participation and notifications.', TRUE),

    ('editor', 'Editor',
     'Creates and edits content.', TRUE),

    ('community_moderator', 'Community Moderator',
     'Moderates community submissions and discussions.', TRUE),

    ('analyst', 'Analyst',
     'Views dashboards and platform analytics.', TRUE);

-- =========================================================
-- 7. BUILT-IN PERMISSIONS
-- =========================================================

INSERT INTO public.admin_permissions
    (permission_key, name, description, category)
VALUES
    ('dashboard.view', 'View Dashboard',
     'Access the admin dashboard.', 'dashboard'),

    ('admins.view', 'View Administrators',
     'View administrator accounts.', 'administration'),

    ('admins.invite', 'Invite Administrators',
     'Invite new administrators.', 'administration'),

    ('admins.manage', 'Manage Administrators',
     'Manage administrator access and role assignments.',
     'administration'),

    ('roles.view', 'View Roles',
     'View roles and permissions.', 'roles'),

    ('roles.manage', 'Manage Roles',
     'Create and manage roles and permissions.', 'roles'),

    ('submissions.view', 'View Submissions',
     'View submissions in the inbox.', 'inbox'),

    ('submissions.manage', 'Manage Submissions',
     'Manage and update submissions.', 'inbox'),

    ('submissions.assign', 'Assign Submissions',
     'Assign submissions to administrators.', 'inbox'),

    ('submissions.respond', 'Respond to Submissions',
     'Respond to submissions.', 'inbox'),

    ('submissions.moderate', 'Moderate Community',
     'Moderate community submissions.', 'inbox'),

    ('notifications.view', 'View Notifications',
     'View notification delivery records.', 'notifications'),

    ('content.view', 'View Content',
     'View content records.', 'content'),

    ('content.create', 'Create Content',
     'Create content records.', 'content'),

    ('content.edit', 'Edit Content',
     'Edit content records.', 'content'),

    ('content.publish', 'Publish Content',
     'Publish and schedule content.', 'content'),

    ('content.delete', 'Delete Content',
     'Delete content records.', 'content'),

    ('shows.manage', 'Manage Shows',
     'Manage shows and content categories.', 'content'),

    ('homepage.manage', 'Manage Homepage',
     'Manage homepage content and featured items.', 'content'),

    ('analytics.view', 'View Analytics',
     'View platform analytics.', 'analytics'),

    ('audit.view', 'View Audit Logs',
     'View administrative activity logs.', 'administration'),

    ('settings.manage', 'Manage Settings',
     'Manage platform settings.', 'settings');

-- =========================================================
-- 8. DEFAULT ROLE PERMISSIONS
-- =========================================================
--
-- Community Moderators intentionally do not receive
-- submissions.view. Their access is limited to community
-- submissions by the policies below.
-- =========================================================

WITH role_permission_map(role_key, permission_key) AS (
    VALUES
        ('content_admin', 'dashboard.view'),
        ('content_admin', 'content.view'),
        ('content_admin', 'content.create'),
        ('content_admin', 'content.edit'),
        ('content_admin', 'content.publish'),
        ('content_admin', 'content.delete'),
        ('content_admin', 'shows.manage'),
        ('content_admin', 'homepage.manage'),
        ('content_admin', 'analytics.view'),

        ('inbox_manager', 'dashboard.view'),
        ('inbox_manager', 'submissions.view'),
        ('inbox_manager', 'submissions.manage'),
        ('inbox_manager', 'submissions.assign'),
        ('inbox_manager', 'submissions.respond'),
        ('inbox_manager', 'notifications.view'),

        ('editor', 'dashboard.view'),
        ('editor', 'content.view'),
        ('editor', 'content.create'),
        ('editor', 'content.edit'),

        ('community_moderator', 'dashboard.view'),
        ('community_moderator', 'submissions.moderate'),
        ('community_moderator', 'submissions.respond'),

        ('analyst', 'dashboard.view'),
        ('analyst', 'analytics.view'),
        ('analyst', 'submissions.view'),
        ('analyst', 'notifications.view')
)
INSERT INTO public.admin_role_permissions
    (role_id, permission_id)
SELECT
    role.id,
    permission.id
FROM role_permission_map AS mapping
JOIN public.admin_roles AS role
    ON role.role_key = mapping.role_key
JOIN public.admin_permissions AS permission
    ON permission.permission_key = mapping.permission_key;

-- Super Admin bypasses individual permission assignments.

-- =========================================================
-- 9. MIGRATE EXISTING ADMINISTRATORS
-- =========================================================

INSERT INTO public.admin_membership_roles
    (membership_id, role_id)
SELECT
    membership.id,
    role.id
FROM public.admin_memberships AS membership
JOIN public.admin_roles AS role
    ON role.role_key = membership.role::TEXT;

-- =========================================================
-- 10. REMOVE LEGACY POLICIES
-- =========================================================

DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN
        SELECT schemaname, tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
          AND tablename IN (
              'admin_memberships',
              'submissions',
              'submission_events',
              'notification_deliveries'
          )
    LOOP
        EXECUTE FORMAT(
            'DROP POLICY IF EXISTS %I ON %I.%I',
            policy_record.policyname,
            policy_record.schemaname,
            policy_record.tablename
        );
    END LOOP;
END;
$$;

-- =========================================================
-- 11. REMOVE LEGACY ROLE SYSTEM
-- =========================================================

DROP FUNCTION IF EXISTS private.has_role(public.admin_role);

ALTER TABLE public.admin_memberships
    DROP COLUMN role;

DROP TYPE public.admin_role;

-- =========================================================
-- 12. PERMISSION CHECK FUNCTION
-- =========================================================

CREATE OR REPLACE FUNCTION private.has_permission(
    requested_permission TEXT
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_memberships AS membership
        JOIN public.admin_membership_roles AS membership_role
            ON membership_role.membership_id = membership.id
        JOIN public.admin_roles AS role
            ON role.id = membership_role.role_id
        WHERE membership.user_id = (SELECT auth.uid())
          AND membership.is_active = TRUE
          AND role.is_active = TRUE
          AND (
              role.role_key = 'super_admin'
              OR EXISTS (
                  SELECT 1
                  FROM public.admin_role_permissions AS role_permission
                  JOIN public.admin_permissions AS permission
                      ON permission.id = role_permission.permission_id
                  WHERE role_permission.role_id = role.id
                    AND permission.permission_key = requested_permission
              )
          )
    );
$$;

-- =========================================================
-- 13. ACTIVE ADMIN CHECK
-- =========================================================

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.admin_memberships AS membership
        JOIN public.admin_membership_roles AS membership_role
            ON membership_role.membership_id = membership.id
        JOIN public.admin_roles AS role
            ON role.id = membership_role.role_id
        WHERE membership.user_id = (SELECT auth.uid())
          AND membership.is_active = TRUE
          AND role.is_active = TRUE
    );
$$;

-- =========================================================
-- 14. PROTECT BUILT-IN ROLE IDENTITIES
-- =========================================================

CREATE OR REPLACE FUNCTION private.protect_system_admin_roles()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        IF OLD.is_system OR OLD.role_key = 'super_admin' THEN
            RAISE EXCEPTION
                'This system role cannot be deleted.';
        END IF;

        RETURN OLD;
    END IF;

    IF OLD.is_system AND (
        NEW.is_system IS DISTINCT FROM OLD.is_system
        OR NEW.role_key IS DISTINCT FROM OLD.role_key
    ) THEN
        RAISE EXCEPTION
            'The identity of a built-in system role cannot be changed.';
    END IF;

    IF NEW.is_system = TRUE AND OLD.is_system = FALSE THEN
        RAISE EXCEPTION
            'Custom roles cannot be converted into system roles.';
    END IF;

    IF OLD.role_key = 'super_admin'
       AND NEW.is_active = FALSE THEN
        RAISE EXCEPTION
            'The Super Admin role cannot be deactivated.';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER protect_system_admin_roles
BEFORE UPDATE OR DELETE ON public.admin_roles
FOR EACH ROW
EXECUTE FUNCTION private.protect_system_admin_roles();

-- =========================================================
-- 15. SERIALIZE SUPER ADMIN SUCCESSION CHANGES
-- =========================================================

CREATE OR REPLACE FUNCTION private.lock_super_admin_role()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    locked_role_id UUID;
BEGIN
    SELECT id
    INTO locked_role_id
    FROM public.admin_roles
    WHERE role_key = 'super_admin'
    FOR UPDATE;

    IF locked_role_id IS NULL THEN
        RAISE EXCEPTION 'Super Admin role is missing.';
    END IF;

    RETURN locked_role_id;
END;
$$;

-- Lock the Super Admin role before a new assignment is inserted.
-- This serializes promotions against concurrent removals.

CREATE OR REPLACE FUNCTION private.lock_super_admin_assignment_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM public.admin_roles
        WHERE id = NEW.role_id
          AND role_key = 'super_admin'
    ) THEN
        PERFORM private.lock_super_admin_role();
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER lock_super_admin_assignment_insert
BEFORE INSERT ON public.admin_membership_roles
FOR EACH ROW
EXECUTE FUNCTION private.lock_super_admin_assignment_insert();

-- =========================================================
-- 16. PREVENT REMOVAL OF LAST SUPER ADMIN ROLE ASSIGNMENT
-- =========================================================

CREATE OR REPLACE FUNCTION private.prevent_last_super_admin_role_removal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    super_admin_role_id UUID;
    other_super_admins INTEGER;
BEGIN
    IF TG_OP = 'UPDATE'
       AND OLD.membership_id = NEW.membership_id
       AND OLD.role_id = NEW.role_id THEN
        RETURN NEW;
    END IF;

    super_admin_role_id := private.lock_super_admin_role();

    IF OLD.role_id IS DISTINCT FROM super_admin_role_id THEN
        IF TG_OP = 'DELETE' THEN
            RETURN OLD;
        END IF;

        RETURN NEW;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.admin_memberships
        WHERE id = OLD.membership_id
          AND is_active = TRUE
    ) THEN
        IF TG_OP = 'DELETE' THEN
            RETURN OLD;
        END IF;

        RETURN NEW;
    END IF;

    SELECT COUNT(DISTINCT membership.id)
    INTO other_super_admins
    FROM public.admin_memberships AS membership
    JOIN public.admin_membership_roles AS membership_role
        ON membership_role.membership_id = membership.id
    JOIN public.admin_roles AS role
        ON role.id = membership_role.role_id
    WHERE membership.is_active = TRUE
      AND role.is_active = TRUE
      AND role.role_key = 'super_admin'
      AND membership.id <> OLD.membership_id;

    IF other_super_admins = 0 THEN
        RAISE EXCEPTION
            'Cannot remove the last active Super Admin.';
    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER prevent_last_super_admin_role_delete
BEFORE DELETE ON public.admin_membership_roles
FOR EACH ROW
EXECUTE FUNCTION private.prevent_last_super_admin_role_removal();

CREATE TRIGGER prevent_last_super_admin_role_update
BEFORE UPDATE OF membership_id, role_id
ON public.admin_membership_roles
FOR EACH ROW
EXECUTE FUNCTION private.prevent_last_super_admin_role_removal();

-- =========================================================
-- 17. PREVENT DEACTIVATION OR DELETION OF LAST SUPER ADMIN
-- =========================================================

CREATE OR REPLACE FUNCTION private.prevent_last_super_admin_membership_removal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    super_admin_role_id UUID;
    other_super_admins INTEGER;
BEGIN
    IF TG_OP = 'UPDATE' AND NEW.is_active = TRUE THEN
        RETURN NEW;
    END IF;

    super_admin_role_id := private.lock_super_admin_role();

    IF OLD.is_active = FALSE OR NOT EXISTS (
        SELECT 1
        FROM public.admin_membership_roles
        WHERE membership_id = OLD.id
          AND role_id = super_admin_role_id
    ) THEN
        IF TG_OP = 'DELETE' THEN
            RETURN OLD;
        END IF;

        RETURN NEW;
    END IF;

    SELECT COUNT(DISTINCT membership.id)
    INTO other_super_admins
    FROM public.admin_memberships AS membership
    JOIN public.admin_membership_roles AS membership_role
        ON membership_role.membership_id = membership.id
    JOIN public.admin_roles AS role
        ON role.id = membership_role.role_id
    WHERE membership.is_active = TRUE
      AND role.is_active = TRUE
      AND role.role_key = 'super_admin'
      AND membership.id <> OLD.id;

    IF other_super_admins = 0 THEN
        RAISE EXCEPTION
            'Cannot deactivate or delete the last active Super Admin.';
    END IF;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER prevent_last_super_admin_membership_deactivation
BEFORE UPDATE OF is_active ON public.admin_memberships
FOR EACH ROW
EXECUTE FUNCTION private.prevent_last_super_admin_membership_removal();

CREATE TRIGGER prevent_last_super_admin_membership_delete
BEFORE DELETE ON public.admin_memberships
FOR EACH ROW
EXECUTE FUNCTION private.prevent_last_super_admin_membership_removal();

-- =========================================================
-- 18. UPDATED_AT TRIGGER
-- =========================================================

CREATE TRIGGER admin_roles_updated_at
BEFORE UPDATE ON public.admin_roles
FOR EACH ROW
EXECUTE FUNCTION private.set_updated_at();

-- =========================================================
-- 19. INDEXES
-- =========================================================

CREATE INDEX admin_membership_roles_role_id_idx
    ON public.admin_membership_roles(role_id);

CREATE INDEX admin_role_permissions_permission_id_idx
    ON public.admin_role_permissions(permission_id);

CREATE INDEX admin_audit_logs_actor_idx
    ON public.admin_audit_logs(actor_membership_id);

CREATE INDEX admin_audit_logs_target_idx
    ON public.admin_audit_logs(target_membership_id);

CREATE INDEX admin_audit_logs_created_at_idx
    ON public.admin_audit_logs(created_at DESC);

-- =========================================================
-- 20. ENABLE ROW LEVEL SECURITY
-- =========================================================

ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_membership_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- =========================================================
-- 21. ADMIN MEMBERSHIP POLICY
-- =========================================================

CREATE POLICY admin_memberships_select
ON public.admin_memberships
FOR SELECT
TO authenticated
USING (
    user_id = (SELECT auth.uid())
    OR private.has_permission('admins.view')
);

-- =========================================================
-- 22. ROLE AND PERMISSION POLICIES
-- =========================================================

CREATE POLICY admin_roles_select
ON public.admin_roles
FOR SELECT
TO authenticated
USING (private.is_admin());

CREATE POLICY admin_permissions_select
ON public.admin_permissions
FOR SELECT
TO authenticated
USING (
    private.has_permission('roles.view')
    OR private.has_permission('roles.manage')
);

CREATE POLICY admin_role_permissions_select
ON public.admin_role_permissions
FOR SELECT
TO authenticated
USING (
    private.has_permission('roles.view')
    OR private.has_permission('roles.manage')
);

CREATE POLICY admin_membership_roles_select
ON public.admin_membership_roles
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.admin_memberships AS membership
        WHERE membership.id = admin_membership_roles.membership_id
          AND membership.user_id = (SELECT auth.uid())
    )
    OR private.has_permission('admins.view')
);

CREATE POLICY admin_audit_logs_select
ON public.admin_audit_logs
FOR SELECT
TO authenticated
USING (private.has_permission('audit.view'));

-- =========================================================
-- 23. SUBMISSION POLICIES
-- =========================================================

CREATE POLICY submissions_select
ON public.submissions
FOR SELECT
TO authenticated
USING (
    private.has_permission('submissions.view')
    OR private.has_permission('submissions.manage')
    OR (
        type = 'community'
        AND private.has_permission('submissions.moderate')
    )
);

CREATE POLICY submission_events_select
ON public.submission_events
FOR SELECT
TO authenticated
USING (
    private.has_permission('submissions.view')
    OR private.has_permission('submissions.manage')
    OR EXISTS (
        SELECT 1
        FROM public.submissions AS submission
        WHERE submission.id = submission_events.submission_id
          AND submission.type = 'community'
          AND private.has_permission('submissions.moderate')
    )
);

-- =========================================================
-- 24. NOTIFICATION POLICY
-- =========================================================

CREATE POLICY notification_deliveries_select
ON public.notification_deliveries
FOR SELECT
TO authenticated
USING (private.has_permission('notifications.view'));

-- =========================================================
-- 25. EXPLICIT TABLE PRIVILEGES
-- =========================================================
--
-- Authenticated users receive SELECT only.
-- RLS controls which rows they can read.
-- Trusted server-side operations handle database writes.
-- =========================================================

REVOKE ALL ON TABLE
    public.admin_roles,
    public.admin_permissions,
    public.admin_role_permissions,
    public.admin_membership_roles,
    public.admin_audit_logs,
    public.admin_memberships,
    public.submissions,
    public.submission_events,
    public.notification_deliveries
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
    public.admin_roles,
    public.admin_permissions,
    public.admin_role_permissions,
    public.admin_membership_roles,
    public.admin_audit_logs,
    public.admin_memberships,
    public.submissions,
    public.submission_events,
    public.notification_deliveries
TO authenticated;

GRANT ALL ON TABLE
    public.admin_roles,
    public.admin_permissions,
    public.admin_role_permissions,
    public.admin_membership_roles,
    public.admin_audit_logs,
    public.admin_memberships,
    public.submissions,
    public.submission_events,
    public.notification_deliveries
TO service_role;

-- =========================================================
-- 26. PRIVATE FUNCTION ACCESS AND HARDENING
-- =========================================================

REVOKE ALL ON SCHEMA private
FROM PUBLIC, anon;

REVOKE ALL ON FUNCTION private.has_permission(TEXT)
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION private.is_admin()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION private.lock_super_admin_role()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION private.lock_super_admin_assignment_insert()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION private.prevent_last_super_admin_role_removal()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION private.prevent_last_super_admin_membership_removal()
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION private.protect_system_admin_roles()
FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA private
TO authenticated;

GRANT EXECUTE ON FUNCTION private.has_permission(TEXT)
TO authenticated;

GRANT EXECUTE ON FUNCTION private.is_admin()
TO authenticated;

COMMIT;
