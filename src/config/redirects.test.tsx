import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter, Navigate, Route, Routes, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import { redirects } from "./redirects";

afterEach(cleanup);

const expected = [
  ["/customerfeeback", "/contact"],
  ["/support", "/contact"],
  ["/businessenquiry", "/contact"],
  ["/customerlogin", "/customer-portal"],
  ["/employeesection-1", "/employee-login"],
  ["/network-infra", "/network"],
  ["/stockist", "/network"],
  ["/expresscargoservice", "/services/express"],
  ["/smartbaggage", "/services/express"],
  ["/airservice", "/services/air"],
  ["/ftl", "/services/ftl"],
  ["/coldchain", "/services/coldchain"],
  ["/ewaste", "/services/cleantech"],
  ["/techsolution", "/technology"],
  ["/scorpxprivacy", "/legal/privacy-policy"],
  ["/freightcalculator", "/"],
  ["/sample", "/"],
  ["/contactus", "/contact"],
  ["/aboutus", "/about"],
  ["/career", "/careers"],
  ["/privacy-policy", "/legal/privacy-policy"],
  ["/terms", "/legal/terms-and-conditions"],
];

function LocationResult() {
  const { pathname } = useLocation();
  const action = useNavigationType();
  const navigate = useNavigate();
  return <><output data-testid="location">{pathname}|{action}</output><button onClick={() => navigate(-1)}>Back</button></>;
}

function renderRedirect(path: string) {
  return render(
    <MemoryRouter initialEntries={["/before", path]} initialIndex={1}>
      <Routes>
        {Object.entries(redirects).map(([oldPath, newPath]) => (
          <Route key={oldPath} path={oldPath} caseSensitive={false} element={<Navigate to={newPath} replace />} />
        ))}
        <Route path="*" element={<LocationResult />} />
      </Routes>
    </MemoryRouter>,
  );
}

it.each(expected)("redirects %s to %s with replacement history", async (oldPath, newPath) => {
  renderRedirect(oldPath);
  await waitFor(() => expect(screen.getByTestId("location").textContent).toBe(`${newPath}|REPLACE`));
});

it.each(expected)("matches %s regardless of case and trailing slashes", async (oldPath, newPath) => {
  renderRedirect(`${oldPath.toUpperCase()}///`);
  await waitFor(() => expect(screen.getByTestId("location").textContent).toBe(`${newPath}|REPLACE`));
});