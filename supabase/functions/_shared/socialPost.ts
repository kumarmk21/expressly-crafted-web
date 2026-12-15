export type SupportedSocialPost = {
  platform: "linkedin" | "facebook" | "instagram";
  originalUrl: string;
};

const decodeHtml = (value: string): string => {
  const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code[0] === "#") {
      const radix = code[1]?.toLowerCase() === "x" ? 16 : 10;
      const number = Number.parseInt(code.slice(radix === 16 ? 2 : 1), radix);
      return Number.isFinite(number) ? String.fromCodePoint(number) : entity;
    }
    return named[code.toLowerCase()] ?? entity;
  });
};

const metaAttributes = (tag: string): Record<string, string> => {
  const attributes: Record<string, string> = {};
  for (const match of tag.matchAll(/([:\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    attributes[match[1].toLowerCase()] = decodeHtml(match[2] ?? match[3] ?? "");
  }
  return attributes;
};

export const extractPublicPostText = (html: string) => {
  const meta: Record<string, string> = {};
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attributes = metaAttributes(match[0]);
    const key = attributes.property ?? attributes.name;
    if (key && attributes.content && !meta[key]) meta[key] = attributes.content;
  }
  return {
    title: (meta["og:title"] ?? "").trim(),
    text: (meta["og:description"] ?? "").trim(),
  };
};

export const parseSupportedSocialPost = (value: string): SupportedSocialPost | null => {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  url.protocol = "https:";
  url.hash = "";

  const host = url.hostname.toLowerCase();
  if (host === "linkedin.com" || host === "www.linkedin.com") {
    let pathname: string;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return null;
    }
    if (!/^\/feed\/update\/urn:li:(activity|share|ugcPost):\d+\/?$/i.test(pathname) && !/^\/posts\/.*activity-\d+/i.test(pathname)) {
      return null;
    }
    return { platform: "linkedin", originalUrl: url.toString() };
  }

  if (["facebook.com", "www.facebook.com", "m.facebook.com"].includes(host)) {
    if (url.pathname === "/" || url.pathname.startsWith("/plugins/")) return null;
    url.hostname = "www.facebook.com";
    return { platform: "facebook", originalUrl: url.toString() };
  }

  if (host === "instagram.com" || host === "www.instagram.com") {
    if (!/^\/(p|reel|reels|tv)\/[A-Za-z0-9_-]+/.test(url.pathname)) return null;
    return { platform: "instagram", originalUrl: url.toString() };
  }
  return null;
};

export const isSupportedSocialHost = (value: string): boolean => parseSupportedSocialPost(value) !== null;
