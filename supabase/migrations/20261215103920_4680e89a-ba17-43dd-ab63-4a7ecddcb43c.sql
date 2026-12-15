CREATE POLICY "Branding can delete social posts" ON public.blog_posts FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'branding'::public.app_role) AND cardinality(social_embed_urls) > 0 AND body = '');

CREATE OR REPLACE FUNCTION public.assign_verified_branding_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$ BEGIN
  IF lower(NEW.email) = 'branding@scorpiongroup.in' AND NEW.email_confirmed_at IS NOT NULL THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'branding'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.assign_verified_branding_role() FROM public, anon, authenticated;

CREATE TRIGGER assign_verified_branding_role AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.assign_verified_branding_role();