import { render } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { expect, it } from "vitest";
import Seo from "./Seo";
import { MemoryRouter } from "react-router-dom";
import RouteMetadata from "./RouteMetadata";

const tick = () => new Promise((r) => setTimeout(r, 20));

const headValue = (selector: string, attr: string) =>
  document.head.querySelector(selector)?.getAttribute(attr);

it("tells search engines the page lives on scorpionexpress.in", async () => {
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={["/about"]}>
        <RouteMetadata />
        <Seo title="About Scorpion Express" description="About us" path="/about" />
      </MemoryRouter>
    </HelmetProvider>,
  );
  await tick();

  expect(headValue('link[rel="canonical"]', "href")).toBe("https://scorpionexpress.in/about");
});

it("never points a page address at the lovable.app host", async () => {
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={["/careers"]}>
        <RouteMetadata />
        <Seo title="Careers at Scorpion Express" description="Jobs" path="/careers" />
      </MemoryRouter>
    </HelmetProvider>,
  );
  await tick();

  expect(headValue('link[rel="canonical"]', "href")).toBe("https://scorpionexpress.in/careers");
  expect(headValue('meta[property="og:url"]', "content")).toBe("https://scorpionexpress.in/careers");
});
