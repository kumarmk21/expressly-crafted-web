CREATE POLICY "No client access to employee sessions"
ON public.employee_sessions
FOR ALL
TO public
USING (false)
WITH CHECK (false);