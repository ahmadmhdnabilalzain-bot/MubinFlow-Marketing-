import { describe, expect, it } from "vitest";
import {
  marketingActsOf, marketingAttemptsOf, marketingPieceCost,
  marketingRecordAct, marketingRecordAttempt, marketingRedoShare,
  marketingServicePrices, marketingStoreLedger, marketingWriteServicePrice,
  type MarketingStore,
} from "../../../src/marketing";
import { fx, uid } from "../kit";

const C = "demo-bakery";
const at = (n: number, more = {}) => ({ client: C, piece: uid(1),
  plan: uid(70), asset: "shot-1", attempt: n, kind: "video",
  adapter: "scripted", model: "stand-in", prompt: "a loaf", seed: 7,
  estimate: 900000, cost: 800000, file: "files/a/shot-1.mp4",
  state: "made", madeAt: "2026-12-07T09:00:00Z", ...more });
const act = (n: number, more = {}) => ({ client: C, piece: uid(1),
  pass: "grade-pass", n, act: "grade", engine: "blender", device: "cpu-a",
  machineMs: 3_600_000, file: "files/a/graded.mp4", outcome: "done",
  at: "2026-12-07T10:00:00Z", ...more });
const price = { client: C, period: "2026-12-01-31d", service: "content",
  priceForPeriod: "1500.00", tier: "growth",
  writtenAt: "2026-12-07T09:00:00Z" };

/** The records of the generated film path, on any Store. */
export function recordsContract(make: () => Promise<MarketingStore>) {
  describe("records contract", () => {
    it("claims a ledger key once, across two ledgers", async () => {
      const s = await make();
      const a = marketingStoreLedger(s);
      const b = marketingStoreLedger(s);
      const got = await Promise.all([
        a.claim(C, "Key:A", "s", "post"), b.claim(C, "Key:A", "s", "post")]);
      expect(got.filter((x) => x.claimed)).toHaveLength(1);
      await a.put(C, "Key:A", { shape: "s", op: "post",
        steps: { box: "1" }, outcome: { ok: true, value: {} } });
      expect(await b.get(C, "Key:A")).toMatchObject({
        steps: { box: "1" }, outcome: { ok: true } });
    });
    it("leases a key to one holder; a lapsed lease is taken over",
      async () => {
        const s = await make();
        const a = marketingStoreLedger(s);
        const b = marketingStoreLedger(s);
        const e = (owner: string, until: number) => ({ shape: "s",
          op: "post", steps: {}, owner, until });
        const got = await Promise.all([
          a.lease(C, "Key:L", e("one", 1000), 0),
          b.lease(C, "Key:L", e("two", 1000), 0)]);
        expect(got.filter((x) => x.mine)).toHaveLength(1);
        const winner = got.find((x) => x.mine)!.entry.owner!;
        const loser = winner === "one" ? "two" : "one";
        await a.put(C, "Key:L", { shape: "s", op: "post",
          steps: { box: "7" }, owner: winner, until: 1000 });
        expect((await b.lease(C, "Key:L", e(loser, 5000), 500)).mine)
          .toBe(false);
        const took = await b.lease(C, "Key:L", e(loser, 5000), 1000);
        expect(took.mine).toBe(true);
        expect(took.entry).toMatchObject({ owner: loser, until: 5000,
          steps: { box: "7" } });
        expect(await a.get(C, "Key:L")).toMatchObject({ owner: loser,
          until: 5000, steps: { box: "7" } });
        await b.put(C, "Key:L", { shape: "s", op: "post", steps:
          { box: "7" }, outcome: { ok: true, value: {} } });
        const after = await a.lease(C, "Key:L", e(winner, 9000), 99_999);
        expect(after.mine).toBe(false);
        expect(after.entry.outcome).toMatchObject({ ok: true });
      });
    it("keeps attempts, acts and prices", async () => {
      const s = await make();
      await s.create(C, "piece", fx("piece", C, { id: uid(1) }));
      await marketingRecordAttempt(s, at(1));
      const redo = at(2, { replaces: 1, reason: "soft focus" });
      expect((await marketingRecordAttempt(s, redo)).ok).toBe(true);
      expect((await marketingAttemptsOf(s, C, uid(1)))
        .map((x) => x.replacedBy)).toEqual([2, undefined]);
      expect((await marketingRedoShare(s, C)).redoes).toBe(1);
      expect((await marketingRecordAct(s, act(1))).ok).toBe(true);
      expect((await marketingRecordAct(s, act(1))).ok).toBe(false);
      expect(await marketingActsOf(s, C, uid(1))).toHaveLength(1);
      await s.transaction(C, (tx) => marketingWriteServicePrice(tx, price));
      expect(await marketingServicePrices(s, C,
        "2026-12-01-31d")).toHaveLength(1);
      const c = await marketingPieceCost(s, C, uid(1), { "cpu-a": 500000 });
      expect(c.total).toBe(2_100_000);
    });
  });
}
