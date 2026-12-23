import { createClient } from "npm:@supabase/supabase-js@2";
import { hashEmployeeSessionToken } from "./employeeSession.ts";

// Portals that accept a one-time sign-in pass from the Employee Portal.
export const SSO_TARGETS: Record<string, string> = {
  sop: "https://sop.scorpiongroup.in/sso",
};

export const TICKET_SECONDS = 60;
export const CODE_PATTERN = /^[a-f0-9]{64}$/;

export const isSsoTarget = (value: unknown): value is string =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(SSO_TARGETS, value);

export const ssoRedirectUrl = (target: string, code: string): string =>
  `${SSO_TARGETS[target]}?code=${code}`;

const getAdminClient = () => {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("Sign-in pass service is not configured");
  return createClient(url, key, { auth: { persistSession: false } });
};

export const createSsoTicket = async (userId: string, target: string): Promise<string> => {
  const admin = getAdminClient();
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const code = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  await admin.from("employee_sso_tickets").delete().lt("expires_at", new Date().toISOString());
  const { error } = await admin.from("employee_sso_tickets").insert({
    code_hash: await hashEmployeeSessionToken(code),
    user_id: userId,
    target,
    expires_at: new Date(Date.now() + TICKET_SECONDS * 1000).toISOString(),
  });
  if (error) throw error;
  return code;
};

// Deleting and reading in one statement makes each pass usable exactly once.
export const redeemSsoTicket = async (code: string, target: string): Promise<string | null> => {
  const { data, error } = await getAdminClient()
    .from("employee_sso_tickets")
    .delete()
    .eq("code_hash", await hashEmployeeSessionToken(code))
    .eq("target", target)
    .gt("expires_at", new Date().toISOString())
    .select("user_id");
  if (error) throw error;
  return data?.[0]?.user_id ?? null;
};
