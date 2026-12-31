import { describe, expect, it } from "vitest";
import {
  enqueue, gulfDay, QUEUE_DEFAULTS, reserve, setLimits, spendOf,
  workRound, type Handler,
} from "../src";
import { freshQueue, hand } from "./kit";

const lim = (dim: string, perMin: number) => ({ vendor: "model",
  keyId: "k", dim, perMin, perDay: null, sourceUrl: "https://x.test",
  readOn: "2026-12-07" });

async function rig(h: Handler, start?: number) {
  const db = await freshQueue(), now = hand(start);
  const o = { db, now, id: "w1", slots: 3, settings: QUEUE_DEFAULTS,
    handlers: { work: h } };
  await enqueue(db, now, { id: "u1", client: "acme-co", kind: "work" });
  return { db, now, o };
}

describe("settling a run", () => {
  it("settles on the day the money was reserved, across Gulf midnight",
    async () => {
      // 23:59 in Dubai; the run ends the next Gulf day
      const start = Date.UTC(2026, 11, 7, 19, 59);
      let clock: ReturnType<typeof hand>;
      const r = await rig({ plan: () => ({ costCeilingMicros: 500,
        needs: [] }), run: async () => { clock.add(120_000);
        return { ok: true, done: true, costMicros: 300 }; } }, start);
      clock = r.now;
      await workRound(r.o);
      expect(await spendOf(r.db, "acme-co", gulfDay(start)))
        .toMatchObject({ reserved: 0, spent: 300 });
    });

  it("records what was really spent, over the expected figure too",
    async () => {
      const r = await rig({ plan: () => ({ costCeilingMicros: 100,
        needs: [] }), run: async () => ({ ok: true, done: true,
          costMicros: 450 }) });
      await workRound(r.o);
      expect(await spendOf(r.db, "acme-co", gulfDay(r.now())))
        .toMatchObject({ reserved: 0, spent: 450 });
    });

  it("gives back the first limit's share when a later one is full",
    async () => {
      const r = await rig({ plan: () => ({ costCeilingMicros: 0, needs: [
        { vendor: "model", keyId: "k", want: { requests: 1 } },
        { vendor: "model", keyId: "k", want: { "input-tokens": 900 } }] }),
      run: async () => ({ ok: true, done: true }) });
      await setLimits(r.db, [lim("requests", 1), lim("input-tokens", 1000)]);
      await reserve(r.db, r.now, "model", "k", { "input-tokens": 500 });
      await workRound(r.o);
      // the unit was put back, so its one request is free again
      expect((await reserve(r.db, r.now, "model", "k", { requests: 1 })).ok)
        .toBe(true);
    });
});
