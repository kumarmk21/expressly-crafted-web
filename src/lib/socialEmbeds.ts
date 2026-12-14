export type SocialPlatform = "linkedin" | "facebook" | "instagram";

export type SocialEmbed = {
  platform: SocialPlatform;
  label: string;
  originalUrl: string;
  embedUrl: string;
};

const parseUrl = (value: string): URL | null => {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    url.protocol = "https:";
    url.hash = "";
    return url;
  } catch {
    return null;
  }
};

const linkedInEmbed = (url: URL): SocialEmbed | null => {
  if (url.hostname !== "www.linkedin.com" && url.hostname !== "linkedin.com") return null;

  let pathname = url.pathname;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  const feedMatch = pathname.match(/^\/feed\/update\/urn:li:(activity|share|ugcPost):(\d+)\/?$/i);
  const postMatch = pathname.match(/^\/posts\/.*activity-(\d+)/i);
  if (!feedMatch && !postMatch) return null;

  const kind = feedMatch
    ? feedMatch[1].toLowerCase() === "ugcpost"
      ? "ugcPost"
      : feedMatch[1].toLowerCase()
    : "activity";
  const id = feedMatch ? feedMatch[2] : postMatch![1];
  const urn = `urn:li:${kind}:${id}`;

  return {
    platform: "linkedin",
    label: "LinkedIn",
    originalUrl: url.toString(),
    embedUrl: `https://www.linkedin.com/embed/feed/update/${urn}`,
  };
};

const facebookEmbed = (url: URL): SocialEmbed | null => {
  if (!["facebook.com", "www.facebook.com", "m.facebook.com"].includes(url.hostname)) return null;
  if (url.pathname === "/" || url.pathname.startsWith("/plugins/")) return null;

  url.hostname = "www.facebook.com";
  const originalUrl = url.toString();
  return {
    platform: "facebook",
    label: "Facebook",
    originalUrl,
    embedUrl: `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(originalUrl)}&show_text=true&width=500`,
  };
};

const instagramEmbed = (url: URL): SocialEmbed | null => {
  if (url.hostname !== "www.instagram.com" && url.hostname !== "instagram.com") return null;
  const match = url.pathname.match(/^\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
  if (!match) return null;

  const type = match[1] === "reels" ? "reel" : match[1];
  return {
    platform: "instagram",
    label: "Instagram",
    originalUrl: url.toString(),
    embedUrl: `https://www.instagram.com/${type}/${match[2]}/embed`,
  };
};

export const getSocialEmbed = (value: string): SocialEmbed | null => {
  const url = parseUrl(value);
  if (!url) return null;
  return linkedInEmbed(url) ?? facebookEmbed(url) ?? instagramEmbed(url);
};

export const splitSocialEmbedUrls = (value: string): string[] =>
  value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
