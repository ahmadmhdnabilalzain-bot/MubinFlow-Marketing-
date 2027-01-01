// LEDGER 5dp: a matter with no job is never told "no order" of a client
// who has one, and one of several orders is held.
import { describe, expect, it } from "vitest";
import { marketingMatterSeen }
  from "../../../src/marketing/services/talk-seen";

const at = "2026-12-04T09:00:00.000Z";
type Db = Record<string, object[]>;
const store = (db: Db) => ({ get: async () => ({ ok: false }),
  create: async () => ({ ok: true }),
  list: async (_c: string, k: string, keep?: (r: never) => boolean) => ({
    ok: true, records: (db[k] ?? []).filter((r) => !keep
      || keep(r as never)).map((record) => ({ record })) }) }) as never;
const word = (order: string, text: string) =>
  ({ order, wordsData: text, at });
const brief = (jobNumber: string, goal: string) => ({ jobNumber,
  envelope: { artifact: "client-brief", status: "signed-off", version: 1,
    clientApproval: {} }, body: { goal } });
const ONE: Db = { job: [{ number: "J1", order: "o1" }],
  document: [brief("J1", "BREAD")],
  "client-request": [word("o1", "WARM")] };
const TWO: Db = { job: [...ONE["job"]!, { number: "J2", order: "o2" }],
  document: [...ONE["document"]!, brief("J2", "CAKE")],
  "client-request": [word("o1", "WARM"), word("o2", "COLD")] };

describe("what is said of a matter's order", () => {
  it("is the one order's brief and words", async () => {
    const got = await marketingMatterSeen(store(ONE), "c1", undefined, "W");
    expect(got.brief).toBe(`{"goal":"BREAD"}`);
    expect(got.client).toContain("Client: WARM");
  });
  it("says a named order has no brief yet, with its words only",
    async () => {
      // o2 is ordered and nothing is sold under it yet
      const db = { ...TWO, job: ONE["job"]! };
      const got = await marketingMatterSeen(store(db), "c1", "o2", "W");
      expect(got.brief)
        .toBe("No signed brief is on file for this order yet.");
      expect(got.client).toContain("COLD");
      expect(got.client).not.toContain("WARM");
    });
  it("holds where which of two orders cannot be told", async () => {
    await expect(marketingMatterSeen(store(TWO), "c1", undefined, "W"))
      .rejects.toThrow(/cannot be told/);
  });
  it("shows a matter of the whole client each order headed", async () => {
    const got = await marketingMatterSeen(store(TWO), "c1", undefined, "W",
      true);
    expect(got.brief).toBe("This matter is the client's as a whole: no one "
      + "order's brief goes with it.");
    expect(got.client).toContain("Order o1:\n");
    expect(got.client).toContain("Order o2:\n");
  });
  it("of a client with no order says none is tied", async () => {
    const got = await marketingMatterSeen(store({}), "c1", undefined, "W");
    expect(got.brief).toBe("No order is tied to this.");
  });
});
