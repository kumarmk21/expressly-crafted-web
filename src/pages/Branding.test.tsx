import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SocialPostManager } from "./Branding";

const saved = { id: "post-1", title: "Instagram post", social_embed_urls: ["https://www.instagram.com/p/OLD1/"], created_at: "2026-12-01T00:00:00Z" };
const { invoke, toastError, from, deleteEq } = vi.hoisted(() => ({ invoke: vi.fn(), toastError: vi.fn(), from: vi.fn(), deleteEq: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke }, from } }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: toastError } }));
vi.mock("@/components/SocialPostEmbeds", () => ({ default: () => null }));

const show = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><SocialPostManager /></QueryClientProvider>);

describe("branding social posts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const list: any = { select: () => list, eq: () => list, order: () => list, limit: () => Promise.resolve({ data: [saved], error: null }) };
    deleteEq.mockReturnValue({ select: () => Promise.resolve({ data: [{ id: saved.id }], error: null }) });
    from.mockReturnValue({ ...list, delete: () => ({ eq: deleteEq }) });
  });

  it.each([
    "https://www.instagram.com/p/ABC123/",
    "https://www.facebook.com/permalink.php?story_fbid=123&id=456",
  ])("saves %s with only the link, no title or article", async (url) => {
    invoke.mockResolvedValue({ data: { success: true }, error: null });
    show();
    fireEvent.change(screen.getByLabelText("Public post link"), { target: { value: url } });
    fireEvent.click(screen.getByRole("button", { name: "Save social post" }));
    await waitFor(() => expect(invoke).toHaveBeenCalledExactlyOnceWith("save-social-post", { body: { url } }));
  });

  it("rejects links that are not social posts without saving", () => {
    show();
    fireEvent.change(screen.getByLabelText("Public post link"), { target: { value: "https://example.com/" } });
    fireEvent.click(screen.getByRole("button", { name: "Save social post" }));
    expect(invoke).not.toHaveBeenCalled();
    expect(toastError).toHaveBeenCalledWith("Paste a valid LinkedIn, Facebook or Instagram post link");
  });

  it("deletes a saved post only after confirmation", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: /^Delete Instagram post/ }));
    expect(deleteEq).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Delete post" }));
    await waitFor(() => expect(deleteEq).toHaveBeenCalledExactlyOnceWith("id", "post-1"));
  });
});
