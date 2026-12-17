import { describe, expect, it } from "vitest";
import { addJob, addPiece, fx, rig, uid, OPERATOR } from "./kit";

const cost = (r: any, over = {}) => ({ client: r.client,
  source: { type: "job", id: uid(900) }, provider: "higgsfield",
  cost: 250000, piece: uid(1), ...over });

describe("meter: cost entries", () => {
  it("records a cost in dirhams from the day's rate", async () => {
    const r = await rig();
    await addPiece(r, 1);
    await addJob(r, 900, uid(1));
    const a: any = await r.meter.recordCost(cost(r));
    expect(a).toMatchObject({ ok: true, already: false });
    expect(a.entry).toMatchObject({ costAed: "0.92", cost: 250000,
      piece: uid(1), client: r.client });
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries).toHaveLength(1);
  });
  it("counts the same source once", async () => {
    const r = await rig();
    await addPiece(r, 1);
    await addJob(r, 900, uid(1));
    await r.meter.recordCost(cost(r));
    const b: any = await r.meter.recordCost(cost(r));
    expect(b).toMatchObject({ ok: true, already: true });
    const l: any = await r.host.ports.store.list(r.client, "cost-entry");
    expect(l.records).toHaveLength(1);
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries).toHaveLength(1);
  });
  it("refuses another client's piece or job", async () => {
    const r = await rig();
    await addPiece(r, 1, {}, "demo-cafe");
    await addJob(r, 900, uid(1), {}, "demo-cafe");
    expect(await r.meter.recordCost(cost(r))).toMatchObject(
      { ok: false, code: "not-owned" });
    await addPiece(r, 2);
    expect(await r.meter.recordCost(cost(r,
      { source: { type: "run", id: uid(77) }, piece: uid(2) })))
      .toMatchObject({ ok: false, code: "not-owned" });
    const l: any = await r.host.ports.store.list(r.client, "cost-entry");
    expect(l.records).toHaveLength(0);
  });
  it("refuses a job of another piece, and a bad source", async () => {
    const r = await rig();
    await addPiece(r, 1);
    await addPiece(r, 2);
    await addJob(r, 900, uid(1));
    expect(await r.meter.recordCost(cost(r, { piece: uid(2) })))
      .toMatchObject({ ok: false, code: "not-owned" });
    expect(await r.meter.recordCost(cost(r, { cost: -1 })))
      .toMatchObject({ ok: false, code: "bad-input" });
    expect(await r.meter.recordCost(cost(r,
      { source: { type: "viewer", id: "x" } })))
      .toMatchObject({ ok: false, code: "bad-input" });
  });
  it("takes a platform fee with no piece", async () => {
    const r = await rig();
    const a: any = await r.meter.recordCost({ client: r.client,
      source: { type: "platform-fee", id: uid(55) }, provider: "meta",
      cost: 1_000_000 });
    expect(a).toMatchObject({ ok: true });
    expect(a.entry.costAed).toBe("3.67");
    expect(a.entry.piece).toBeUndefined();
  });
});

describe("meter: the order of a cost (LEDGER 4lt)", () => {
  it("keeps the order and the kind on the entry", async () => {
    const r = await rig();
    const a: any = await r.meter.recordCost({ client: r.client,
      source: { type: "platform-fee", id: uid(56) }, provider: "meta",
      cost: 1_000_000, order: `${r.client}-2026-12-01-31d`, kind: "hosting" });
    expect(a.entry).toMatchObject({ order: `${r.client}-2026-12-01-31d`,
      kind: "hosting" });
    const l: any = await r.host.ports.store.list(r.client, "cost-entry");
    expect(l.records[0].record.order).toBe(`${r.client}-2026-12-01-31d`);
  });
  it("leaves a cost with no order unassigned, not refused", async () => {
    const r = await rig();
    const a: any = await r.meter.recordCost({ client: r.client,
      source: { type: "platform-fee", id: uid(57) }, provider: "meta",
      cost: 1_000_000 });
    expect(a.ok).toBe(true);
    expect(a.entry.order).toBeUndefined();
  });
  it("refuses a bad order id and a kind not known", async () => {
    const r = await rig();
    const base = { client: r.client, provider: "meta", cost: 1_000_000,
      source: { type: "platform-fee", id: uid(58) } };
    expect(await r.meter.recordCost({ ...base, order: "Not An Order" }))
      .toMatchObject({ ok: false, code: "bad-input" });
    expect(await r.meter.recordCost({ ...base, kind: "sweets" }))
      .toMatchObject({ ok: false, code: "bad-input" });
  });
  it("refuses a second record of a source under another order",
    async () => {
      const r = await rig();
      const base = { client: r.client, provider: "meta", cost: 1_000_000,
        source: { type: "platform-fee", id: uid(59) } };
      await r.meter.recordCost({ ...base, order: "acme-site" });
      expect(await r.meter.recordCost({ ...base, order: "bolt-site" }))
        .toMatchObject({ ok: false, code: "conflict" });
    });
});

