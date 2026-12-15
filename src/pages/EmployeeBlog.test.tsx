import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import EmployeeBlog from "./EmployeeBlog";

const { from, remove } = vi.hoisted(() => ({ from: vi.fn(), remove: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from } }));
vi.mock("@/components/SocialPostEmbeds", () => ({ default: () => null }));

describe("Employee Blog management access", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.setItem("scorpion_emp_session", JSON.stringify({ userId: "Test employee" }));
    const posts = [
      { id: "social", title: "LinkedIn post", body: "", social_embed_urls: ["https://www.linkedin.com/feed/update/urn:li:activity:7538172106530889728"], tags: [], author_name: "Blog", created_at: "2026-12-15T00:00:00Z" },
      { id: "article", title: "Team update", body: "A written article", social_embed_urls: [], tags: [], author_name: "Team", created_at: "2026-12-15T00:00:00Z" },
    ];
    from.mockImplementation((table) => {
      const chain: any = { select: () => table === "blog_post_likes" ? Promise.resolve({ data: [], error: null }) : chain, eq: () => chain, order: () => chain, limit: () => Promise.resolve({ data: posts, error: null }), delete: remove };
      return chain;
    });
  });

  it("routes social-post management to Blog sign-in instead of attempting an employee delete", async () => {
    render(<MemoryRouter><EmployeeBlog /></MemoryRouter>);
    expect(await screen.findByRole("link", { name: "Manage social post" })).toHaveAttribute("href", "/blog/login");
    expect(screen.queryByRole("button", { name: "Delete post" })).not.toBeInTheDocument();
    expect(remove).not.toHaveBeenCalled();
  });

  it("does not offer social-post deletion for written articles", async () => {
    render(<MemoryRouter><EmployeeBlog /></MemoryRouter>);
    const title = await screen.findByRole("heading", { name: "Team update" });
    expect(title.closest("article")?.querySelector('a[href="/blog/login"]')).toBeNull();
    expect(remove).not.toHaveBeenCalled();
  });
});