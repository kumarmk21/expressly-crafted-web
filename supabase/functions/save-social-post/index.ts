import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.25.76";
import { validateEmployeeSession } from "../_shared/employeeSession.ts";
import { parseSupportedSocialPost } from "../_shared/socialPost.ts";
import { originalPostRecord } from "./record.ts";

const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});
const schema = z.object({ url: z.string().trim().min(1).max(2000) });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);
  try {
    const userId = await validateEmployeeSession(req.headers.get("Authorization"));
    if (!userId) return respond({ error: "Please sign out and sign in again to save a social post." }, 401);
    const parsed = schema.safeParse(await req.json().catch(() => null));
    const post = parsed.success ? parseSupportedSocialPost(parsed.data.url) : null;
    if (!post) return respond({ error: "Use a valid public LinkedIn, Facebook or Instagram post link." }, 400);
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return respond({ error: "Saving social posts is temporarily unavailable." }, 503);
    const { data, error } = await createClient(url, key).from("blog_posts")
      .insert(originalPostRecord(post, userId)).select("id").single();
    if (error) {
      console.error("Social post save failed", error.message);
      return respond({ error: "The post could not be saved. Please try again." }, 500);
    }
    return respond({ success: true, postId: data.id });
  } catch (error) {
    console.error("Social post save failed", error instanceof Error ? error.message : "Unknown error");
    return respond({ error: "The post could not be saved. Check existing posts before trying again." }, 500);
  }
});