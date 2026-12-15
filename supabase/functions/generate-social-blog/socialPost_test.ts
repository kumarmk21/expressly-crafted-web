import { assertEquals } from "jsr:@std/assert";
import { extractPublicPostText, parseSupportedSocialPost } from "../_shared/socialPost.ts";

Deno.test("accepts the supplied LinkedIn activity link", () => {
  assertEquals(parseSupportedSocialPost("https://www.linkedin.com/feed/update/urn:li:activity:7538172106530889728")?.platform, "linkedin");
});

Deno.test("accepts Instagram posts and reels", () => {
  assertEquals(parseSupportedSocialPost("https://www.instagram.com/p/ABC_123/")?.platform, "instagram");
  assertEquals(parseSupportedSocialPost("https://www.instagram.com/reel/ABC_123/")?.platform, "instagram");
});

Deno.test("rejects non-social and non-post links", () => {
  assertEquals(parseSupportedSocialPost("https://example.com/feed/update/urn:li:activity:7538172106530889728"), null);
  assertEquals(parseSupportedSocialPost("https://www.instagram.com/scorpionexpress/"), null);
});

Deno.test("extracts and decodes public social metadata", () => {
  const html = `<html><head><meta content="Employee Story &amp; Culture" property="og:title"><meta property="og:description" content="A public post about our people &amp; values."></head></html>`;
  assertEquals(extractPublicPostText(html), {
    title: "Employee Story & Culture",
    text: "A public post about our people & values.",
  });
});
