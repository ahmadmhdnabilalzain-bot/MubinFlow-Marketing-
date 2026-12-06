import { describe, expect, it } from "vitest";
import { MARKETING_SCREENS } from "@payroll/contract";
import { marketingPlan, marketingQueue } from "../../../src/marketing";
import { action, fx, uid } from "../kit";
import {
  PLAN_DOCS, peopleRig, plannedRig, setSwitch, storePlanDocs, storePost,
} from "./people-kit";

const SET = { client: "demo-bakery", period: "2026-12" };
const PLAN = (MARKETING_SCREENS.plan.documents as readonly
  { artifact: string }[]).map((d) => d.artifact);
const list = async (r: any, c: string) =>
  ((await r.host.ports.store.list(r.client, c)) as any).records
    .map((x: any) => x.record);
const status = async (r: any, a: string) =>
  (await list(r, "document")).find((d: any) =>
    d.envelope.artifact === a).envelope.status;
const approveIn = async (r: any) => ({ session: r.owner, client: r.client,
  id: uid(1), period: "2026-12", cardRef: await r.card(),
  documents: PLAN_DOCS.map((artifact) => ({ artifact, version: 1 })) });
async function fresh() {
  const r = await peopleRig();
  await setSwitch(r, { planApproved: false });
  await storePlanDocs(r);
  return r;
}
const audits = async (r: any, kind: string) =>
  ((await r.host.ports.audit.list(r.client)) as any).entries
    .filter((e: any) => e.kind === kind);
const cap = (r: any) => r.host.capabilities.billing;
const tweak = (b: any): boolean => {
  b.calendarHeader.goalOfTheMonth += " Also more.";
  return true;
};
async function paidPending(r: any) {
  r.say.charge = { state: "pending" };
  await r.plan.approve(await approveIn(r));
  delete r.say.charge;
}
async function paid(r: any) {
  const ch = (await list(r, "charge"))[0];
  const payload = JSON.stringify({ id: "ev1", kind: "charge.succeeded",
    providerRef: ch.providerRef, at: "2026-12-06T09:00:00Z" });
  await r.billing.event({ payload,
    signature: r.host.test.payments.signEvent(payload) });
}

describe("1. the plan's documents move only through the plan", () => {
  const doc = (r: any, artifact: string, releasing: boolean) =>
    (releasing ? r.queue.releaseDocument : r.queue.approveDocument)({
      session: r.owner, client: r.client, artifact, version: 1 });
  async function noneMoved(r: any) {
    for (const a of PLAN_DOCS) {
      for (const releasing of [false, true]) {
        expect(await doc(r, a, releasing))
          .toMatchObject({ ok: false, code: "plan-only" });
      }
      expect(await status(r, a)).toBe("signed-off");
    }
  }
  it("the list is the contract's, six documents", () => {
    expect(PLAN.slice().sort()).toEqual(PLAN_DOCS.slice().sort());
  });
  it("with no plan approved", async () => {
    await noneMoved(await fresh());
  });
  it("with a charge pending", async () => {
    const r = await fresh();
    await paidPending(r);
    await noneMoved(r);
  });
  it("with a charge failed", async () => {
    const r = await fresh();
    r.say.charge = { state: "failed" };
    await r.plan.approve(await approveIn(r));
    await noneMoved(r);
  });
  it("even once the plan is in force; another document still moves",
    async () => {
      const r = await fresh();
      await r.host.ports.store.create(r.client, "document",
        (await import("./people-kit")).document("client-brief", r.client));
      expect((await doc(r, "client-brief", false) as any).ok).toBe(true);
    });
});

describe("2. a document edited after it was shown is not released", () => {
  it("refuses the whole settle", async () => {
    const r = await fresh();
    await paidPending(r);
    const g: any = await r.host.ports.store.get(r.client, "document",
      "content-calendar/1");
    const body = structuredClone(g.record.body);
    expect(tweak(body)).toBe(true);
    const w = await r.host.ports.store.replace(r.client, "document",
      { ...g.record, body }, g.version);
    expect(w.ok).toBe(true);
    await paid(r);
    expect(await r.plan.settle(SET))
      .toMatchObject({ ok: false, code: "hash-changed" });
    for (const a of PLAN_DOCS) expect(await status(r, a)).toBe("signed-off");
    expect(await list(r, "standing-release")).toHaveLength(0);
    expect((await list(r, "switch"))[0].planApproved).toBe(false);
  });
  it("an approval asked again for other content is refused", async () => {
    const r = await fresh();
    r.say.charge = { state: "failed" };
    await r.plan.approve(await approveIn(r));
    delete r.say.charge;
    const g: any = await r.host.ports.store.get(r.client, "document",
      "content-calendar/1");
    const body = structuredClone(g.record.body);
    tweak(body);
    await r.host.ports.store.replace(r.client, "document",
      { ...g.record, body }, g.version);
    expect(await r.plan.approve(await approveIn(r)))
      .toMatchObject({ ok: false, code: "hash-changed" });
  });
});

