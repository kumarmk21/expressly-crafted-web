import { createClient } from "npm:@supabase/supabase-js@2";

const SESSION_HOURS = 12;

const getAdminClient = () => {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("Session service is not configured");
  return createClient(url, key);
};

export const hashEmployeeSessionToken = async (token: string): Promise<string> => {
  const bytes = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
};

const tokenFromAuthorization = (authorization: string | null): string | null => {
  const match = authorization?.match(/^Bearer\s+([A-Za-z0-9_-]{40,200})$/i);
  return match?.[1] ?? null;
};

export const createEmployeeSession = async (userId: string) => {
  const supabase = getAdminClient();
  const randomBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  const tokenHash = await hashEmployeeSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000).toISOString();

  await supabase.from("employee_sessions").delete().lt("expires_at", new Date().toISOString());
  const { error } = await supabase.from("employee_sessions").insert({
    user_id: userId,
    token_hash: tokenHash,
    expires_at: expiresAt,
  });
  if (error) throw error;
  return { token, expiresAt };
};

export const validateEmployeeSession = async (authorization: string | null): Promise<string | null> => {
  const token = tokenFromAuthorization(authorization);
  if (!token) return null;
  const tokenHash = await hashEmployeeSessionToken(token);
  const { data, error } = await getAdminClient()
    .from("employee_sessions")
    .select("user_id")
    .eq("token_hash", tokenHash)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw error;
  return data?.user_id ?? null;
};

export const revokeEmployeeSession = async (authorization: string | null): Promise<void> => {
  const token = tokenFromAuthorization(authorization);
  if (!token) return;
  const tokenHash = await hashEmployeeSessionToken(token);
  const { error } = await getAdminClient().from("employee_sessions").delete().eq("token_hash", tokenHash);
  if (error) throw error;
};
