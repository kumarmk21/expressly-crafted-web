import { describe, expect, it } from "vitest";
import { originalPostRecord } from "../../supabase/functions/save-social-post/record";

describe("original social post records", () => {
  it.each(["instagram", "facebook", "linkedin"] as const)("publishes the original %s URL immediately without article content", (platform) => {
    const url = `https://www.${platform}.com/original-post`;
    const record = originalPostRecord({ platform, originalUrl: url }, "Employee");
    expect(record.social_embed_urls).toEqual([url]);
    expect(record.is_published).toBe(true);
    expect(record.body).toBe("");
    expect(record.cover_image_url).toBeNull();
    expect(record.tags).toEqual([]);
    expect(record.author_name).toBe("Employee");
  });
});