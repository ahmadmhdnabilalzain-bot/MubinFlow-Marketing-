// A lost take's month is closed only once it has ended: a step dated
// for a month still to come, or the running one, is never told so.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore, marketingTakeOver } from
  "../../../src/marketing";

const AT = "2026-12-06T09:00:00.000Z";
const over = (period: string, artifact = "content-calendar") =>
  marketingTakeOver(marketingMemoryStore(),
    { client: "demo-bakery", artifact, period } as never, AT);

describe("a take's month", () => {
  it("is closed once it has ended", async () => {
    expect(await over("2026-11-01-30d")).toBe(true);
  });
  it.each([["next month", "2027-01-01-31d"],
    ["the running month", "2026-12-01-31d"]])(
    "is not closed for %s", async (_n, period) => {
      expect(await over(period)).toBe(false);
    });
  it("is never closed for a step made once", async () => {
    expect(await over("2026-11-01-30d", "client-brief")).toBe(false);
  });
});
