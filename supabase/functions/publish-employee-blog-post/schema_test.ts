import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { employeePostRecord, isOwnBlogImage, PostSchema } from "./schema.ts";

const PROJECT = "https://fvsxligdazghqsxmsbsp.supabase.co";
const input = (extra: Record<string, unknown> = {}) => PostSchema.parse({ title: "Team update", body: "Hello", ...extra });

Deno.test("author comes from the verified session, not the request", () => {
  const record = employeePostRecord(input({ author_name: "Managing Director", authorName: "Managing Director" }), "EMP001", PROJECT);
  assertEquals(record?.author_name, "EMP001");
});

Deno.test("cover image must be from the project's own blog image storage", () => {
  assertEquals(isOwnBlogImage(`${PROJECT}/storage/v1/object/public/blog-images/a.jpg`, PROJECT), true);
  assertEquals(employeePostRecord(input({ coverImageUrl: "https://evil.example/a.jpg" }), "EMP001", PROJECT), null);
});

Deno.test("rejects links that are not genuine social posts", () => {
  assertEquals(employeePostRecord(input({ socialUrls: ["https://evil.example/post"] }), "EMP001", PROJECT), null);
});