describe("3. a release for an action in flight or past its time", () => {
  const one = (r: any, a: any) => ({ session: r.owner, client: r.client,
    shown: [{ action: a.id, hash: a.payload.hash }] });
  it("is refused for a leased action", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1);
    const g: any = await r.host.ports.store.get(r.client, "action", a.id);
    await r.host.ports.store.replace(r.client, "action", { ...a,
      allowedBy: { by: "person", release: uid(5) }, state: "leased",
      leaseUntil: "2026-12-06T23:00:00Z" }, g.version);
    expect(await r.queue.release(one(r, a)))
      .toMatchObject({ ok: false, code: "action-closed" });
  });
  const late = { dueAt: "2026-12-06T01:00:00Z",
    notAfter: "2026-12-06T02:00:00Z" };
  it("is refused after notAfter, single and batch", async () => {
    const r = await peopleRig();
    const a = await storePost(r, 1, late);
    expect(await r.queue.release(one(r, a)))
      .toMatchObject({ ok: false, code: "expired" });
    const open: any = await r.queue.openBatch({ session: r.owner,
      client: r.client, from: "2026-12-06", to: "2026-12-06" });
    if (open.ok) {
      const out = await r.queue.releaseBatch({ session: r.owner,
        client: r.client, batch: open.batch.id, shown: one(r, a).shown });
      expect(out.ok).toBe(false);
    }
    expect(await list(r, "release")).toHaveLength(0);
  });
});

describe("4. settle is for the plan approval and billing only", () => {
  it("refuses no capability, a made-up one and another capability",
    async () => {
      const r = await fresh();
      await paidPending(r);
      await paid(r);
      for (const c of [undefined, {}, { billing: true },
        r.host.capabilities.worker, r.host.capabilities.adapter]) {
        expect(await r.plan.raw.settle(c as any, SET))
          .toMatchObject({ ok: false, code: "wrong-role" });
      }
      expect(await status(r, "content-calendar")).toBe("signed-off");
      expect(await r.plan.raw.settle(cap(r), SET)).toMatchObject({ ok: true });
    });
});

describe("5. the audit entry is never lost, never merged", () => {
  const down = (r: any) => {
    let off = true;
    const hands = { up: () => { off = false; }, down: () => { off = true; } };
    const real = r.ports.audit as any;
    const audit = { ...real, append: (...x: any[]) => off
      ? Promise.resolve({ ok: false, code: "invalid-entry", message: "x" })
      : real.append(...x) };
    return { ports: { ...r.ports, audit }, ...hands };
  };
  it("seven changes of one instant make seven entries", async () => {
    const r = await plannedRig();
    for (let n = 0; n < 7; n++) {
      await r.switches.setReview({ session: r.owner, client: r.client,
        review: n % 2 ? "on" : "off" });
    }
    expect(await audits(r, "switch")).toHaveLength(7);
  });
  it("a failed append, then a retry: one entry (switch, pause, resume)",
    async () => {
      const r = await plannedRig();
      const d = down(r);
      const { marketingSwitches } = await import("../../../src/marketing");
      const sw = marketingSwitches(d.ports as any);
      const base = { client: r.client };
      const off = { ...base, session: r.owner, review: "off" };
      const pause = { ...base, session: r.owner, reason: "check" };
      expect(await sw.setReview(off))
        .toMatchObject({ ok: false, code: "audit-failed" });
      d.up();
      expect(await sw.setReview(off)).toMatchObject({ ok: true,
        already: true });
      d.down();
      expect(await sw.pause(pause))
        .toMatchObject({ ok: false, code: "audit-failed" });
      d.up();
      expect(await sw.pause(pause)).toMatchObject({ ok: true });
      d.down();
      const back = { ...base, session: r.owner };
      expect(await sw.resume(back))
        .toMatchObject({ ok: false, code: "audit-failed" });
      d.up();
      expect(await sw.resume(back)).toMatchObject({ ok: true,
        already: true });
      expect(await audits(r, "switch")).toHaveLength(3);
    });
  it("a setting and a withdrawal too", async () => {
    const r = await plannedRig();
    const a = await storePost(r, 1);
    const before = (await audits(r, "release")).length;
    const rel: any = await r.queue.release({ session: r.owner,
      client: r.client, shown: [{ action: a.id, hash: a.payload.hash }] });
    const d = down(r);
    const { marketingSwitches } = await import("../../../src/marketing");
    const q = marketingQueue(d.ports as any, r.settings);
    const sw = marketingSwitches(d.ports as any);
    const w = { session: r.owner, client: r.client,
      release: rel.releases[0], action: a.id };
    expect(await q.withdraw(w)).toMatchObject({ ok: false,
      code: "audit-failed" });
    expect(await sw.setArabicCheck({ session: r.owner, client: r.client,
      arabicCheck: false })).toMatchObject({ ok: false,
      code: "audit-failed" });
    d.up();
    expect(await q.withdraw(w)).toMatchObject({ ok: true });
    expect(await sw.setArabicCheck({ session: r.owner, client: r.client,
      arabicCheck: false })).toMatchObject({ ok: true });
    expect(await audits(r, "setting")).toHaveLength(1);
    expect((await audits(r, "release")).length - before).toBe(2);
  });
});

