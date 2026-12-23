import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { CODE_PATTERN, isSsoTarget, redeemSsoTicket } from "../_shared/portalSso.ts";

// Called by the receiving portal's server. The caller is proven by the pass itself:
// a random one-time code that expires in a minute. Nothing else is ever returned.
const BodySchema = z.object({ code: z.string().regex(CODE_PATTERN), target: z.string().max(20) });

const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ valid: false, error: "Method not allowed" }, 405);
  try {
    const parsed = BodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success || !isSsoTarget(parsed.data.target)) return respond({ valid: false, error: "Invalid request" }, 400);
    const userId = await redeemSsoTicket(parsed.data.code, parsed.data.target);
    if (!userId) return respond({ valid: false }, 401);
    return respond({ valid: true, empId: userId });
  } catch (error) {
    console.error("employee-sso-verify failed", error instanceof Error ? error.message : "Unknown error");
    return respond({ valid: false, error: "Verification unavailable" }, 500);
  }
});
