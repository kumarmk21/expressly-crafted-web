export const SITE_URL = "https://scorpionexpress.in";
export const SHARE_IMAGE_URL = `${SITE_URL}/og-image.jpg`;

export function pageUrl(pathname: string): string {
  const path = pathname.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  return `${SITE_URL}${path}`;
}