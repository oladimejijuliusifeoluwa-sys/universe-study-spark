CREATE TABLE public.schools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE
);
GRANT SELECT ON public.schools TO authenticated;
GRANT ALL ON public.schools TO service_role;
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read schools" ON public.schools FOR SELECT TO authenticated USING (true);
INSERT INTO public.schools (name) VALUES ('FUTA'), ('OAU'), ('UNILORIN'), ('UNILAG'), ('UI');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  school text NOT NULL CHECK (char_length(school) BETWEEN 1 AND 40),
  faculty text NOT NULL CHECK (faculty IN ('Health Sciences', 'Engineering', 'Arts')),
  level integer NOT NULL CHECK (level IN (100, 200)),
  avatar_url text,
  total_score integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX profiles_total_score_idx ON public.profiles (total_score DESC, id);
CREATE INDEX profiles_school_score_idx ON public.profiles (school, total_score DESC);
GRANT SELECT ON public.profiles TO authenticated;
GRANT INSERT (id, name, school, faculty, level, avatar_url) ON public.profiles TO authenticated;
GRANT UPDATE (name, school, faculty, level, avatar_url) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users create own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = (select auth.uid()));
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));

CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school text,
  faculty text NOT NULL CHECK (faculty IN ('Health Sciences', 'Engineering', 'Arts')),
  level integer NOT NULL CHECK (level IN (100, 200)),
  code text NOT NULL UNIQUE,
  title text NOT NULL
);
CREATE INDEX courses_faculty_level_idx ON public.courses (faculty, level, code);
GRANT SELECT ON public.courses TO authenticated;
GRANT ALL ON public.courses TO service_role;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read courses" ON public.courses FOR SELECT TO authenticated USING (true);
INSERT INTO public.courses (faculty, level, code, title) VALUES
  ('Health Sciences', 100, 'ANA 101', 'Anatomy'),
  ('Health Sciences', 100, 'PHS 101', 'Physiology'),
  ('Health Sciences', 100, 'BCH 101', 'Biochemistry'),
  ('Health Sciences', 100, 'NUR 101', 'Nursing Fundamentals'),
  ('Health Sciences', 200, 'MIC 201', 'Microbiology'),
  ('Engineering', 100, 'MTH 101', 'General Maths'),
  ('Engineering', 100, 'PHY 101', 'General Physics'),
  ('Engineering', 100, 'CHM 101', 'General Chemistry'),
  ('Engineering', 100, 'GEG 101', 'Technical Drawing'),
  ('Engineering', 100, 'CSC 101', 'Intro to Computing'),
  ('Arts', 100, 'GST 101', 'Use of English'),
  ('Arts', 100, 'GST 102', 'Logic & Philosophy'),
  ('Arts', 100, 'HIS 101', 'Nigerian History'),
  ('Arts', 100, 'LIT 101', 'Intro to Literature');

-- Fills in the author's school from their profile, so nobody can post under another school.
CREATE FUNCTION public.set_school_from_profile() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  SELECT p.school INTO NEW.school FROM public.profiles p WHERE p.id = (select auth.uid());
  IF NEW.school IS NULL THEN
    RAISE EXCEPTION 'Finish your profile first' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TABLE public.materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  pdf_path text NOT NULL,
  uploaded_by uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  school text NOT NULL,
  extracted_text text NOT NULL DEFAULT '',
  word_count integer NOT NULL DEFAULT 0,
  explanation jsonb,
  attempts_count integer NOT NULL DEFAULT 0,
  score_sum integer NOT NULL DEFAULT 0,
  total_sum integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX materials_course_idx ON public.materials (course_id, created_at DESC);
CREATE INDEX materials_uploader_idx ON public.materials (uploaded_by, created_at DESC);
CREATE INDEX materials_trending_idx ON public.materials (attempts_count DESC, created_at DESC);
GRANT SELECT, DELETE ON public.materials TO authenticated;
GRANT INSERT (course_id, title, pdf_path, extracted_text, word_count) ON public.materials TO authenticated;
GRANT ALL ON public.materials TO service_role;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read materials" ON public.materials FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users add own materials" ON public.materials FOR INSERT TO authenticated WITH CHECK (uploaded_by = (select auth.uid()));
CREATE POLICY "Users delete own materials" ON public.materials FOR DELETE TO authenticated USING (uploaded_by = (select auth.uid()));
CREATE TRIGGER materials_set_school BEFORE INSERT ON public.materials FOR EACH ROW EXECUTE FUNCTION public.set_school_from_profile();

CREATE TABLE public.cbt_tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  material_id uuid NOT NULL REFERENCES public.materials(id) ON DELETE CASCADE,
  questions jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  submitted_at timestamptz
);
CREATE INDEX cbt_tests_user_material_idx ON public.cbt_tests (user_id, material_id, created_at DESC);
CREATE INDEX cbt_tests_material_idx ON public.cbt_tests (material_id);
GRANT ALL ON public.cbt_tests TO service_role;
ALTER TABLE public.cbt_tests ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.cbt_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  material_id uuid NOT NULL REFERENCES public.materials(id) ON DELETE CASCADE,
  score integer NOT NULL,
  total integer NOT NULL,
  answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cbt_attempts_user_idx ON public.cbt_attempts (user_id, created_at DESC);
