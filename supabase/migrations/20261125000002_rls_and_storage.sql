-- ============================================================================
-- Row Level Security (RLS) Policies & Storage Buckets (Idempotent)
-- Run AFTER 20261125000001_initial_schema.sql succeeds
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Public read policies
DROP POLICY IF EXISTS "Public can read profiles" ON public.profiles;
CREATE POLICY "Public can read profiles" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can read active social links" ON public.social_links;
CREATE POLICY "Public can read active social links" ON public.social_links FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public can read published projects" ON public.projects;
CREATE POLICY "Public can read published projects" ON public.projects FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Public can read project images of published projects" ON public.project_images;
CREATE POLICY "Public can read project images of published projects" ON public.project_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.is_published = true)
);

DROP POLICY IF EXISTS "Public can read skills" ON public.skills;
CREATE POLICY "Public can read skills" ON public.skills FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can read project_skills" ON public.project_skills;
CREATE POLICY "Public can read project_skills" ON public.project_skills FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can read experiences" ON public.experiences;
CREATE POLICY "Public can read experiences" ON public.experiences FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can read education" ON public.education;
CREATE POLICY "Public can read education" ON public.education FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can read active services" ON public.services;
CREATE POLICY "Public can read active services" ON public.services FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public can read visible testimonials" ON public.testimonials;
CREATE POLICY "Public can read visible testimonials" ON public.testimonials FOR SELECT USING (is_visible = true);

DROP POLICY IF EXISTS "Public can read blog categories" ON public.blog_categories;
CREATE POLICY "Public can read blog categories" ON public.blog_categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can read published blog posts" ON public.blog_posts;
CREATE POLICY "Public can read published blog posts" ON public.blog_posts FOR SELECT USING (status = 'published');

DROP POLICY IF EXISTS "Public can read site settings" ON public.site_settings;
CREATE POLICY "Public can read site settings" ON public.site_settings FOR SELECT USING (true);

-- Public insert policies
DROP POLICY IF EXISTS "Public can submit contact messages" ON public.contact_messages;
CREATE POLICY "Public can submit contact messages" ON public.contact_messages FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public can log portfolio views" ON public.portfolio_views;
CREATE POLICY "Public can log portfolio views" ON public.portfolio_views FOR INSERT WITH CHECK (true);

-- Admin full access policies
DROP POLICY IF EXISTS "Admins manage profiles" ON public.profiles;
CREATE POLICY "Admins manage profiles" ON public.profiles FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage social_links" ON public.social_links;
CREATE POLICY "Admins manage social_links" ON public.social_links FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage projects" ON public.projects;
CREATE POLICY "Admins manage projects" ON public.projects FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage project_images" ON public.project_images;
CREATE POLICY "Admins manage project_images" ON public.project_images FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage skills" ON public.skills;
CREATE POLICY "Admins manage skills" ON public.skills FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage project_skills" ON public.project_skills;
CREATE POLICY "Admins manage project_skills" ON public.project_skills FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage experiences" ON public.experiences;
CREATE POLICY "Admins manage experiences" ON public.experiences FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage education" ON public.education;
CREATE POLICY "Admins manage education" ON public.education FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage services" ON public.services;
CREATE POLICY "Admins manage services" ON public.services FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage testimonials" ON public.testimonials;
CREATE POLICY "Admins manage testimonials" ON public.testimonials FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage blog_categories" ON public.blog_categories;
CREATE POLICY "Admins manage blog_categories" ON public.blog_categories FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage blog_posts" ON public.blog_posts;
CREATE POLICY "Admins manage blog_posts" ON public.blog_posts FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage contact_messages" ON public.contact_messages;
CREATE POLICY "Admins manage contact_messages" ON public.contact_messages FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage site_settings" ON public.site_settings;
CREATE POLICY "Admins manage site_settings" ON public.site_settings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage media_files" ON public.media_files;
CREATE POLICY "Admins manage media_files" ON public.media_files FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins read portfolio_views" ON public.portfolio_views;
CREATE POLICY "Admins read portfolio_views" ON public.portfolio_views FOR SELECT USING (public.is_admin());

DROP POLICY IF EXISTS "Admins manage activity_logs" ON public.activity_logs;
CREATE POLICY "Admins manage activity_logs" ON public.activity_logs FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Storage Buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('portfolio-media', 'portfolio-media', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']),
  ('documents', 'documents', true, 15728640, ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
ON CONFLICT (id) DO NOTHING;

-- Storage RLS
DROP POLICY IF EXISTS "Public read portfolio-media" ON storage.objects;
CREATE POLICY "Public read portfolio-media" ON storage.objects FOR SELECT USING (bucket_id = 'portfolio-media');

DROP POLICY IF EXISTS "Public read documents" ON storage.objects;
CREATE POLICY "Public read documents" ON storage.objects FOR SELECT USING (bucket_id = 'documents');

DROP POLICY IF EXISTS "Admins write portfolio-media" ON storage.objects;
CREATE POLICY "Admins write portfolio-media" ON storage.objects FOR ALL USING (bucket_id = 'portfolio-media' AND public.is_admin()) WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admins write documents" ON storage.objects;
CREATE POLICY "Admins write documents" ON storage.objects FOR ALL USING (bucket_id = 'documents' AND public.is_admin()) WITH CHECK (bucket_id = 'documents' AND public.is_admin());

-- Default seed row for site_settings
INSERT INTO public.site_settings (site_title, site_description)
SELECT 'Haregewoin Worku — Full-Stack Developer', 'Software Engineer & Security-focused developer building scalable, maintainable systems.'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);
