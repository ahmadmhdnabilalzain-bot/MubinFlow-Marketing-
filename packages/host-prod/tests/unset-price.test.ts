// LEDGER 5ca on the host: a live order stopped for want of a price is a
// matter for the team, filed once; only a profile marked a sample is a
// practice client; the host reads org/prices.json.
import { describe, expect, it } from "vitest";
import { pgRecords } from "../src/kv";
import { checkoutHolds } from "../src/checkout-holds";
import { freshDb, host } from "./kit";

const ORDER = { id: "c-1-p", service: "website",
  createdAt: "2026-12-24T09:00:00.000Z" };
const profile = (record: object | null) => ({
  get: async () => record ? { ok: true, record } : { ok: false } }) as never;

describe("5ca: the host and an unset price", () => {
  it("tells the team, once, naming the order", async () => {
    const h = await host(await freshDb());
    const hooks = checkoutHolds(h.ports.store, h);
    await hooks.unpriced("c-1", ORDER);
    await hooks.unpriced("c-1", ORDER);
    const all = await pgRecords(h.db, h.time.iso)
      .list<{ kind: string; reasons: string[] }>("senior-queue");
    const mine = all.filter((x) => x.value.kind === "price-not-set");
    expect(mine).toHaveLength(1);
    expect(mine[0]!.value.reasons[0]).toMatch(/no price is set for website/);
    await h.close();
  });
  it("takes only a sample profile for practice", async () => {
    const of = (r: object | null) =>
      checkoutHolds(profile(r), undefined).practice("c-1");
    expect(await of({ sample: true })).toBe(true);
    expect(await of({})).toBe(false);
    expect(await of(null)).toBe(false);
  });
});
