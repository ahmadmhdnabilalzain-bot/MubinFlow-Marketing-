import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { addJob, addPiece, fx, rig, uid } from "./kit";

const CARD = "4111111111111111";
const FORMS = [
  [...CARD].join("​"), `﻿${CARD}`, "4111 1111 1111 1111",
  "4111     1111     1111     1111", "4111 – 1111 — 1111 − 1111",
  "4111·1111·1111·1111", "4111،1111،1111،1111",
  "4111\t1111\n1111\r\n1111", "4111 1111 1111 1111",
  "4111­1111­1111­1111", "4111 ​ 1111 ​ 1111 1111",
  "٤١١١​١١١١​١١١١​١١١١", "𝟒𝟏𝟏𝟏 𝟏𝟏𝟏𝟏 𝟏𝟏𝟏𝟏 𝟏𝟏𝟏𝟏"];

async function paid() {
  const r = await rig();
  const cardRef = await r.card();
  const a: any = await r.billing.approvePlan({ session: r.owner,
    client: r.client, id: uid(1), period: "2026-12", cardRef,
    documents: [{ artifact: "budget-allocation", version: 1 }],
    standingReleases: [] });
  return { r, charge: a.charge, cardRef };
}

describe("every form a pasted card number can take", () => {
  it.each(FORMS.map((f) => [JSON.stringify(f), f]))("refuses %s",
    async (_n, bad) => {
      const { r, charge } = await paid();
      const refund = await r.billing.refund({ session: r.operator,
        client: r.client, charge: charge.id, amount: "10.00",
        reason: bad as string, creditNote: "CN-1" });
      expect(refund).toMatchObject({ ok: false,
        code: "card-number-refused" });
      const note = await r.billing.refund({ session: r.operator,
        client: r.client, charge: charge.id, amount: "10.00",
        reason: "fine", creditNote: bad as string });
      expect(note).toMatchObject({ ok: false,
        code: "card-number-refused" });
      const dump = JSON.stringify([
        await r.host.ports.audit.list(r.client),
        await r.host.ports.store.list(r.client, "charge")]);
      expect(dump).not.toMatch(/4111|٤١١١|𝟒/);
    });
  it("lets an ordinary note through", async () => {
    const { r, charge } = await paid();
    const a: any = await r.billing.refund({ session: r.operator,
      client: r.client, charge: charge.id, amount: "10.00",
      reason: "Order 123456789012 on 2026-12-06, phone +971 4 123 4567",
      creditNote: "CN-2026-0001" });
    expect(a.ok).toBe(true);
  });
});

describe("two kinds of string", () => {
  const job = (more: object) => ({ id: uid(20), step: "generate",
    component: "shot-1", kind: "video", provider: "higgsfield",
    model: "model-a", requestSheet: "files/demo-bakery/request-1.md",
    asked: { width: 1080, height: 1920, frameRate: 24,
      lengthSeconds: 5, format: "mp4" },
    rightSize: { width: 1080, height: 1920, frameRate: 30,
      lengthSeconds: 8, format: "mp4" },
    estimate: 900000, createdAt: "2026-12-06T09:30:00Z", ...more });
  const start = (r: any, j: object) => r.meter.startAttempt({
    client: r.client, piece: uid(1), step: "shot-1-gen", job: j });
  it("refuses a model that is not a model id, in any script", async () => {
    const r = await rig();
    await addPiece(r, 1);
    for (const model of ["4111 1111 1111 1111",
      "٤١١١ ١١١١ ١١١١ ١١١١", "４１１１ １１１１ １１１１ １１１１"]) {
      expect(await start(r, job({ model }))).toMatchObject(
        { ok: false, code: "bad-input" });
    }
    const l: any = await r.host.ports.store.list(r.client, "media-job");
    expect(l.records).toHaveLength(0);
  });
  it("gives free text the whole rule, and a good job through",
    async () => {
      const r = await rig();
      await addPiece(r, 1);
      for (const component of FORMS) {
        expect(await start(r, job({ component }))).toMatchObject(
          { ok: false, code: "card-number-refused" });
      }
      expect(await start(r, job({}))).toMatchObject({ ok: true });
    });
  it("refuses an owner id that is not an id, in every form", async () => {
    const { r } = await paid();
    for (const ownerUserId of ["٤١١١٤١١١٤١١١٤١١١", "４１１１４１１１４１１１４１１１",
      "4111 1111 1111 1111", "+4111111111111111"]) {
      expect(await r.billing.renewal({ client: r.client,
        period: "2026-12", daysBefore: 5, ownerUserId })).toMatchObject(
        { ok: false, code: "bad-input" });
    }
    const n: any = await r.host.ports.notify.list(r.client,
      { kind: "operator" });
    expect(JSON.stringify(n)).not.toMatch(/4111|٤١١١|４１/);
  });
});

