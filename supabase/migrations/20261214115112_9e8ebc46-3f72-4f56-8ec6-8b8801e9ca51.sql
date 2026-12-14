ALTER TABLE public.blog_posts
  ADD COLUMN social_embed_urls text[] NOT NULL DEFAULT '{}';