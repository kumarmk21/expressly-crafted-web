DROP POLICY "Branding can delete social posts" ON public.blog_posts;
DROP POLICY "Admins can delete blog posts" ON public.blog_posts;
CREATE POLICY "Admins and branding can delete blog posts" ON public.blog_posts FOR DELETE TO authenticated
USING (
  public.has_role((select auth.uid()), 'admin'::public.app_role)
  OR (public.has_role((select auth.uid()), 'branding'::public.app_role) AND cardinality(social_embed_urls) > 0 AND body = '')
);