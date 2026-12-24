import { describe, expect, it, vi } from "vitest";
import { addJob, addPiece, fx, rig, uid, OPERATOR } from "./kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const CARD = "4111 1111 1111 1111";
const ATTACKS = [`on 2026-12-06 ${CARD}`, "ref 12 4111111111111111",
  `${CARD} 2026`, "4111  1111  1111  1111", "4111 - 1111 - 1111 - 1111",
  "4111.1111.1111.1111", "4111/1111/1111/1111", "4111_1111_1111_1111",
  "4111,1111,1111,1111", "４１１１ １１１１ １１１１ １１１１",
  "٤١١١ ١١١١ ١١١١ ١١١١"];

async function paid() {
  const r = await rig();
  const cardRef = await r.card();
  const a: any = await r.billing.approvePlan({ session: r.owner,
    client: r.client, id: uid(1), period: "2026-12-01-31d", cardRef,
    documents: [{ artifact: "budget-allocation", version: 1 }],
    standingReleases: [] });
  return { r, charge: a.charge, cardRef };
}

describe("a card number in text is never stored", () => {
  it.each(ATTACKS)("refuses %s in a provider, a top-up",
    async (bad) => {
      const { r, charge, cardRef } = await paid();
      const cost = await r.meter.recordCost({ client: r.client,
        source: { type: "viewer", id: uid(9) }, provider: bad, cost: 1 });
      expect(cost).toMatchObject({ ok: false });
      const top = await r.billing.topUp({ session: r.owner,
        client: r.client, id: uid(6), period: "2026-12-01-31d", cardRef,
        reason: bad, pieces: [{ id: uid(3), item: "extra-card-name" }] });
      expect(top).toMatchObject({ ok: false, code: "card-number-refused" });
      const dump = JSON.stringify([
        (await r.host.ports.audit.list(r.client)),
        (await r.host.ports.store.list(r.client, "charge")),
        (await r.host.ports.store.list(r.client, "cost-entry")),
        (await r.host.ports.store.list(r.client, "top-up"))]);
      expect(dump).not.toContain("4111");
      expect(dump).not.toContain("１１１１");
    });
  it("reads the input once: a getter that changes its answer", async () => {
    const { r, cardRef } = await paid();
    let n = 0;
    const input = { session: r.owner, client: r.client, id: uid(6),
      period: "2026-12-01-31d", cardRef, pieces: [{ id: uid(3),
        item: "extra-card-name" }],
      get reason() { return ++n === 1 ? "fine" : CARD; } };
    const a: any = await r.billing.topUp(input);
    const l: any = await r.host.ports.store.list(r.client, "top-up");
    const text = JSON.stringify(l.records);
    expect(text).not.toContain("4111");
    expect(a.ok === true || a.code === "card-number-refused").toBe(true);
  });
  it("keeps a string with a shape to that shape, in every form",
    async () => {
      const { r, cardRef } = await paid();
      const forms = ["٤٢٤٢٤٢٤٢٤٢٤٢٤٢٤٢", "４２４２４２４２４２４２４２４２",
        "4242 4242 4242 4242", "+4242424242424242"];
      for (const num of forms) {
        expect(await r.billing.renewal({ client: r.client,
          period: "2026-12-01-31d", daysBefore: 5, ownerUserId: num }))
          .toMatchObject({ ok: false, code: "bad-input" });
        expect(await r.billing.topUp({ session: r.owner,
          client: r.client, id: uid(6), period: "2026-12-01-31d", cardRef: num,
          reason: "x", pieces: [{ id: uid(3), item: "extra-card-name" }] }))
          .toMatchObject({ ok: false, code: "bad-input" });
        expect(await r.meter.adviseFunding({ client: r.client,
          period: "2026-12-01-31d", balances: [{ provider: num,
            balance: 1 }] }))
          .toMatchObject({ ok: false, code: "bad-input" });
        expect(await r.billing.approvePlan({ session: num,
          client: r.client, id: uid(2), period: "2026-12-01-31d", cardRef,
          documents: [], standingReleases: [] })).toMatchObject(
          { ok: false });
      }
      const inbox: any = await r.host.ports.notify.list(r.client,
        { kind: "operator" });
      expect(JSON.stringify(inbox)).not.toMatch(/4242|٤٢|４２/);
    });
});

describe("a late cost and its settlement are one write", () => {
  it("keeps neither when the settlement cannot be written", async () => {
    const r = await rig();
    await addPiece(r, 1, { price: "19.84" });
    await addJob(r, 900, uid(1), { state: "accepted" });
    const cost = (id: number, c: number) => ({ client: r.client,
      source: { type: "viewer", id: uid(id) }, provider: "x", cost: c,
      piece: uid(1) });
    await r.meter.recordCost(cost(901, 250000));
    await r.meter.settle({ client: r.client, piece: uid(1) });
    const real = r.host.ports.store;
    r.ports.store = { ...real, transaction: (c: string, f: any) =>
      real.transaction(c, (tx: any) => f({ ...tx,
        replace: (cl: string, col: string, ...a: any[]) => col ===
          "piece-settlement" ? Promise.resolve({ ok: false,
            code: "invalid-record", message: "down" })
          : tx.replace(cl, col, ...a) })) } as any;
    const a: any = await r.meter.recordCost(cost(902, 750000));
    expect(a).toMatchObject({ ok: false, code: "store-failed" });
    const l: any = await real.list(r.client, "cost-entry");
    expect(l.records).toHaveLength(1);
    r.ports.store = real;
    const b: any = await r.meter.recordCost(cost(902, 750000));
    expect(b).toMatchObject({ ok: true, already: false });
    const s: any = await real.get(r.client, "piece-settlement", uid(1));
    expect(s.record.actualCost).toBe("3.67");
    const all: any = await real.list(r.client, "cost-entry");
    expect(all.records.reduce((n: number, x: any) => n
      + Number(x.record.costAed.replace(".", "")), 0)).toBe(367);
  });
});

