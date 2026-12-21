DROP POLICY "Signed-in users read profiles" ON public.profiles;
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT TO authenticated
  USING (id = (select auth.uid()));

DROP POLICY "Signed-in users read comments" ON public.comments;
CREATE POLICY "Users read own comments" ON public.comments FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY "Signed-in users read material PDFs" ON storage.objects;
CREATE POLICY "Users read own PDFs" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'materials' AND (storage.foldername(name))[1] = (select auth.uid())::text);