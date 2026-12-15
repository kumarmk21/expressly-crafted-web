import { ExternalLink, Facebook, Instagram, Linkedin } from "lucide-react";
import { getSocialEmbed, type SocialPlatform } from "@/lib/socialEmbeds";

const platformIcons = {
  linkedin: Linkedin,
  facebook: Facebook,
  instagram: Instagram,
};

const frameHeights: Record<SocialPlatform, string> = {
  linkedin: "h-[680px]",
  facebook: "h-[650px]",
  instagram: "h-[820px]",
};

const SocialPostEmbeds = ({ urls }: { urls?: string[] | null }) => {
  const embeds = (urls ?? []).map(getSocialEmbed).filter((embed) => embed !== null);
  if (embeds.length === 0) return null;

  return (
    <section aria-label="Embedded social media posts" className="space-y-5 border-y border-border bg-muted/20 px-3 py-5 sm:px-5">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">From our social channels</p>
        <p className="mt-1 text-xs text-muted-foreground">View the actual social posts here. If a post is unavailable, use Open original.</p>
      </div>
      {embeds.map((embed) => {
        const Icon = platformIcons[embed.platform];
        return (
          <article key={embed.embedUrl} className="mx-auto w-full max-w-[550px] overflow-hidden border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                {embed.label} post
              </div>
              <a
                href={embed.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground transition-colors hover:text-primary"
              >
                Open original <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <iframe
              src={embed.embedUrl}
              title={`${embed.label} post embedded in this blog article`}
              className={`w-full ${frameHeights[embed.platform]}`}
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </article>
        );
      })}
    </section>
  );
};

export default SocialPostEmbeds;
