import { render } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { expect, it } from "vitest";
import Seo from "./Seo";

const tick = () => new Promise((r) => setTimeout(r, 20));

const headValue = (selector: string, attr: string) =>
  document.head.querySelector(selector)?.getAttribute(attr);

it("tells search engines the page lives on scorpionexpress.in", async () => {
  render(
    <HelmetProvider>
      <Seo title="About Scorpion Express" description="About us" path="/about" />
    </HelmetProvider>,
  );
  await tick();

  expect(headValue('link[rel="canonical"]', "href")).toBe("https://scorpionexpress.in/about");
});

it("never points a page address at the lovable.app host", async () => {
  render(
    <HelmetProvider>
      <Seo title="Careers at Scorpion Express" description="Jobs" path="/careers" />
    </HelmetProvider>,
  );
  await tick();

  expect(headValue('link[rel="canonical"]', "href")).toBe("https://scorpionexpress.in/careers");
  expect(headValue('meta[property="og:url"]', "content")).toBe("https://scorpionexpress.in/careers");
});
