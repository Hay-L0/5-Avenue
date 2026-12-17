-- THE 5TH AVENUE: FINAL SECURITY INSPECTION

-- 1. Check the actual security policies
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN (
  'admin_memberships',
  'submissions',
  'submission_events',
  'notification_deliveries'
)
ORDER BY tablename;

-- 2. Check anonymous user permissions
SELECT
  table_name,
  privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
AND table_name IN (
  'admin_memberships',
  'submissions',
  'submission_events',
  'notification_deliveries'
)
AND grantee = 'anon'
ORDER BY table_name, privilege_type;