import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { toast } from "sonner";
import { ArrowLeft, Link2, Loader2, LogOut, Megaphone, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRoleAccess } from "@/hooks/useRoleAccess";
import { getSocialEmbed } from "@/lib/socialEmbeds";
import SocialPostEmbeds from "@/components/SocialPostEmbeds";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type SocialPost = { id: string; title: string; social_embed_urls: string[]; created_at: string };
const POSTS_KEY = ["branding-social-posts"];

export const SocialPostManager = () => {
  const queryClient = useQueryClient();
  const [link, setLink] = useState("");
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState<SocialPost | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { data: posts = [], isLoading, error } = useQuery({
    queryKey: POSTS_KEY,
    queryFn: async () => {
      const { data, error: failure } = await supabase.from("blog_posts")
        .select("id, title, social_embed_urls, created_at")
        .eq("is_published", true).eq("body", "")
        .order("created_at", { ascending: false }).limit(200);
      if (failure) throw failure;
      return ((data ?? []) as SocialPost[]).filter(post => post.social_embed_urls?.length > 0);
    },
  });

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const embed = getSocialEmbed(link);
    if (!embed) { toast.error("Paste a valid LinkedIn, Facebook or Instagram post link"); return; }
    setSaving(true);
    try {
      const { error: failure } = await supabase.functions.invoke("save-social-post", { body: { url: embed.originalUrl } });
      if (failure) {
        const message = failure instanceof FunctionsHttpError
          ? (await failure.context.json().catch(() => null))?.error : failure.message;
        toast.error(message || "The social post could not be saved");
        return;
      }
      toast.success("Social post saved and now showing in Blog");
      setLink("");
      await queryClient.invalidateQueries({ queryKey: POSTS_KEY });
    } catch {
      toast.error("The post could not be saved. Check the list below before trying again.");
    } finally { setSaving(false); }
  };

  const remove = async () => {
    if (!target) return;
    setDeleting(true);
    const { data, error: failure } = await supabase.from("blog_posts").delete().eq("id", target.id).select("id");
    setDeleting(false);
    if (failure || !data?.length) { toast.error(failure?.message || "The post could not be deleted"); return; }
    toast.success("Social post deleted from Blog");
    setTarget(null);
    await queryClient.invalidateQueries({ queryKey: POSTS_KEY });
  };

  return <div className="space-y-10">
    <form onSubmit={save} className="border border-primary/30 bg-primary/5 p-5 space-y-3" aria-labelledby="add-social-heading">
      <h2 id="add-social-heading" className="flex items-center gap-2 text-xl"><Link2 className="h-5 w-5 text-primary" aria-hidden="true" /> Add a social media post</h2>
      <p className="text-sm text-muted-foreground">Paste your Instagram, Facebook or LinkedIn post link and save. The actual post appears on the website Blog straight away.</p>
      <Label htmlFor="social-link">Public post link</Label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input id="social-link" type="url" required maxLength={2000} disabled={saving} value={link}
          onChange={e => setLink(e.target.value)} placeholder="https://www.instagram.com/p/..." className="h-11 bg-background" />
        <Button type="submit" disabled={saving || !link.trim()} className="h-11 shrink-0">
          {saving ? <Loader2 className="animate-spin" /> : <Plus />} {saving ? "Saving…" : "Save social post"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">The original post must be public and allow embedding.</p>
    </form>

    <section aria-labelledby="saved-social-heading" className="space-y-4">
      <h2 id="saved-social-heading" className="text-xl">Social posts on the website ({posts.length})</h2>
      {isLoading ? <div className="flex justify-center py-10"><Loader2 aria-label="Loading posts" className="animate-spin" /></div> :
        error ? <p role="alert" className="text-destructive">The posts could not be loaded. Please refresh the page.</p> :
        posts.length === 0 ? <p className="text-muted-foreground">No social posts yet. Add your first one above.</p> :
        <ul className="grid gap-6 md:grid-cols-2">
          {posts.map(post => <li key={post.id} className="border border-border bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div className="min-w-0">
                <p className="font-semibold">{post.title}</p>
                <p className="text-xs text-muted-foreground">Added {new Date(post.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
              </div>
              <Button variant="destructive" size="sm" onClick={() => setTarget(post)} aria-label={`Delete ${post.title} added ${post.created_at}`}>
                <Trash2 /> Delete
              </Button>
            </div>
            <SocialPostEmbeds urls={post.social_embed_urls} />
          </li>)}
        </ul>}
    </section>

    <AlertDialog open={!!target} onOpenChange={open => !open && !deleting && setTarget(null)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this social post?</AlertDialogTitle>
          <AlertDialogDescription>It will be removed from the website Blog. The original post on social media is not affected.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={deleting} onClick={event => { event.preventDefault(); void remove(); }}>
            {deleting ? "Deleting…" : "Delete post"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>;
};

export default function Branding() {
  const { loading, allowed, signedIn } = useRoleAccess(["branding", "admin"]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    const { error: failure } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setPassword(""); setBusy(false);
    if (failure) setError(failure.message);
  };
  const signOut = async () => {
    const { error: failure } = await supabase.auth.signOut();
    if (failure) setError(failure.message);
  };
  return <div className="min-h-screen bg-background text-foreground">
    <Helmet><title>Branding · Social posts | Scorpion Express</title><meta name="robots" content="noindex,nofollow" /></Helmet>
    <header className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/blog" className="inline-flex items-center gap-2 font-semibold text-primary"><Megaphone className="h-5 w-5" /> Scorpion Express · Branding</Link>
        {signedIn ? <Button variant="outline" onClick={signOut}><LogOut /> Sign out</Button> : <Button variant="ghost" asChild><Link to="/blog"><ArrowLeft /> Blog</Link></Button>}
      </div>
    </header>
    {loading ? <div className="flex justify-center py-20"><Loader2 aria-label="Checking access" className="animate-spin" /></div> : allowed ?
      <main className="mx-auto max-w-6xl px-4 py-8"><h1 className="text-3xl mb-6">Social posts</h1><SocialPostManager /></main> :
      <main className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-3xl mb-6">Branding sign in</h1>
        {signedIn ? <p role="alert" className="text-destructive">This account does not have permission to manage social posts.</p> :
          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-2"><Label htmlFor="branding-email">Email address</Label><Input id="branding-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="branding-password">Password</Label><Input id="branding-password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></div>
            <Button disabled={busy} type="submit" className="w-full">{busy && <Loader2 className="animate-spin" />} Sign in</Button>
          </form>}
        {error && <p role="alert" className="mt-4 text-destructive">{error}</p>}
      </main>}
  </div>;
}
