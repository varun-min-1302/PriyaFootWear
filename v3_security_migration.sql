-- Priya Foot Wear V3 Security Migration (REVIEW BEFORE APPLYING IN SUPABASE SQL EDITOR)
-- DO NOT run automatically without verifying existing dashboard policies first via security_rls_audit.sql.

-- 1. Ensure strict RLS on public.products (remove any lingering temporary anon/public write policies)
DROP POLICY IF EXISTS "Enable anon insert for seeding" ON public.products;
DROP POLICY IF EXISTS "Allow anon insert" ON public.products;
DROP POLICY IF EXISTS "Allow anon update" ON public.products;
DROP POLICY IF EXISTS "Enable update for all users" ON public.products;

-- Ensure only published products are readable publicly, and all products are readable by verified admins
DROP POLICY IF EXISTS "Enable read access for all users" ON public.products;
CREATE POLICY "Enable read access for all users" ON public.products
  FOR SELECT
  USING (
    status = 'published'
    OR (
      auth.role() = 'authenticated'
      AND EXISTS (SELECT 1 FROM public.admins WHERE id = auth.uid())
    )
  );

-- 2. Enforce strict storage bucket MIME allowlist and 5 MB file size cap on product-images
UPDATE storage.buckets
SET
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
WHERE id = 'product-images';

-- 3. Bounded SECURITY DEFINER RPC for atomic public product analytics increments
-- Prevents granting direct UPDATE permissions on public.products to anon or non-admin users.
CREATE OR REPLACE FUNCTION public.increment_product_metric(
  p_product_id UUID,
  p_metric TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_metric = 'view' THEN
    UPDATE public.products
    SET view_count = view_count + 1
    WHERE id = p_product_id AND status = 'published';
  ELSIF p_metric = 'share' THEN
    UPDATE public.products
    SET share_count = share_count + 1
    WHERE id = p_product_id AND status = 'published';
  ELSIF p_metric = 'enquiry' THEN
    UPDATE public.products
    SET enquiry_count = enquiry_count + 1
    WHERE id = p_product_id AND status = 'published';
  ELSE
    RAISE EXCEPTION 'Unsupported analytics metric: %', p_metric;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_product_metric(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_product_metric(UUID, TEXT) TO anon, authenticated;
