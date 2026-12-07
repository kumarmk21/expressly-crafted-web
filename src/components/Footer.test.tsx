import { cleanup, getAllByRole, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import Footer from "./Footer";

afterEach(() => {
  cleanup();
});

it("sends the Customer Portal button to the Customer Portal page", () => {
  const view = render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );

  const links = getAllByRole(view.container, "link", { name: /customer portal/i });
  expect(links.length).toBeGreaterThan(0);
  for (const link of links) {
    expect(link.getAttribute("href")).toBe("/customer-portal");
  }

  view.unmount();
});
