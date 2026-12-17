import { describe, expect, it } from "vitest";
import {
  marketingActsOf, marketingAttemptsOf, marketingCostShown,
  marketingMarkLooked, marketingObservedCost, marketingPieceCost,
  marketingRecordAct, marketingRecordAttempt, marketingRedoShare,
  marketingServicePrices, marketingStoreLedger, marketingWriteServicePrice,
} from "../../../src/marketing";
import { addPiece, fx, rig, uid } from "./kit";
import { recordsContract } from "../contracts/records";
import { marketingMemoryHost } from "../../../src/marketing";

recordsContract(async () => marketingMemoryHost().ports.store);

const at = (r: any, n: number, more = {}) => ({ client: r.client,
  piece: uid(1), plan: uid(70), asset: "shot-1", attempt: n,
  kind: "video", adapter: "scripted", model: "stand-in", prompt: "a loaf",
  seed: 7, estimate: 900000, cost: 800000, file: "files/a/shot-1.mp4",
  state: "made", madeAt: "2026-12-07T09:00:00Z", ...more });
const act = (r: any, n: number, more = {}) => ({ client: r.client,
  piece: uid(1), pass: "grade-pass", n, act: "grade", engine: "blender",
  device: "cpu-a", machineMs: 3_600_000, file: "files/a/graded.mp4",
  outcome: "done", at: "2026-12-07T10:00:00Z", ...more });
const store = (r: any) => r.host.ports.store;

describe("connector ledger in the store", () => {
  it("claims a key once and keeps puts", async () => {
    const r = await rig();
    const l = marketingStoreLedger(store(r), () => "2026-12-07T09:00:00Z");
    const a = await l.claim(r.client, "Key:ABC", "s1", "post");
    const b = await l.claim(r.client, "Key:ABC", "s1", "post");
    expect(a.claimed).toBe(true);
    expect(b.claimed).toBe(false);
    await l.put(r.client, "Key:ABC", { shape: "s1", op: "post",
      steps: { box: "c1" }, outcome: { ok: true, value: { id: "p1" } } });
    expect(await l.get(r.client, "Key:ABC")).toMatchObject({
      steps: { box: "c1" }, outcome: { ok: true } });
    expect(await l.get(r.client, "nope")).toBeUndefined();
  });
  it("one of many at once wins the claim", async () => {
    const r = await rig();
    const l = marketingStoreLedger(store(r));
    const all = await Promise.all([1, 2, 3, 4].map(
      () => l.claim(r.client, "k", "s", "op")));
    expect(all.filter((x) => x.claimed)).toHaveLength(1);
  });
});

describe("media attempts", () => {
  it("keeps a redo and marks what it replaced", async () => {
    const r = await rig();
    expect((await marketingRecordAttempt(store(r), at(r, 1))).ok).toBe(true);
    const redo = at(r, 2, { replaces: 1, reason: "the hand was wrong" });
    expect((await marketingRecordAttempt(store(r), redo)).ok).toBe(true);
    const list = await marketingAttemptsOf(store(r), r.client, uid(1));
    expect(list.map((x) => x.replacedBy)).toEqual([2, undefined]);
    expect(await marketingRedoShare(store(r), r.client)).toEqual(
      { attempts: 2, redoes: 1, percent: 50 });
  });
  it("refuses a redo without a reason, a replaced one, a lone retry",
    async () => {
      const r = await rig();
      await marketingRecordAttempt(store(r), at(r, 1));
      const bad = await marketingRecordAttempt(store(r), at(r, 2));
      expect(bad.ok).toBe(false);
      const ok = at(r, 2, { replaces: 1, reason: "soft focus" });
      await marketingRecordAttempt(store(r), ok);
      const again = await marketingRecordAttempt(store(r),
        at(r, 3, { replaces: 1, reason: "again" }));
      expect(again).toMatchObject({ ok: false, code: "exists" });
      const none = await marketingRecordAttempt(store(r),
        at(r, 9, { replaces: 8, reason: "x" }));
      expect(none).toMatchObject({ ok: false, code: "not-found" });
    });
  it("records the viewer's word once", async () => {
    const r = await rig();
    await marketingRecordAttempt(store(r), at(r, 1));
    const k = { client: r.client, piece: uid(1), asset: "shot-1",
      attempt: 1 };
    expect((await marketingMarkLooked(store(r), k, "usable")).ok).toBe(true);
    expect((await marketingMarkLooked(store(r), k, "not-usable")).ok)
      .toBe(false);
  });
});

