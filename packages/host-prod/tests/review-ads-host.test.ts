// Review of the ads accounts door (w-review, ads-host).
import { describe, expect, it } from "vitest";
import { adsReturnUrl } from "../src/ads-accounts";

describe("the address the platform sends the client back to", () => {
  it("is the app's origin once, with no double slash", () => {
    expect(adsReturnUrl("https://app.example/"))
      .toBe("https://app.example/client/connect/zernio/return");
    expect(adsReturnUrl("https://app.example"))
      .toBe("https://app.example/client/connect/zernio/return");
  });
});
