import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { validateEmployeeSession } from "../_shared/employeeSession.ts";
import { employeePostRecord, PostSchema } from "./schema.ts";

const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);
  try {
    // The employee session is checked on the server; the browser's stored name is never trusted.
    const userId = await validateEmployeeSession(req.headers.get("Authorization"));
    if (!userId) return respond({ error: "Please sign out and sign in again to publish a post." }, 401);

    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return respond({ error: "Blog publishing is temporarily unavailable." }, 503);

    const parsed = PostSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return respond({ error: "Check the title, post text and tags.", fields: parsed.error.flatten().fieldErrors }, 400);
    const record = employeePostRecord(parsed.data, userId, url);
    if (!record) return respond({ error: "Use an uploaded cover image and valid LinkedIn, Facebook or Instagram post links." }, 400);

    const admin = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await admin.from("blog_posts").insert(record).select("id").single();
    if (error) {
      console.error("Employee blog post insert failed", error.message);
      return respond({ error: "The post could not be published. Please try again." }, 500);
    }
    return respond({ success: true, postId: data.id });
  } catch (error) {
    console.error("Employee blog post failed", error instanceof Error ? error.message : "Unknown error");
    return respond({ error: "The post could not be published. Please try again." }, 500);
  }
});
