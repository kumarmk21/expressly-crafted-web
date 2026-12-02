import { cleanup, render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import NotFound from "./NotFound";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it("prevents indexing missing pages without blocking followed links", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const view = render(<HelmetProvider><MemoryRouter initialEntries={["/missing"]}><NotFound /></MemoryRouter></HelmetProvider>);
  await waitFor(() => expect(document.head.querySelector('meta[name="robots"]')?.getAttribute("content")).toBe("noindex, follow"));
  view.unmount();
  await waitFor(() => expect(document.head.querySelector('meta[name="robots"]')).toBeNull());
});