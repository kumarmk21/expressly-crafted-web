import { describe, expect, it } from "vitest";
import { getSocialEmbed, splitSocialEmbedUrls } from "./socialEmbeds";

describe("social media blog embeds", () => {
  it("turns the supplied LinkedIn activity link into LinkedIn's official embed", () => {
    expect(getSocialEmbed("https://www.linkedin.com/feed/update/urn:li:activity:7538172106530889728")).toMatchObject({
      platform: "linkedin",
      embedUrl: "https://www.linkedin.com/embed/feed/update/urn:li:activity:7538172106530889728",
    });
  });

  it("supports LinkedIn links copied from a public post", () => {
    expect(getSocialEmbed("https://www.linkedin.com/posts/scorpionexpress_example-activity-7538172106530889728-abcd")).toMatchObject({
      platform: "linkedin",
      embedUrl: "https://www.linkedin.com/embed/feed/update/urn:li:activity:7538172106530889728",
    });
  });

  it("uses Facebook's post plugin and preserves required post query parameters", () => {
    const embed = getSocialEmbed("https://www.facebook.com/permalink.php?story_fbid=123&id=456");
    expect(embed?.platform).toBe("facebook");
    expect(embed?.embedUrl).toContain("https://www.facebook.com/plugins/post.php?href=");
    expect(decodeURIComponent(embed!.embedUrl)).toContain("story_fbid=123&id=456");
  });

  it("supports Instagram posts, reels and television videos", () => {
    expect(getSocialEmbed("https://www.instagram.com/p/ABC123/")?.embedUrl).toBe("https://www.instagram.com/p/ABC123/embed");
    expect(getSocialEmbed("https://www.instagram.com/reel/XYZ_789/")?.embedUrl).toBe("https://www.instagram.com/reel/XYZ_789/embed");
    expect(getSocialEmbed("https://www.instagram.com/tv/DEF456/")?.embedUrl).toBe("https://www.instagram.com/tv/DEF456/embed");
  });

  it("rejects non-post links, lookalike hosts and unsafe protocols", () => {
    expect(getSocialEmbed("https://www.linkedin.com.evil.example/feed/update/urn:li:activity:7538172106530889728")).toBeNull();
    expect(getSocialEmbed("https://www.instagram.com/explore/")).toBeNull();
    expect(getSocialEmbed("https://www.facebook.com/")).toBeNull();
    expect(getSocialEmbed("javascript:alert(1)")).toBeNull();
  });

  it("reads one post link per line and ignores empty lines", () => {
    expect(splitSocialEmbedUrls(" https://www.instagram.com/p/ABC123/ \n\nhttps://www.linkedin.com/feed/update/urn:li:activity:123")).toEqual([
      "https://www.instagram.com/p/ABC123/",
      "https://www.linkedin.com/feed/update/urn:li:activity:123",
    ]);
  });
});
