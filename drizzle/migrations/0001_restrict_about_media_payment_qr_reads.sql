DROP POLICY IF EXISTS "about_media public read" ON storage.objects;
CREATE POLICY "about_media admin read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'about-media' AND (select public.has_role((select auth.uid()), 'admin')));

DROP POLICY IF EXISTS "payment_qr read signed in" ON storage.objects;
CREATE POLICY "payment_qr admin read" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'payment-qr' AND (select public.has_role((select auth.uid()), 'admin')));