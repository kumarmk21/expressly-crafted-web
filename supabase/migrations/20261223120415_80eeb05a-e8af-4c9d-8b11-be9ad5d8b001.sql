CREATE TABLE public.employee_sso_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code_hash text NOT NULL UNIQUE,
  user_id text NOT NULL,
  target text NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT ALL ON public.employee_sso_tickets TO service_role;
REVOKE ALL ON public.employee_sso_tickets FROM PUBLIC, anon, authenticated;

ALTER TABLE public.employee_sso_tickets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "No client access to employee sso tickets"
ON public.employee_sso_tickets
FOR ALL
TO public
USING (false)
WITH CHECK (false);

CREATE INDEX employee_sso_tickets_expires_at_idx ON public.employee_sso_tickets (expires_at);