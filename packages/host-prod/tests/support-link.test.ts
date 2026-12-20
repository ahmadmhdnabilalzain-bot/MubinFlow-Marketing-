// LEDGER 4rm: the runner names the support page in the note that asks
// what the issue is, from the app's own origin and base path.
import { describe, expect, it } from "vitest";
import { supportLinkOf, withSupportLink } from "../src/runner-wiring";

describe("the support page's address", () => {
  it("is the origin, the base path and /support", () => {
    expect(supportLinkOf({ APP_ORIGIN: "https://app.placeholder.example" }))
      .toBe("https://app.placeholder.example/marketing/support");
    expect(supportLinkOf({ APP_ORIGIN: "https://a.example/",
      MARKETING_BASE_PATH: "/shop/" }))
      .toBe("https://a.example/shop/support");
    expect(supportLinkOf({ APP_ORIGIN: "https://a.example",
      MARKETING_BASE_PATH: "" })).toBe("https://a.example/support");
  });
  it("is none when the origin is not set", () => {
    expect(supportLinkOf({})).toBeUndefined();
    expect(supportLinkOf({ APP_ORIGIN: "  " })).toBeUndefined();
  });
  it("is put on the order watch, and the watch is left alone without it",
    () => {
      const watch = { facts: async () => [] };
      const on = withSupportLink({ ...watch },
        { APP_ORIGIN: "https://a.example" });
      expect(on.supportLink).toBe("https://a.example/marketing/support");
      expect(withSupportLink({ ...watch }, {}).supportLink).toBeUndefined();
    });
});
