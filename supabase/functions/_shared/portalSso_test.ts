import { assertEquals } from "jsr:@std/assert@1";
import { CODE_PATTERN, isSsoTarget, ssoRedirectUrl, TICKET_SECONDS } from "./portalSso.ts";

Deno.test("only the SOP portal accepts a sign-in pass", () => {
  assertEquals(isSsoTarget("sop"), true);
  assertEquals(isSsoTarget("https://evil.example/sso"), false);
  assertEquals(isSsoTarget("constructor"), false);
  assertEquals(isSsoTarget(undefined), false);
});

Deno.test("the pass goes only to the SOP portal's own address and never carries a password", () => {
  const code = "a".repeat(64);
  assertEquals(ssoRedirectUrl("sop", code), `https://sop.scorpiongroup.in/sso?code=${code}`);
});

Deno.test("a pass is short-lived and has a fixed shape", () => {
  assertEquals(TICKET_SECONDS, 60);
  assertEquals(CODE_PATTERN.test("a".repeat(64)), true);
  assertEquals(CODE_PATTERN.test("a".repeat(63)), false);
  assertEquals(CODE_PATTERN.test("' OR 1=1 --"), false);
});
