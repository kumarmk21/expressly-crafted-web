CREATE OR REPLACE FUNCTION public.assign_verified_branding_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$ BEGIN
  IF lower(NEW.email) IN ('branding@scorpiongroup.in', 'sahil.narkar@scorpiongroup.in')
    AND NEW.email_confirmed_at IS NOT NULL THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'branding'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END; $$;

REVOKE EXECUTE ON FUNCTION public.assign_verified_branding_role() FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.assign_verified_branding_role() TO service_role;