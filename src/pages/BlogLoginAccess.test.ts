import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migration = readFileSync(resolve(
  process.cwd(),
  "supabase/migrations/20261215105408_16717a8a-1117-468a-9b72-931586a26e2b.sql",
), "utf8");
const emailList = migration.match(/lower\(NEW\.email\) IN \(([^)]+)\)/)?.[1] ?? "";
const authorisedEmails = [...emailList.matchAll(/'([^']+)'/g)].map(match => match[1]);

describe("Blog staff access", () => {
  it.each([
    "branding@scorpiongroup.in",
    "sahil.narkar@scorpiongroup.in",
  ])("allows the designated account %s", email => {
    expect(authorisedEmails).toContain(email);
  });

  it("requires email confirmation before assigning access", () => {
    expect(migration).toContain("AND NEW.email_confirmed_at IS NOT NULL");
  });
});
