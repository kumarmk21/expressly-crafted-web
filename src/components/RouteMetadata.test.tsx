import { cleanup, render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import RouteMetadata from "./RouteMetadata";
import Seo from "./Seo";

afterEach(cleanup);

it.each([
  ["/", "https://scorpionexpress.in/"],
  ["/?source=google", "https://scorpionexpress.in/"],
  ["/contact///?source=google#form", "https://scorpionexpress.in/contact"],
  ["/customer-portal/", "https://scorpionexpress.in/customer-portal"],
  ["/legal/privacy-policy", "https://scorpionexpress.in/legal/privacy-policy"],
  ["/services/express/?docket=63667763", "https://scorpionexpress.in/services/express"],
  ["/not-a-page/", "https://scorpionexpress.in/not-a-page"],
  ["/admin/login", "https://scorpionexpress.in/admin/login"],
])("sets self-referencing URLs for %s", async (path, expected) => {
  render(<HelmetProvider><MemoryRouter initialEntries={[path]}><RouteMetadata /></MemoryRouter></HelmetProvider>);
  await waitFor(() => {
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(expected);
    expect(document.head.querySelector('meta[property="og:url"]')?.getAttribute("content")).toBe(expected);
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  });
});

it("uses only the owned share image even when a page supplies another image or path", async () => {
  render(<HelmetProvider><MemoryRouter initialEntries={["/about/"]}>
    <RouteMetadata />
    <Seo title="About" description="About" path="/wrong-path" image="/old-image.jpg" />
  </MemoryRouter></HelmetProvider>);
  await waitFor(() => {
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://scorpionexpress.in/about");
    expect(document.head.querySelector('meta[property="og:image"]')?.getAttribute("content")).toBe("https://scorpionexpress.in/og-image.jpg");
    expect(document.head.querySelector('meta[name="twitter:image"]')?.getAttribute("content")).toBe("https://scorpionexpress.in/og-image.jpg");
  });
});