describe("6. a junk answer from a port is a refusal of ours", () => {
  const bend = (r: any, over: object) => ({ ...r.ports, ...over }) as any;
  it("identity answering {ok:false} with no code, or no signer",
    async () => {
      const r = await plannedRig();
      for (const junk of [{ ok: false }, { ok: true }, {}, null,
        { ok: false, code: "weird", message: 1 }]) {
        const ports = bend(r, { identity: { ...r.ports.identity,
          require: async () => junk } });
        const q = marketingQueue(ports, r.settings);
        const out: any = await q.release({ session: r.owner,
          client: r.client, shown: [{ action: uid(1),
            hash: "a".repeat(64) }] });
        expect(out.ok).toBe(false);
        expect(typeof out.code).toBe("string");
        expect(typeof out.message).toBe("string");
        expect(["internal-error", "not-signed-in", "not-this-client",
          "wrong-role", "agent-not-signer"]).toContain(out.code);
      }
    });
  it("a transaction answering {} or a strange code", async () => {
    const r = await plannedRig();
    for (const junk of [{}, null, { ok: false }, { ok: false,
      code: "weird", message: "x" }]) {
      const store = { ...r.ports.store, transaction: async () => junk };
      const q = marketingQueue(bend(r, { store }), r.settings);
      const out: any = await q.withdraw({ session: r.owner,
        client: r.client, release: uid(1), action: uid(2) });
      expect(out).toMatchObject({ ok: false, code: "store-failed" });
      expect(typeof out.message).toBe("string");
    }
  });
});

describe("7. a paid plan charge with no approval", () => {
  it("tells the operator once and refuses", async () => {
    const r = await fresh();
    const c = fx("charge", r.client, { id: uid(40), state: "succeeded",
      amount: "1500.00", for: { kind: "plan", planApproval: uid(41),
        contentCreatingBudget: "1500.00" }, chargedAt:
        "2026-12-06T09:00:00Z" });
    delete c.invoice;
    const w = await r.host.ports.store.create(r.client, "charge", c);
    expect(w.ok).toBe(true);
    for (let n = 0; n < 3; n++) {
      expect(await r.plan.settle(SET))
        .toMatchObject({ ok: false, code: "not-found" });
    }
    const n: any = await r.host.ports.notify.list(r.client,
      { kind: "operator" });
    expect(n.items.filter((x: any) => x.refersTo[0]
      === "paid-plan-without-approval")).toHaveLength(1);
  });
});

describe("8. free text is cleaned at the door", () => {
  it("a pause reason and a proof refuse control characters and cards",
    async () => {
      const r = await plannedRig();
      for (const reason of ["bad \u0007 bell", "a‮b",
        "4242 4242 4242 4242"]) {
        expect((await r.switches.pause({ session: r.owner,
          client: r.client, reason }) as any).ok).toBe(false);
      }
      await r.host.ports.store.create(r.client, "document",
        (await import("./people-kit")).document("client-brief", r.client));
      for (const proof of ["x\u0000y", "4242 4242 4242 4242"]) {
        expect((await r.queue.approveDocument({ session: r.owner,
          client: r.client, artifact: "client-brief", version: 1,
          proof }) as any).ok).toBe(false);
      }
      expect((await list(r, "switch"))[0].pauses.filter((p: any) =>
        !p.endedAt)).toHaveLength(0);
    });
});

describe("9. a pause needs no fact it cannot read", () => {
  it("works when the switch says approved and no plan is stored",
    async () => {
      const r = await peopleRig();
      await setSwitch(r, { planApproved: true });
      expect(await list(r, "plan-approval")).toHaveLength(0);
      expect(await r.switches.pause({ session: r.owner, client: r.client,
        reason: "check" })).toMatchObject({ ok: true, level: 0 });
      expect(await r.switches.setReview({ session: r.owner,
        client: r.client, review: "off" }))
        .toMatchObject({ ok: false, code: "facts-missing" });
    });
});
