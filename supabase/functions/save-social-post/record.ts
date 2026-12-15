import type { SupportedSocialPost } from "../_shared/socialPost.ts";

const labels = { linkedin: "LinkedIn", facebook: "Facebook", instagram: "Instagram" };

export const originalPostRecord = (post: SupportedSocialPost, authorName: string) => ({
  author_name: authorName,
  title: `${labels[post.platform]} post`,
  body: "",
  cover_image_url: null,
  social_embed_urls: [post.originalUrl],
  tags: [],
  is_published: true,
});