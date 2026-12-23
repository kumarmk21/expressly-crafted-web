import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { validateEmployeeSession } from "../_shared/employeeSession.ts";
import { createSsoTicket, isSsoTarget, ssoRedirectUrl } from "../_shared/portalSso.ts";

const BodySchema = z.object({ target: z.string().max(20) });

const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);
  try {
    // Only a server-verified Employee Portal sign-in can get a pass; the browser never names the employee.
    const userId = await validateEmployeeSession(req.headers.get("Authorization"));
    if (!userId) return respond({ error: "Please sign in to the Employee Portal again." }, 401);

    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return respond({ error: "Invalid request", fields: parsed.error.flatten().fieldErrors }, 400);
    if (!isSsoTarget(parsed.data.target)) return respond({ error: "Unknown portal" }, 400);

    const code = await createSsoTicket(userId, parsed.data.target);
    return respond({ url: ssoRedirectUrl(parsed.data.target, code) });
  } catch (error) {
    console.error("employee-sso-ticket failed", error instanceof Error ? error.message : "Unknown error");
    return respond({ error: "Automatic sign-in is temporarily unavailable." }, 500);
  }
});