CREATE INDEX cbt_attempts_material_idx ON public.cbt_attempts (material_id);
GRANT SELECT ON public.cbt_attempts TO authenticated;
GRANT ALL ON public.cbt_attempts TO service_role;
ALTER TABLE public.cbt_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own attempts" ON public.cbt_attempts FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

-- Marks a test as submitted once, saves the result and adds the score to the leaderboard. Server only.
CREATE FUNCTION public.record_cbt_attempt(p_test_id uuid, p_user_id uuid, p_score integer, p_total integer, p_answers jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_material uuid;
BEGIN
  UPDATE public.cbt_tests SET submitted_at = now()
    WHERE id = p_test_id AND user_id = p_user_id AND submitted_at IS NULL
    RETURNING material_id INTO v_material;
  IF v_material IS NULL THEN
    RETURN false;
  END IF;
  INSERT INTO public.cbt_attempts (user_id, material_id, score, total, answers)
    VALUES (p_user_id, v_material, p_score, p_total, p_answers);
  UPDATE public.profiles SET total_score = total_score + p_score WHERE id = p_user_id;
  UPDATE public.materials
    SET attempts_count = attempts_count + 1, score_sum = score_sum + p_score, total_sum = total_sum + p_total
    WHERE id = v_material;
  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.record_cbt_attempt(uuid, uuid, integer, integer, jsonb) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_cbt_attempt(uuid, uuid, integer, integer, jsonb) TO service_role;

CREATE TABLE public.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  school text NOT NULL,
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  likes integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX posts_created_idx ON public.posts (created_at DESC, id);
CREATE INDEX posts_school_idx ON public.posts (school, created_at DESC);
CREATE INDEX posts_course_idx ON public.posts (course_id, created_at DESC);
CREATE INDEX posts_user_idx ON public.posts (user_id);
GRANT SELECT, DELETE ON public.posts TO authenticated;
GRANT INSERT (course_id, content) ON public.posts TO authenticated;
GRANT ALL ON public.posts TO service_role;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read posts" ON public.posts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users add own posts" ON public.posts FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users delete own posts" ON public.posts FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
CREATE TRIGGER posts_set_school BEFORE INSERT ON public.posts FOR EACH ROW EXECUTE FUNCTION public.set_school_from_profile();

CREATE TABLE public.post_likes (
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);
CREATE INDEX post_likes_user_idx ON public.post_likes (user_id, post_id);
GRANT SELECT ON public.post_likes TO authenticated;
GRANT ALL ON public.post_likes TO service_role;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own likes" ON public.post_likes FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

-- Likes or unlikes a post for the signed-in user and keeps the post's like count in step.
CREATE FUNCTION public.toggle_post_like(p_post_id uuid)
RETURNS TABLE (liked boolean, likes integer) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user uuid := auth.uid();
  v_liked boolean;
  v_likes integer;
BEGIN
  IF v_user IS NULL OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_user) THEN
    RAISE EXCEPTION 'Not signed in' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.post_likes pl WHERE pl.post_id = p_post_id AND pl.user_id = v_user;
  IF FOUND THEN
    v_liked := false;
    UPDATE public.posts p SET likes = GREATEST(p.likes - 1, 0) WHERE p.id = p_post_id RETURNING p.likes INTO v_likes;
  ELSE
    INSERT INTO public.post_likes (post_id, user_id) VALUES (p_post_id, v_user);
    v_liked := true;
    UPDATE public.posts p SET likes = p.likes + 1 WHERE p.id = p_post_id RETURNING p.likes INTO v_likes;
  END IF;
  RETURN QUERY SELECT v_liked, v_likes;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.toggle_post_like(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.toggle_post_like(uuid) TO authenticated, service_role;

CREATE TABLE public.comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 400),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX comments_post_idx ON public.comments (post_id, created_at);
CREATE INDEX comments_user_idx ON public.comments (user_id);
GRANT SELECT, DELETE ON public.comments TO authenticated;
GRANT INSERT (post_id, content) ON public.comments TO authenticated;
GRANT ALL ON public.comments TO service_role;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read comments" ON public.comments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users add own comments" ON public.comments FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users delete own comments" ON public.comments FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

-- Number of PDFs and CBT score totals per course, for the course cards.
CREATE VIEW public.course_stats WITH (security_invoker = on) AS
  SELECT c.id AS course_id,
         count(m.id)::integer AS pdf_count,
         COALESCE(sum(m.score_sum), 0)::integer AS score_sum,
         COALESCE(sum(m.total_sum), 0)::integer AS total_sum
  FROM public.courses c
  LEFT JOIN public.materials m ON m.course_id = c.id
  GROUP BY c.id;
GRANT SELECT ON public.course_stats TO authenticated;
GRANT ALL ON public.course_stats TO service_role;

CREATE POLICY "Signed-in users read material PDFs" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'materials');
CREATE POLICY "Users upload PDFs to own folder" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'materials' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Users delete own PDFs" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'materials' AND (storage.foldername(name))[1] = (select auth.uid())::text);