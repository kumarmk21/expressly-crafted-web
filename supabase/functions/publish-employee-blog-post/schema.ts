import { z } from "npm:zod@3.25.76";
import { parseSupportedSocialPost } from "../_shared/socialPost.ts";

const BUCKET_PATH = "/storage/v1/object/public/blog-images/";

/** Only images stored in this project's own blog image bucket may be used as a cover. */
export const isOwnBlogImage = (value: string, projectUrl: string): boolean => {
  try {
    const image = new URL(value);
    const project = new URL(projectUrl);
    return image.protocol === "https:" && image.host === project.host && image.pathname.startsWith(BUCKET_PATH);
  } catch {
    return false;
  }
};

export const PostSchema = z.object({
  title: z.string().trim().min(3).max(200),
  body: z.string().trim().min(1).max(50000),
  tags: z.array(z.string().trim().min(1).max(30)).max(8).default([]),
  coverImageUrl: z.string().trim().max(1000).nullable().optional(),
  socialUrls: z.array(z.string().trim().min(1).max(2000)).max(6).default([]),
});

export type EmployeePostInput = z.infer<typeof PostSchema>;

/** Builds the stored row. The author always comes from the verified session, never from the request. */
export const employeePostRecord = (input: EmployeePostInput, verifiedUserId: string, projectUrl: string) => {
  const cover = input.coverImageUrl || null;
  if (cover && !isOwnBlogImage(cover, projectUrl)) return null;
  const social = input.socialUrls.map((url) => parseSupportedSocialPost(url));
  if (social.some((post) => !post)) return null;
  return {
    author_name: verifiedUserId.slice(0, 100),
    title: input.title,
    body: input.body,
    cover_image_url: cover,
    social_embed_urls: social.map((post) => post!.originalUrl),
    tags: input.tags,
    is_published: true,
  };
};
