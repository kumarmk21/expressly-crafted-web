import { beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { forgetLike, isAlreadyLiked, readLikedPosts, rememberLike } from "./blogLikes";

describe("blog likes", () => {
  beforeEach(() => localStorage.clear());

  it("remembers and forgets this visitor's likes on their own device", () => {
    rememberLike("post-1");
    rememberLike("post-2");
    expect(Object.keys(readLikedPosts()).sort()).toEqual(["post-1", "post-2"]);
    forgetLike("post-1");
    expect(Object.keys(readLikedPosts())).toEqual(["post-2"]);
  });

  it("ignores damaged saved data", () => {
    localStorage.setItem("scorpion_blog_liked_posts", "{not json");
    expect(readLikedPosts()).toEqual({});
  });

  it("treats a duplicate like as already liked", () => {
    expect(isAlreadyLiked({ code: "23505" })).toBe(true);
    expect(isAlreadyLiked({ code: "42501" })).toBe(false);
    expect(isAlreadyLiked(null)).toBe(false);
  });

  it("never reads other visitors' like keys from the server", () => {
    const blog = readFileSync("src/pages/Blog.tsx", "utf8");
    const selects = [...blog.matchAll(/\.select\(([^)]*)\)/g)].map((m) => m[1]);
    expect(selects.some((s) => s.includes("visitor_key"))).toBe(false);
  });
});
