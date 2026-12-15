import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff, Link2, Loader2, Lock, LogOut, Mail, Newspaper, Plus, Trash2 } from "lucide-react";
import loginBg from "@/assets/blog-login-tempo.jpg";
import loginBgMobile from "@/assets/blog-login-tempo-mobile.jpg";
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
const POSTS_KEY = ["blog-social-posts"];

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

export default function BlogLogin() {
  const { loading, allowed, signedIn } = useRoleAccess(["branding", "admin"]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
  const head = <Helmet><title>Blog sign in | Scorpion Express</title><meta name="robots" content="noindex,nofollow" /></Helmet>;

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center">{head}<Loader2 aria-label="Checking access" className="animate-spin text-primary" /></div>;

  if (allowed) return <div className="min-h-screen bg-background text-foreground">
    {head}
    <header className="border-b border-border">
      <div className="mx-auto max-w-6xl px-4 py-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/blog" className="inline-flex items-center gap-2 font-semibold text-primary"><Newspaper className="h-5 w-5" /> Scorpion Express · Blog</Link>
        <Button variant="outline" onClick={signOut}><LogOut /> Sign out</Button>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl mb-6">Social posts</h1>
      {error && <p role="alert" className="mb-4 text-destructive">{error}</p>}
      <SocialPostManager />
    </main>
  </div>;

  return <div className="relative flex min-h-screen flex-col overflow-hidden bg-foreground text-foreground">
    {head}
    {/* Phones: the tempo photo sits as a band across the top so the vehicle stays visible above the form */}
    <div className="relative h-[28vh] min-h-[200px] w-full shrink-0 overflow-hidden md:hidden">
      <img src={loginBgMobile} alt="" aria-hidden="true" className="h-full w-full object-cover object-center" />
      <div className="absolute inset-0 bg-gradient-to-b from-foreground/40 via-transparent to-foreground" aria-hidden="true" />
    </div>
    {/* Larger screens: the tempo photo fills the page behind the sign-in card */}
    <img src={loginBg} alt="" aria-hidden="true" className="absolute inset-0 hidden h-full w-full object-cover object-left md:block" />
    <div className="absolute inset-0 hidden bg-gradient-to-r from-foreground/85 via-foreground/55 to-foreground/10 md:block" aria-hidden="true" />
    <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-24 pt-4 sm:px-6 md:pb-6 md:pt-6">
      <Link to="/blog" className="inline-flex w-fit items-center gap-2 text-sm font-medium text-background/90 hover:text-background"><ArrowLeft className="h-4 w-4" /> Back to Blog</Link>
      <main className="flex flex-1 items-center py-4 md:py-8">
        <div className="w-full max-w-md">
          <p className="mb-3 inline-flex items-center gap-2 bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-foreground"><Newspaper className="h-4 w-4" aria-hidden="true" /> Scorpion Express Blog</p>
          <div className="border-t-4 border-primary bg-background/95 p-6 shadow-2xl backdrop-blur sm:p-8">
            <h1 className="text-3xl">Blog sign in</h1>
            <p className="mt-2 text-sm text-muted-foreground">Sign in to add or remove the social media posts shown on the website Blog.</p>
            {signedIn ? <div className="mt-6 space-y-4">
              <p role="alert" className="text-destructive">This account does not have permission to manage social posts.</p>
              <Button variant="outline" onClick={signOut} className="w-full"><LogOut /> Sign out</Button>
            </div> :
              <form onSubmit={submit} className="mt-6 space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="blog-email">Email address</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input id="blog-email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className="h-12 pl-10" placeholder="name@scorpiongroup.in" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="blog-password">Password</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input id="blog-password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} className="h-12 pl-10 pr-11" />
                    <button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <Button disabled={busy} type="submit" className="h-12 w-full text-base">{busy && <Loader2 className="animate-spin" />} Sign in</Button>
              </form>}
            {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
          </div>
          <p className="mt-4 text-xs text-background/80">For authorised Scorpion Express staff only.</p>
        </div>
      </main>
    </div>
  </div>;
}
