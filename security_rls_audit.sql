-- Read-Only Security Inspection Queries for Supabase SQL Editor
-- Run these queries manually in Supabase Dashboard -> SQL Editor to verify live RLS & grants.
-- These statements do NOT modify data or policies.

-- 1. Check whether RLS is enabled on all public application tables
SELECT
  schemaname,
  tablename,
  rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname IN ('public', 'storage')
  AND tablename IN ('products', 'admins', 'activity_logs', 'objects', 'buckets')
ORDER BY schemaname, tablename;

-- 2. Inspect all active RLS policies on products, admins, activity_logs, and storage.objects
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual AS using_expression,
  with_check AS with_check_expression
FROM pg_policies
WHERE (schemaname = 'public' AND tablename IN ('products', 'admins', 'activity_logs'))
   OR (schemaname = 'storage' AND tablename = 'objects')
ORDER BY schemaname, tablename, cmd, policyname;

-- 3. Inspect table-level privileges granted to anon and authenticated roles
SELECT
  table_schema,
  table_name,
  grantee,
  privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN ('products', 'admins', 'activity_logs')
  AND grantee IN ('anon', 'authenticated', 'PUBLIC')
ORDER BY table_name, grantee, privilege_type;

-- 4. Inspect storage bucket configuration (public visibility, file size limit, allowed MIME types)
SELECT
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets
WHERE id = 'product-images';
