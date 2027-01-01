// A post is judged against the calendar of its own order; where it names
// none and two orders' calendars stand, no range is taken and one row asks.
import { describe, expect, it } from "vitest";
import { marketingExpectedForPost } from
  "../../../src/marketing/services/toolhost-calendar";
import { document } from "./people-kit";
import { put, rigged, rows, S } from "./two-orders-kit";

/** The sample calendar, its first post on instagram with a range. */
function ranged(client: string, low: number) {
  const b = (document("content-calendar", client, {}) as any).body;
  return { body: { ...b,
    postSlots: b.postSlots.map((x: any) => ({ ...x,
      platform: "instagram" })),
    postContent: b.postContent.map((x: any, i: number) => i === 0
      ? { ...x, contentType: "carousel",
        expected: { low, high: low + 1, basis: "the targets" } }
      : x) } };
}

async function two() {
  const r = await rigged();
  await put(r, "content-calendar", "C-0001-J001", "2027-02-01-28d",
    ranged(r.client, 10));
  await put(r, "content-calendar", "C-0001-J002", "2027-03-01-31d",
    ranged(r.client, 500));
  const of = (jobNumber?: string) => marketingExpectedForPost(
    S(r) as never, r.client, { platform: "instagram", kind: "carousel",
      id: "p1", ...(jobNumber ? { jobNumber } : {}) });
  return { r, of };
}

describe("the expected range of a post", () => {
  it("is its own order's, never a later calendar's of another",
    async () => {
      const { of } = await two();
      expect((await of("C-0001-J001"))?.low).toBe(10);
      expect((await of("C-0001-J002"))?.low).toBe(500);
    });

  it("is none, with one row, where the order cannot be told",
    async () => {
      const { r, of } = await two();
      expect(await of()).toBeUndefined();
      expect(await of()).toBeUndefined();
      expect(await rows(r, "order post ")).toHaveLength(1);
    });
});
