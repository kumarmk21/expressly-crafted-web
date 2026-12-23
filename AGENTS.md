# Project Rules

- HR uses a dedicated lazy-loaded page and the shared vacancy editor; server-enforced HR roles allow only job management, assigned on confirmation of the designated HR email, never through browser state.

- Public enquiry consent is persisted in Supabase and enforced by database triggers, so consent cannot be bypassed from the browser.
- Home-page shipment tracking lives in a dedicated top-of-page component because tracking is the primary customer task.
- Pages other than Home load on demand (React.lazy) to keep the mobile first load small.
- Shared typography rules live in the global stylesheet and Tailwind font aliases so static pages, dialogs, and admin-managed content use the same presentation; every heading resolves to the single shared heading font through those rules rather than per-component font styling.
- The header's desktop menu and its size steps use the custom `nav`/`navmd` breakpoints in tailwind.config.ts instead of lg/xl, because the menu row only fits without overlapping above those widths; keep new header controls on those breakpoints and re-check collisions at 1080/1202/1280/1440 when labels change.
- Wider home-page and footer content tracks are scoped through `.home-page` and `.compact-footer` in the shared stylesheet so compact gutters do not alter other pages or the header's fit rules.
- About-page leadership portrait framing is scoped per seeded local photo in shared CSS; preserve original images and let admin-uploaded replacements use neutral framing.
- Careers uses the shared resume form for both general applications and job-specific dialogs, so uploads, admin records and HR notifications follow the same path.
- Franchise enquiries use a validated public edge endpoint that saves records before emailing; SMTP and server-only recipients are shared with resume notifications so visitors cannot choose recipients or expose credentials.
- Careers and Contact use the shared semantic photo-overlay treatment to keep headings readable without obscuring desktop subjects; Contact retains its existing enquiry forms and branch map.
- Admin submission sharing formats only the source's displayed fields and opens copy/email/WhatsApp drafts; never publish submission data or private resume paths as public links.
- Technology cards separate fixed-aspect images from their text rather than overlaying descriptions, preserving image clarity and readable content on phones.
- Homepage notices use a parent-controlled sequence and close callbacks so the privacy notice opens only after the fraud alert is dismissed, without overlapping dialogs or global events.
- Client logo presentation uses a local asset-pointer override for a requested brand replacement while preserving the admin's underlying company record.
- Every public page address the site publishes — canonical, og:url, structured-data URLs, sitemap entries and stored asset URLs — uses the project's own primary domain, never the Lovable preview host, because search engines show the address a page declares as its own.
- RouteMetadata exclusively owns canonical, og:url and share-image tags inside BrowserRouter; deriving URLs from the current pathname covers every route without duplicate page-level canonicals, and static social fallbacks use Helmet's data-rh marker so they are replaced rather than duplicated.
- Legacy paths live in one redirects map and App registers case-insensitive Navigate replacements; keep destination services reachable through aliases when their historical slugs differ.
- Link-only social posts are managed only on the dedicated lazy-loaded Blog sign-in page at /blog/login (the visible name is "Blog", never "Branding"; the server role keeps its internal name): the save-social-post endpoint verifies the Supabase sign-in and a server-held branding/admin role, stores an empty body and the original URL, deletion is limited by RLS to link-only posts, and both blog feeds render official embeds; no AI or scraping is needed.

- Employee Blog is not a deletion authority: route social-post management to /blog/login and keep written-article deletion in Admin, because employee sessions do not grant Supabase Blog roles.
- Blog posts are written only by server endpoints that verify the caller (employee session or Supabase role) and set the author themselves; browsers have no direct insert on blog_posts except admins, because browser-stored employee state is not proof of sign-in.
- Other Scorpion portals are signed into from the Employee Portal with a one-time, 60-second pass: the ticket endpoint issues it only to a server-verified employee session for an allowlisted portal, and the portal's own server redeems it through the verify endpoint, so no password or shared secret ever travels in a link.
- Blog like ownership is proven by a visitor key that browsers can write but never read back; which posts a visitor liked is remembered on their own device, and un-liking goes through the server function that checks the key.
