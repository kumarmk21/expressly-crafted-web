// Portals that sign the employee in automatically from the Employee Portal.
// The server issues a one-time pass; no password is ever placed in a link.
const SSO_HOSTS: Record<string, string> = {
  "sop.scorpiongroup.in": "sop",
};

export const ssoTargetForUrl = (url: string): string | null => {
  try {
    return SSO_HOSTS[new URL(url).hostname.toLowerCase()] ?? null;
  } catch {
    return null;
  }
};

export const requestSsoUrl = async (target: string, sessionToken: string): Promise<string | null> => {
  try {
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/employee-sso-ticket`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionToken}` },
      body: JSON.stringify({ target }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return typeof data?.url === "string" ? data.url : null;
  } catch {
    return null;
  }
};

/** Opens the portal in a new tab, signed in when possible; falls back to its normal sign-in page. */
export const openPortalWithSso = async (url: string, target: string, sessionToken: string) => {
  // The tab is opened during the click so browsers do not block it as a pop-up.
  const tab = window.open("", "_blank");
  if (tab) tab.opener = null;
  const destination = (await requestSsoUrl(target, sessionToken)) ?? url;
  if (tab) tab.location.href = destination;
  else window.location.href = destination;
};
