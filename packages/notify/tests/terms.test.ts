import { describe, expect, it } from "vitest";
import { marketingOwnerTermProblem } from "@payroll/marketing/marketing";
import { KINDS, notificationFor } from "../src/words";

describe("a notification keeps the owner terms", () => {
  it("builds every kind in both languages", () => {
    for (const kind of KINDS) {
      for (const lang of ["en", "ar"] as const) {
        const n = notificationFor(kind, lang);
        expect(n.title.length).toBeGreaterThan(0);
        expect(marketingOwnerTermProblem(`${n.title}\n${n.body}`, "mail"))
          .toBeNull();
      }
    }
  });
  it("the gate it uses refuses a planted notification text", () => {
    expect(marketingOwnerTermProblem("We will post it for you.", "mail"))
      .toMatch(/4gl/);
    expect(marketingOwnerTermProblem("Your site is live on MubinFlow.", "mail"))
      .toMatch(/4sv/);
  });
});