describe("meter: settlement", () => {
  async function settled() {
    const r = await rig();
    await addPiece(r, 1, { price: "19.84" });
    await addJob(r, 900, uid(1), { state: "rejected" });
    await addJob(r, 901, uid(1), { state: "accepted", attempt: 2 });
    for (const [id, c] of [[900, 333333], [901, 333334], [902, 1]] as
      [number, number][]) {
      await r.meter.recordCost(cost(r, { cost: c,
        source: { type: id === 902 ? "viewer" : "job", id: uid(id) } }));
    }
    return r;
  }
  it("settles to the fil what the entries sum to", async () => {
    const r = await settled();
    const s: any = await r.meter.settle({ client: r.client, piece: uid(1) });
    expect(s).toMatchObject({ ok: true, already: false });
    const l: any = await r.host.ports.store.list(r.client, "cost-entry");
    const fils = l.records.reduce((a: number, x: any) =>
      a + Number(x.record.costAed.replace(".", "")), 0);
    expect(s.settlement.actualCost.replace(".", "")).toBe(String(fils));
    expect(s.settlement.margin).toBe("17.40");
    const p: any = await r.host.ports.store.get(r.client, "piece", uid(1));
    expect(p.record.state).toBe("settled");
    const again: any = await r.meter.settle({ client: r.client,
      piece: uid(1) });
    expect(again).toMatchObject({ ok: true, already: true });
  });
  it("refuses a piece still being made, settles a dropped one", async () => {
    const r = await rig();
    await addPiece(r, 1, { price: "19.84" });
    await addJob(r, 900, uid(1), { state: "queued", actualCost: undefined,
      result: undefined });
    expect(await r.meter.settle({ client: r.client, piece: uid(1) }))
      .toMatchObject({ ok: false, code: "not-settleable" });
    await addPiece(r, 2, { price: "19.84", state: "dropped" });
    expect(await r.meter.settle({ client: r.client, piece: uid(2) }))
      .toMatchObject({ ok: true });
    expect(await r.meter.settle({ client: r.client, piece: uid(99) }))
      .toMatchObject({ ok: false, code: "not-owned" });
  });
});

describe("meter: position and funding", () => {
  it("reports charged, spent, reserved and left", async () => {
    const r = await rig();
    await addPiece(r, 1, { price: "19.84", state: "reserved" });
    const p: any = await r.meter.position({ client: r.client,
      period: "2026-12-01-31d" });
    expect(p.position).toMatchObject({ charged: "0.00",
      reserved: "19.84", left: "-19.84" });
  });
  it("puts funding advice in the operator's inbox and buys nothing",
    async () => {
      const r = await rig();
      await addPiece(r, 1, { state: "reserved" });
      await r.host.ports.store.create(r.client, "piece-reservation",
        fx("piece-reservation", r.client, { piece: uid(1) }));
      const a: any = await r.meter.adviseFunding({ client: r.client,
        period: "2026-12-01-31d", balances: [{ provider: "higgsfield",
          balance: 100 }] });
      expect(a.ok).toBe(true);
      expect(a.providers.map((x: any) => x.provider).sort())
        .toEqual(["higgsfield", "renderer"]);
      const inbox: any = await r.host.ports.notify.list(r.client,
        { kind: "operator" });
      expect(inbox.items.map((x: any) => x.kind))
        .toEqual(["operator-advice"]);
      expect(inbox.items[0].refersTo).toContain("funding-advice");
      expect(r.host.test.payments.effects()).toBe(0);
      const f: any = await r.host.ports.store.get(r.client,
        "provider-funding", "2026-12-01-31d");
      expect(f.record.label).toBe("advice");
    });
});
void OPERATOR;