describe("finishing acts and service prices", () => {
  it("keeps an act; a draft is never a deliverable", async () => {
    const r = await rig();
    expect((await marketingRecordAct(store(r), act(r, 1))).ok).toBe(true);
    expect((await marketingRecordAct(store(r), act(r, 1))).ok).toBe(false);
    const d = await marketingRecordAct(store(r), act(r, 2,
      { pass: "video-deliverable", engine: "draft", act: "export" }));
    expect(d.ok).toBe(false);
    expect(await marketingActsOf(store(r), r.client, uid(1)))
      .toHaveLength(1);
  });
  it("writes a price inside a transaction, once", async () => {
    const r = await rig();
    const p = { client: r.client, period: "2026-12-01-31d", service: "content",
      priceForPeriod: "1500.00", tier: "growth",
      writtenAt: "2026-12-07T09:00:00Z" };
    const w: any = await store(r).transaction(r.client,
      (tx: any) => marketingWriteServicePrice(tx, p));
    expect(w).toMatchObject({ ok: true, changed: true });
    const s: any = await marketingWriteServicePrice(store(r), p);
    expect(s.changed).toBe(false);
    await marketingWriteServicePrice(store(r), { ...p, tier: "scale",
      priceForPeriod: "2500.00" });
    const l = await marketingServicePrices(store(r), r.client,
      "2026-12-01-31d");
    expect(l).toMatchObject([{ tier: "scale", priceForPeriod: "2500.00" }]);
  });
});

async function finished(r: any, n: number) {
  await addPiece(r, n, { kind: "short-video", state: "approved" });
  await marketingRecordAttempt(store(r), at(r, 1, { piece: uid(n),
    asset: `shot-${n}` }));
  await marketingRecordAct(store(r), act(r, 1, { piece: uid(n) }));
  const e = fx("cost-entry", r.client, { id: uid(500 + n),
    piece: uid(n), source: { type: "run", id: uid(600 + n) },
    cost: 100000, rate: { aedPerUsd: "3.67", date: "2026-12-07",
      source: "demo" }, costAed: "0.37" });
  const w = await store(r).create(r.client, "cost-entry", e);
  if (!w.ok) throw new Error(w.message);
}

describe("the cost of a finished piece", () => {
  it("adds generation, finishing and agents", async () => {
    const r = await rig();
    await finished(r, 1);
    const c = await marketingPieceCost(store(r), r.client, uid(1),
      { "cpu-a": 500000 });
    expect(c.byCraft).toEqual({ generation: 800000, finishing: 500000,
      agents: 100000, other: 0 });
    expect(c.total).toBe(1400000);
    const n = await marketingPieceCost(store(r), r.client, uid(1));
    expect(n.unrated).toEqual(["cpu-a"]);
  });
  it("replaces the setting only from five finished pieces", async () => {
    const r = await rig();
    for (const n of [1, 2, 3, 4]) await finished(r, n);
    const rates = { "cpu-a": 500000 };
    const four = await marketingObservedCost(store(r), "short-video",
      rates, [r.client]);
    expect(four).toMatchObject({ finished: 4, replaces: false,
      perPiece: 1400000 });
    const table: any = fx("cost-table", r.client);
    table.rows = [{ kind: "short-video", per: "piece", defaultLength: 1,
      typicalCost: 3000000, asOf: "2026-12-01", source: "demo" }];
    expect(marketingCostShown(table, [four])[0]).toMatchObject({
      used: "setting", value: 3000000, observed: { finished: 4 } });
    await finished(r, 5);
    const five = await marketingObservedCost(store(r), "short-video",
      rates, [r.client]);
    expect(marketingCostShown(table, [five])[0]).toMatchObject({
      used: "observed", value: 1400000, setting: 3000000 });
  });
});
