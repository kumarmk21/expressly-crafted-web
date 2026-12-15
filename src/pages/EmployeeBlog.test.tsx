import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NewPostDialog } from "./EmployeeBlog";

const { invoke, toastError } = vi.hoisted(() => ({ invoke: vi.fn(), toastError: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke } } }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: toastError } }));

describe("saving an original social post", () => {
  beforeEach(() => { vi.clearAllMocks(); });
  const show = (sessionToken: string | null = "test-session") => {
    const onCreated = vi.fn();
    render(<NewPostDialog open onOpenChange={vi.fn()} authorName="Employee" sessionToken={sessionToken} onCreated={onCreated} />);
    return onCreated;
  };

  it.each([
    "https://www.instagram.com/p/ABC123/",
    "https://www.facebook.com/permalink.php?story_fbid=123&id=456",
  ])("saves %s without requiring a title or article or calling AI", async (url) => {
    invoke.mockResolvedValue({ data: { success: true, postId: "saved-post" }, error: null });
    const onCreated = show();
    fireEvent.change(screen.getByLabelText("Public post link"), { target: { value: url } });
    fireEvent.click(screen.getByRole("button", { name: /^Save social post$/ }));
    await waitFor(() => expect(onCreated).toHaveBeenCalledOnce());
    expect(invoke).toHaveBeenCalledExactlyOnceWith("save-social-post", {
      body: { url }, headers: { Authorization: "Bearer test-session" },
    });
  });

  it("rejects invalid links without saving", () => {
    show();
    fireEvent.change(screen.getByLabelText("Public post link"), { target: { value: "https://example.com/" } });
    fireEvent.click(screen.getByRole("button", { name: /^Save social post$/ }));
    expect(invoke).not.toHaveBeenCalled();
    expect(toastError).toHaveBeenCalledWith("Paste a valid LinkedIn, Facebook or Instagram post link");
  });

  it("requires an employee session before saving", () => {
    show(null);
    fireEvent.change(screen.getByLabelText("Public post link"), { target: { value: "https://www.instagram.com/p/ABC123/" } });
    fireEvent.click(screen.getByRole("button", { name: /^Save social post$/ }));
    expect(invoke).not.toHaveBeenCalled();
    expect(toastError).toHaveBeenCalledWith("Please sign out and sign in again to save a social post");
  });
});