describe("a release is used up by the write that uses it", () => {
  const job = (n: number) => ({ id: uid(n), step: "generate",
    component: "shot-1", kind: "video", provider: "higgsfield",
    model: "model-a", requestSheet: "files/demo-bakery/request-1.md",
    asked: { width: 1080, height: 1920, frameRate: 24, lengthSeconds: 5,
      format: "mp4" },
    rightSize: { width: 1080, height: 1920, frameRate: 30,
      lengthSeconds: 8, format: "mp4" },
    estimate: 900000, createdAt: "2026-12-06T09:30:00Z" });
  async function twoUsed() {
    const r = await rig();
    await addPiece(r, 1);
    await addJob(r, 10, uid(1), { attempt: 1 });
    await addJob(r, 11, uid(1), { attempt: 2 });
    return r;
  }
  // one make paid, and the ceiling too low for another without authority
  async function dear() {
    const r = await rig();
    await addPiece(r, 1, { estimate: 400000 });
    await addJob(r, 10, uid(1), { attempt: 1 });
    return r;
  }
  const start = (r: any, n: number) => r.meter.startAttempt({
    client: r.client, piece: uid(1), step: "shot-1-gen", job: job(n) });
  async function release(r: any) {
    const cur: any = await r.host.ports.store.get(r.client, "piece",
      uid(1));
    await r.host.ports.store.replace(r.client, "piece", { ...cur.record,
      operatorRelease: { release: uid(40), signedBy: OPERATOR,
        piece: uid(1), step: "shot-1-gen" } }, cur.version);
  }
  it("three starts at once on one release: one job", async () => {
    const r = await dear();
    await release(r);
    const all: any[] = await Promise.all([20, 21, 22].map((n) =>
      start(r, n)));
    expect(all.filter((x) => x.ok)).toHaveLength(1);
    expect(all.filter((x) => !x.ok).every((x) =>
      ["past-ceiling", "job-in-flight"].includes(x.code))).toBe(true);
    const l: any = await r.host.ports.store.list(r.client, "media-job");
    expect(l.records).toHaveLength(2);
    const made = l.records.map((x: any) => x.record)
      .find((j: any) => j.attempt === 2);
    expect(made).toMatchObject({ state: "queued",
      via: { release: { release: uid(40) } },
      beyondRules: ["past-ceiling"] });
    const cur: any = await r.host.ports.store.get(r.client, "media-job",
      made.id);
    await r.host.ports.store.replace(r.client, "media-job",
      { ...cur.record, state: "rejected", actualCost: 900000,
        result: "files/demo-bakery/out.mp4" }, cur.version);
    expect(await start(r, 23)).toMatchObject(
      { ok: false, code: "third-attempt" });
  });
  it("starts nothing from the check, and refuses without a release",
    async () => {
      const r = await dear();
      expect(await start(r, 20)).toMatchObject(
        { ok: false, code: "past-ceiling" });
      await release(r);
      const c: any = await r.meter.mayAttempt({ client: r.client,
        piece: uid(1), step: "shot-1-gen", callEstimate: 900000 });
      expect(c).toMatchObject({ ok: true, attemptNumber: 2 });
      const l: any = await r.host.ports.store.list(r.client, "media-job");
      expect(l.records).toHaveLength(1);
    });
  it("planted, a release starts no third job (4k)", async () => {
    const r = await twoUsed();
    await release(r);
    expect(await start(r, 20)).toMatchObject(
      { ok: false, code: "third-attempt" });
    const l: any = await r.host.ports.store.list(r.client, "media-job");
    expect(l.records).toHaveLength(2);
  });
  it("makes a first attempt a plain queued job", async () => {
    const r = await rig();
    await addPiece(r, 1);
    const a: any = await start(r, 20);
    expect(a).toMatchObject({ ok: true, attemptNumber: 1 });
    expect(a.job.via).toBeUndefined();
  });
});

describe("invoice numbers", () => {
  const top = (r: any, cardRef: string, n: number) => r.billing.topUp({
    session: r.owner, client: r.client, id: uid(n), period: "2026-12-01-31d",
    cardRef, reason: "More",
    pieces: [{ id: uid(3), item: "extra-card-name" }] });
  it("never repeats one, even at once or across clients", async () => {
    const r = await rig();
    const cardRef = await r.card();
    const first: any = await r.host.ports.store.issueInvoiceNumber(
      r.host.capabilities.billing, { issuer: "operator-own", year: 2026,
        client: "demo-cafe", charge: uid(99) });
    expect(first.invoiceNumber.number).toBe(1);
    const all: any[] = await Promise.all([6, 7, 8].map(
      (n) => top(r, cardRef, n)));
    const numbers = all.map((x) => x.charge.invoice.number).sort();
    expect(numbers).toEqual([2, 3, 4].map((n) =>
      `INV-operator-own-2026-0000${n}`));
    const again: any = await r.host.ports.store.issueInvoiceNumber(
      r.host.capabilities.billing, { issuer: "operator-own", year: 2026,
        client: r.client, charge: all[0].charge.id });
    expect(again).toMatchObject({ created: false });
  });
});
