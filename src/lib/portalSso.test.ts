import { afterEach, describe, expect, it, vi } from "vitest";
import { requestSsoUrl, ssoTargetForUrl } from "./portalSso";

afterEach(() => vi.unstubAllGlobals());

describe("Employee Portal automatic sign-in", () => {
  it("applies to the SOP portal only", () => {
    expect(ssoTargetForUrl("https://sop.scorpiongroup.in/")).toBe("sop");
    expect(ssoTargetForUrl("https://SOP.scorpiongroup.in/login")).toBe("sop");
    expect(ssoTargetForUrl("https://cms.scorpiongroup.in/")).toBeNull();
    expect(ssoTargetForUrl("https://sop.scorpiongroup.in.evil.example/")).toBeNull();
    expect(ssoTargetForUrl("not a url")).toBeNull();
  });

  it("sends the employee's sign-in token in a header, never a password in the link", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ url: "https://sop.scorpiongroup.in/sso?code=abc" }) });
    vi.stubGlobal("fetch", fetchMock);
    expect(await requestSsoUrl("sop", "tok123")).toBe("https://sop.scorpiongroup.in/sso?code=abc");
    const [calledUrl, init] = fetchMock.mock.calls[0];
    expect(calledUrl).toContain("/functions/v1/employee-sso-ticket");
    expect(calledUrl).not.toContain("tok123");
    expect(init.headers.Authorization).toBe("Bearer tok123");
    expect(JSON.parse(init.body)).toEqual({ target: "sop" });
  });

  it("falls back to the normal sign-in page when a pass cannot be issued", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({}) }));
    expect(await requestSsoUrl("sop", "tok123")).toBeNull();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await requestSsoUrl("sop", "tok123")).toBeNull();
  });
});
