// Who buys is asked once; after a day, or at once when the client is
// away, the order goes on (LEDGER 4zd).
import { describe, expect, it } from "vitest";
import { buyerSettled } from "../src/social-order-buyer";
import { memoryRecords } from "../src/records";
import { queuedMessages } from "../src/client-messages";
import type { Ctx } from "../src/social-order-ctx";

const ctx = (records: ReturnType<typeof memoryRecords>, at: string,
  rec: Record<string, unknown>, gaps: string[]) => ({ client: "c",
  order: "o", at, rec, out: [] as unknown[],
  e: { records, host: { ports: { store: { list: async () => ({ ok: true,
    records: [] }), get: async () => ({ ok: false }) },
  notify: { put: async () => {} } } } },
  p: { buyerGaps: async () => gaps } }) as unknown as Ctx;

const fresh = () => ({ step: "paid", since: "x", pieces: [] });

describe("the wait for who buys", () => {
  it("asks once, waits a day, then goes on", async () => {
    const r = memoryRecords(), rec = fresh();
    const gaps = ["buyer", "difference"];
    expect(await buyerSettled(ctx(r, "2026-12-22T08:00:00Z", rec, gaps),
      false)).toBe(false);
    expect(await buyerSettled(ctx(r, "2026-12-22T20:00:00Z", rec, gaps),
      false)).toBe(false);
    expect(await buyerSettled(ctx(r, "2026-12-23T08:00:00Z", rec, gaps),
      false)).toBe(true);
    const sent = await queuedMessages(r);
    expect(sent).toHaveLength(1);
    expect(JSON.stringify(sent[0])).toMatch(/who buys from you/);
  });
  it("does not wait for a client who is away, or who said it", async () => {
    const r = memoryRecords(), at = "2026-12-22T08:00:00Z";
    expect(await buyerSettled(ctx(r, at, fresh(), ["buyer"]), true))
      .toBe(true);
    expect(await buyerSettled(ctx(r, at, fresh(), []), false)).toBe(true);
  });
});
