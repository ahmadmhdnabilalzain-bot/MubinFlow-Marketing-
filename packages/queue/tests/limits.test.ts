import { describe, expect, it } from "vitest";
import {
  limitsKnown, pruneUsage, refund, reserve, setLimits, slowDown, whenFree,
  reserveBudget, setBudget, settleBudget, spendOf,
} from "../src";
import { freshQueue, hand } from "./kit";

const row = { vendor: "model", keyId: "k1", dim: "input-tokens",
  perMin: 1000, perDay: 5000, sourceUrl: "https://example.test/limits",
  readOn: "2026-12-07" };

describe("whenFree", () => {
  it("finds when enough leaves the window", () => {
    expect(whenFree([[10, 600], [20, 300]], 500, 1000, 60)).toBe(70_000);
    expect(whenFree([[10, 100]], 500, 1000, 60)).toBe(0);
    expect(whenFree([], 2000, 1000, 60)).toBeNull();
  });
});

describe("vendor limits", () => {
  it("shares one counter and says when to come back", async () => {
    const db = await freshQueue(), now = hand();
    await setLimits(db, [row]);
    const a = await reserve(db, now, "model", "k1",
      { "input-tokens": 700 });
    expect(a.ok).toBe(true);
    const b = await reserve(db, now, "model", "k1",
      { "input-tokens": 400 });
    expect(b).toMatchObject({ ok: false });
    if (!b.ok) expect(b.atMs).toBe(now() + 60_000);
    now.add(60_000);
    expect((await reserve(db, now, "model", "k1",
      { "input-tokens": 400 })).ok).toBe(true);
  });

  it("holds the day too, and a refund frees room", async () => {
    const db = await freshQueue(), now = hand();
    await setLimits(db, [row]);
    let last;
    for (let i = 0; i < 5; i++) {
      last = await reserve(db, now, "model", "k1",
        { "input-tokens": 1000 });
      now.add(61_000);
    }
    expect(last!.ok).toBe(true);
    const over = await reserve(db, now, "model", "k1",
      { "input-tokens": 1 });
    expect(over.ok).toBe(false);
    if (last!.ok) await refund(db, "model", "k1", last!.sec,
      { "input-tokens": 500 });
    expect((await reserve(db, now, "model", "k1",
      { "input-tokens": 400 })).ok).toBe(true);
  });

  it("says a request over the limit alone can never run", async () => {
    const db = await freshQueue(), now = hand();
    await setLimits(db, [row]);
    const r = await reserve(db, now, "model", "k1",
      { "input-tokens": 5000 });
    expect(r).toMatchObject({ ok: false, impossible: true });
  });

  it("slows down and pauses on the vendor's own answer", async () => {
    const db = await freshQueue(), now = hand();
    await setLimits(db, [row]);
    await slowDown(db, now, "model", "k1", 30);
    const p = await reserve(db, now, "model", "k1", { "input-tokens": 1 });
    expect(p).toMatchObject({ ok: false, atMs: now() + 30_000 });
    now.add(31_000);
    expect((await reserve(db, now, "model", "k1",
      { "input-tokens": 600 })).ok).toBe(false);
    expect((await reserve(db, now, "model", "k1",
      { "input-tokens": 400 })).ok).toBe(true);
    now.add(600_000);
    expect((await reserve(db, now, "model", "k1",
      { "input-tokens": 900 })).ok).toBe(true);
  });

  it("does not limit a vendor with no figure, and says so", async () => {
    const db = await freshQueue(), now = hand();
    expect((await reserve(db, now, "other", "k", { requests: 9e9 })).ok)
      .toBe(true);
    expect(await limitsKnown(db)).toEqual([]);
    await pruneUsage(db, now);
  });
});

describe("budgets", () => {
  it("flags what passes the day, and settles", async () => {
    const db = await freshQueue();
    await setBudget(db, "acme-co", 1000);
    expect(await reserveBudget(db, "acme-co", "2026-12-07", 600)).toBe(true);
    expect(await reserveBudget(db, "acme-co", "2026-12-07", 600))
      .toBe(false);
    await settleBudget(db, "acme-co", "2026-12-07", 600, 200);
    expect(await spendOf(db, "acme-co", "2026-12-07")).toMatchObject(
      { reserved: 600, spent: 200, budget: 1000 });
    expect(await reserveBudget(db, "acme-co", "2026-12-07", 800))
      .toBe(false);
    expect(await reserveBudget(db, "acme-co", "2026-12-08", 800)).toBe(true);
  });
});
