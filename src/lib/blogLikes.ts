// Which posts this visitor liked is remembered on their own device.
// The server never sends visitors' like keys back to a browser.
const LIKED_KEY = "scorpion_blog_liked_posts";

export const readLikedPosts = (): Record<string, string> => {
  try {
    const ids = JSON.parse(localStorage.getItem(LIKED_KEY) || "[]");
    if (!Array.isArray(ids)) return {};
    return Object.fromEntries(ids.filter((id) => typeof id === "string").map((id) => [id, id]));
  } catch {
    return {};
  }
};

const write = (liked: Record<string, string>) => {
  try {
    localStorage.setItem(LIKED_KEY, JSON.stringify(Object.keys(liked)));
  } catch {
    /* storage unavailable: the like still counts, it is just not remembered */
  }
};

export const rememberLike = (postId: string) => write({ ...readLikedPosts(), [postId]: postId });

export const forgetLike = (postId: string) => {
  const liked = readLikedPosts();
  delete liked[postId];
  write(liked);
};

/** A like that already exists for this visitor is reported by the database as a duplicate. */
export const isAlreadyLiked = (error: { code?: string } | null | undefined) => error?.code === "23505";
