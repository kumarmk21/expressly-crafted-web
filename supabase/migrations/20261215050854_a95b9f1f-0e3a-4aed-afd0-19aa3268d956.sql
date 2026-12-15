CREATE TABLE public.employee_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT ALL ON public.employee_sessions TO service_role;
REVOKE ALL ON public.employee_sessions FROM PUBLIC, anon, authenticated;

ALTER TABLE public.employee_sessions ENABLE ROW LEVEL SECURITY;

CREATE INDEX employee_sessions_user_id_idx ON public.employee_sessions (user_id);
CREATE INDEX employee_sessions_expires_at_idx ON public.employee_sessions (expires_at);

CREATE TRIGGER update_employee_sessions_updated_at
BEFORE UPDATE ON public.employee_sessions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();