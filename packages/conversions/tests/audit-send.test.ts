import { describe, expect, it } from "vitest";
import { metaRequest, phoneDigits, type Consent } from "../src";

const ok: Consent = { ad_storage: "granted", analytics_storage: "granted",
  ad_user_data: "granted", ad_personalization: "granted" };

describe("a UAE number as people write it", () => {
  it.each(["+971 (0)50 123 4567", "00971 050 123 4567", "501234567",
    "050 123 4567", "+971501234567"])("%s is one number", (n) => {
    expect(phoneDigits(n)).toBe("971501234567");
  });
  it("leaves another country's number as it is", () => {
    expect(phoneDigits("+44 20 7946 0958")).toBe("442079460958");
  });
});

describe("the Meta endpoint", () => {
  it("asks for a Marketing API version still served", () => {
    const { url } = metaRequest([], ok, { pixelId: "1" });
    const v = Number(/\/v(\d+)\.0\//.exec(url)![1]);
    expect(v).toBeGreaterThanOrEqual(25);
  });
});
