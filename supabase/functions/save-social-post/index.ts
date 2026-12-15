import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3.25.76";
import { parseSupportedSocialPost } from "../_shared/socialPost.ts";
import { originalPostRecord } from "./record.ts";

const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});
const schema = z.object({ url: z.string().trim().min(1).max(2000) });
const ALLOWED_ROLES = ["branding", "admin"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return respond({ error: "Saving social posts is temporarily unavailable." }, 503);
    const admin = createClient(url, key, { auth: { persistSession: false } });

    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
    const { data: auth, error: authError } = token ? await admin.auth.getUser(token) : { data: { user: null }, error: null };
    if (authError || !auth.user) return respond({ error: "Please sign in again to save a social post." }, 401);
    const { data: roles, error: roleError } = await admin.from("user_roles")
      .select("role").eq("user_id", auth.user.id).in("role", ALLOWED_ROLES).limit(1);
    if (roleError || !roles?.length) return respond({ error: "This account cannot manage social posts." }, 403);

    const parsed = schema.safeParse(await req.json().catch(() => null));
    const post = parsed.success ? parseSupportedSocialPost(parsed.data.url) : null;
    if (!post) return respond({ error: "Use a valid public LinkedIn, Facebook or Instagram post link." }, 400);

    const { data, error } = await admin.from("blog_posts")
      .insert(originalPostRecord(post, "Scorpion Express")).select("id").single();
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
