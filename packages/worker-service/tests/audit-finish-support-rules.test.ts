import { describe, expect, it } from "vitest";
import { SUPPORT_SYSTEM } from "../src/support-draft";

// The rules the support seat may state to a client. A concept pick is
// final at once (LEDGER 4yc): no window of minutes to promise.
describe("audit-finish: the rules the support seat states", () => {
  it("says a pick is final at once, with no window", () => {
    const text = SUPPORT_SYSTEM("account-manager", "delivery", false);
    expect(text).not.toMatch(/five minutes|5 minutes/i);
    expect(text).toMatch(/picked concept is final at once/i);
  });
});