describe("a cost racing a settlement", () => {
  const cost = (r: any, n: number, c: number) => ({ client: r.client,
    source: { type: "viewer", id: uid(500 + n) }, provider: "viewer-ai",
    cost: c, piece: uid(1) });
  async function setup() {
    const r = await rig();
    await addPiece(r, 1, { price: "19.84" });
    await addJob(r, 900, uid(1), { state: "accepted" });
    return r;
  }
  async function agrees(r: any) {
    const l: any = await r.host.ports.store.list(r.client, "cost-entry");
    const fils = l.records.reduce((a: number, x: any) => a
      + Number(x.record.costAed.replace(".", "")), 0);
    const s: any = await r.host.ports.store.get(r.client,
      "piece-settlement", uid(1));
    if (!s.ok) return true;
    return Number(s.record.actualCost.replace(".", "")) === fils;
  }
  it("settle, a late cost and another cost together keep the sums",
    async () => {
      const r = await setup();
      await r.meter.recordCost(cost(r, 0, 250000));
      const all: any[] = await Promise.all([
        r.meter.settle({ client: r.client, piece: uid(1) }),
        r.meter.recordCost(cost(r, 1, 500000)),
        r.meter.recordCost(cost(r, 2, 750000))]);
      expect(all.every((x) => x.ok)).toBe(true);
      expect(await agrees(r)).toBe(true);
      const s: any = await r.host.ports.store.get(r.client,
        "piece-settlement", uid(1));
      expect(s.record.actualCost).toBe("5.51");
    });
  it("holds for any interleaving of costs and settles", async () => {
    await fc.assert(fc.asyncProperty(
      fc.array(fc.oneof(fc.constant(-1),
        fc.integer({ min: 1, max: 3_000_000 })),
        { minLength: 1, maxLength: 8 }), async (ops) => {
        const r = await setup();
        await Promise.all(ops.map((c, n) => c < 0
          ? r.meter.settle({ client: r.client, piece: uid(1) })
          : r.meter.recordCost(cost(r, n, c))));
        expect(await agrees(r)).toBe(true);
      }), { numRuns: 40 });
  });
});

describe("a failed audit write after a late cost", () => {
  it("is completed by a retry, the entry and the notice once each",
    async () => {
      const r = await rig();
      await addPiece(r, 1, { price: "19.84" });
      await addJob(r, 900, uid(1), { state: "accepted" });
      await r.meter.settle({ client: r.client, piece: uid(1) });
      const real = r.host.ports.audit;
      let down = true;
      r.ports.audit = { ...real, append: (...a: any[]) => down
        ? Promise.resolve({ ok: false, code: "invalid-entry",
          message: "down" }) : (real.append as any)(...a) } as any;
      const c = { client: r.client, source: { type: "viewer", id: uid(7) },
        provider: "viewer-ai", cost: 500000, piece: uid(1) };
      expect(await r.meter.recordCost(c)).toMatchObject(
        { ok: false, code: "audit-failed" });
      down = false;
      const again: any = await r.meter.recordCost(c);
      expect(again).toMatchObject({ ok: true, already: true });
      await r.meter.recordCost(c);
      const id = again.entry.id;
      const trail: any = await real.list(r.client);
      expect(trail.entries.filter((e: any) => e.refersTo.includes(id)))
        .toHaveLength(1);
      const inbox: any = await r.host.ports.notify.list(r.client,
        { kind: "operator" });
      expect(inbox.items.filter((x: any) => x.refersTo.includes(id)))
        .toHaveLength(1);
    });
});

describe("the claim is the gate", () => {
  const input = (r: any, cardRef: string) => ({ session: r.owner,
    client: r.client, id: uid(1), period: "2026-12", cardRef,
    documents: [{ artifact: "budget-allocation", version: 1 }],
    standingReleases: [] });
  it("the same approval sent at once with five cards: one call, one notice",
    async () => {
      const r = await rig();
      const cards: string[] = [];
      for (let n = 0; n < 5; n++) {
        const s: any = await r.host.ports.payments.saveCard(r.client,
          { providerRef: `pm_demo_k${n}` });
        cards.push(s.cardRef);
      }
      r.host.test.payments.script(["fail"]);
      const all: any[] = await Promise.all(cards.map((c) =>
        r.billing.approvePlan(input(r, c))));
      expect(all.filter((x) => x.code === "declined")).toHaveLength(1);
      expect(all.filter((x) => x.code === "charge-pending")).toHaveLength(4);
      const n: any = await r.host.ports.notify.list(r.client,
        { kind: "user", userId: "u-owner-1", role: "client-owner" });
      expect(n.items.filter((x: any) => x.kind === "failure-notice"))
        .toHaveLength(1);
      const t: any = await r.host.ports.audit.list(r.client);
      expect(t.entries.filter((e: any) => e.kind === "charge"))
        .toHaveLength(1);
    });
});

describe("a claim that cannot be closed after a decline", () => {
  it("tells the operator, and a retry of the close is made three times",
    async () => {
      const r = await rig();
      const cardRef = await r.card();
      const real = r.host.ports.store;
      let calls = 0;
      r.ports.store = { ...real, transaction: (c: string, f: any) =>
        ++calls >= 2 ? Promise.resolve({ ok: false,
          code: "transaction-failed", message: "down" })
          : real.transaction(c, f) } as any;
      r.host.test.payments.script(["fail"]);
      const a: any = await r.billing.approvePlan({ session: r.owner,
        client: r.client, id: uid(1), period: "2026-12", cardRef,
        documents: [{ artifact: "budget-allocation", version: 1 }],
        standingReleases: [] });
      expect(a).toMatchObject({ ok: false, code: "declined" });
      expect(calls).toBe(4);
      const n: any = await real.list(r.client, "charge");
      expect(n.records.map((x: any) => x.record.state)).toEqual(["pending"]);
      const inbox: any = await r.host.ports.notify.list(r.client,
        { kind: "operator" });
      expect(inbox.items.some((x: any) =>
        x.refersTo.includes("claim-unclosed"))).toBe(true);
    });
});

void fx;
