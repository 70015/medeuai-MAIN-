ALTER FUNCTION public.move_to_dlq(text,text,bigint,jsonb) SET search_path = '';
ALTER FUNCTION public.read_email_batch(text,integer,integer) SET search_path = '';
ALTER FUNCTION public.enqueue_email(text,jsonb) SET search_path = '';
ALTER FUNCTION public.delete_email(text,bigint) SET search_path = '';

DROP POLICY IF EXISTS "Anyone can read super admin" ON public.super_admin;
REVOKE SELECT ON public.super_admin FROM anon;
CREATE POLICY "Admins can read super admin" ON public.super_admin
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));