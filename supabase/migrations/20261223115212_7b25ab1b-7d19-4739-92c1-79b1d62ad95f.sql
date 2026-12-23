DROP POLICY IF EXISTS "Anyone can create blog posts" ON public.blog_posts;

CREATE POLICY "Admins can create blog posts"
ON public.blog_posts
FOR INSERT
TO authenticated
WITH CHECK (public.has_role((SELECT auth.uid()), 'admin'::public.app_role));