-- The visitor key is what proves a like belongs to a visitor, so browsers may no longer read it.
REVOKE SELECT ON public.blog_post_likes FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, post_id, created_at) ON public.blog_post_likes TO anon, authenticated;

-- Same name and arguments as before so the published site keeps working:
-- the first argument may be the like's id (older pages) or the post's id (current pages).
CREATE OR REPLACE FUNCTION public.unlike_blog_post(p_like_id uuid, p_visitor_key text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE n int;
BEGIN
  DELETE FROM public.blog_post_likes
  WHERE (id = p_like_id OR post_id = p_like_id) AND visitor_key = p_visitor_key;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n > 0;
END $function$;