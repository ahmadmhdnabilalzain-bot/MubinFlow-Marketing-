import { describe, expect, it } from "vitest";
import { addJob, addPiece, rig, uid } from "./kit";

const cost = (r: any, over = {}) => ({ client: r.client,
  source: { type: "job", id: uid(900) }, provider: "higgsfield",
  cost: 250000, piece: uid(1), ...over });
const operatorItems = async (r: any) => ((await r.host.ports.notify.list(
  r.client, { kind: "operator" })) as any).items;

describe("meter: a dropped piece with a job running", () => {
  async function setup() {
    const r = await rig();
    await addPiece(r, 1, { price: "19.84", state: "dropped" });
    await addJob(r, 900, uid(1), { state: "running", actualCost: undefined,
      result: undefined });
    return r;
  }
  it("is not settled while the job runs", async () => {
    const r = await setup();
    expect(await r.meter.settle({ client: r.client, piece: uid(1) }))
      .toMatchObject({ ok: false, code: "not-settleable" });
    const l: any = await r.host.ports.store.list(r.client,
      "piece-settlement");
    expect(l.records).toHaveLength(0);
  });
  it("settles once the job has ended, with the cost that arrived",
    async () => {
      const r = await setup();
      const cur: any = await r.host.ports.store.get(r.client, "media-job",
        uid(900));
      await r.host.ports.store.replace(r.client, "media-job",
        { ...cur.record, state: "failed-charged", actualCost: 250000,
          result: undefined }, cur.version);
      await r.meter.recordCost(cost(r));
      const s: any = await r.meter.settle({ client: r.client,
        piece: uid(1) });
      expect(s).toMatchObject({ ok: true, already: false });
      expect(s.settlement.actualCost).toBe("0.92");
    });
});

describe("meter: a cost after settlement", () => {
  it("is stored, the settlement is made again and the operator told",
    async () => {
      const r = await rig();
      await addPiece(r, 1, { price: "19.84" });
      await addJob(r, 900, uid(1), { state: "accepted" });
      await r.meter.recordCost(cost(r));
      const first: any = await r.meter.settle({ client: r.client,
        piece: uid(1) });
      expect(first.settlement.actualCost).toBe("0.92");
      const late: any = await r.meter.recordCost(cost(r, { cost: 500000,
        source: { type: "viewer", id: uid(901) } }));
      expect(late).toMatchObject({ ok: true, already: false });
      const s: any = await r.host.ports.store.get(r.client,
        "piece-settlement", uid(1));
      expect(s.record.actualCost).toBe("2.76");
      expect(s.version).toBe(2);
      const l: any = await r.host.ports.store.list(r.client, "cost-entry");
      expect(l.records).toHaveLength(2);
      expect((await operatorItems(r))[0].refersTo)
        .toContain("cost-after-settlement");
    });
});

describe("meter: replay and ownership of a cost", () => {
  it("refuses a replay that says something else", async () => {
    const r = await rig();
    await addPiece(r, 1);
    await addJob(r, 900, uid(1));
    await r.meter.recordCost(cost(r));
    expect(await r.meter.recordCost(cost(r, { cost: 999 })))
      .toMatchObject({ ok: false, code: "conflict" });
    expect(await r.meter.recordCost(cost(r, { provider: "other" })))
      .toMatchObject({ ok: false, code: "conflict" });
    expect(await r.meter.recordCost(cost(r))).toMatchObject(
      { ok: true, already: true });
  });
  it("checks the piece for every source type, and the client",
    async () => {
      const r = await rig();
      await addPiece(r, 1, {}, "demo-cafe");
      expect(await r.meter.recordCost(cost(r, { source:
        { type: "viewer", id: uid(5) } }))).toMatchObject(
        { ok: false, code: "not-owned" });
      expect(await r.meter.recordCost({ ...cost(r), client: "nobody-here",
        piece: undefined, source: { type: "viewer", id: uid(5) } }))
        .toMatchObject({ ok: false, code: "not-owned" });
    });
  it("stores one entry when the same source arrives at once", async () => {
    const r = await rig();
    await addPiece(r, 1);
    await addJob(r, 900, uid(1));
    const all: any[] = await Promise.all([1, 2, 3].map(
      () => r.meter.recordCost(cost(r))));
    expect(all.every((x) => x.ok)).toBe(true);
    expect(all.filter((x) => !x.already)).toHaveLength(1);
    const l: any = await r.host.ports.store.list(r.client, "cost-entry");
    expect(l.records).toHaveLength(1);
  });
});

describe("meter: a dropped piece the client paid for", () => {
  it("is owed to the client, not spent, and left does not fall",
    async () => {
      const r = await rig();
      const owner = r.owner;
      const a: any = await r.billing.approvePlan({ session: owner,
        client: r.client, id: uid(1), period: "2026-12-01-31d",
        cardRef: await r.card(), standingReleases: [],
        documents: [{ artifact: "budget-allocation", version: 1 }] });
      expect(a.ok).toBe(true);
      await addPiece(r, 2, { price: "19.84", state: "reserved" });
      await addPiece(r, 3, { price: "30.00", state: "dropped" });
      const p: any = await r.meter.position({ client: r.client,
        period: "2026-12-01-31d" });
      expect(p.position).toMatchObject({ charged: "1500.00",
        reserved: "19.84", spent: "0.00", owed: "30.00",
        left: "1480.16" });
      expect(await r.meter.settle({ client: r.client, piece: uid(3) }))
        .toMatchObject({ ok: true });
      const q: any = await r.meter.position({ client: r.client,
        period: "2026-12-01-31d" });
      expect(q.position).toMatchObject({ spent: "0.00", owed: "30.00",
        left: "1480.16" });
      const items = await operatorItems(r);
      expect(items.some((x: any) => x.refersTo.includes("piece-dropped")))
        .toBe(true);
    });
});
