import { describe, expect, it } from "vitest";
import { marketingPlan } from "../../../src/marketing";
import { PLAN_DOCS, peopleRig, setSwitch, storePlanDocs, document }
  from "./people-kit";
import { uid } from "./kit";

const shown = (names: readonly string[] = PLAN_DOCS) =>
  names.map((artifact) => ({ artifact, version: 1 }));
const input = async (r: any, over = {}) => ({ session: r.owner,
  client: r.client, id: uid(1), period: "2026-12", cardRef: await r.card(),
  documents: shown(), ...over });
async function fresh(more: object = {}) {
  const r = await peopleRig(more);
  await setSwitch(r, { planApproved: false });
  await storePlanDocs(r);
  return r;
}
const list = async (r: any, c: string) =>
  ((await r.host.ports.store.list(r.client, c)) as any).records
    .map((x: any) => x.record);
const status = async (r: any, a: string) => ((await r.host.ports.store
  .get(r.client, "document", `${a}/1`)) as any).record.envelope.status;
const sw = async (r: any) => ((await r.host.ports.store
  .get(r.client, "switch", r.client)) as any).record;
const SET = { client: "demo-bakery", period: "2026-12" };

describe("approving a plan", () => {
  it("charges once and releases nothing yet", async () => {
    const r = await fresh();
    const a: any = await r.plan.approve(await input(r));
    expect(a).toMatchObject({ ok: true, charged: true });
    expect(await status(r, "content-calendar")).toBe("signed-off");
    expect((await sw(r)).planApproved).toBe(false);
  });
  it("is the client owner's alone", async () => {
    const r = await fresh();
    for (const session of [r.member, r.operator]) {
      expect(await r.plan.approve(await input(r, { session })))
        .toMatchObject({ ok: false, code: "wrong-role" });
    }
    expect(await r.plan.approve(await input(r, { session: r.other })))
      .toMatchObject({ ok: false, code: "not-this-client" });
    expect(r.host.test.payments.effects()).toBe(0);
  });
  it("is refused while a listed document is not named", async () => {
    const r = await fresh();
    const out: any = await r.plan.approve(await input(r,
      { documents: shown(PLAN_DOCS.slice(0, 3)) }));
    expect(out).toMatchObject({ ok: false, code: "documents-missing" });
    expect(r.host.test.payments.effects()).toBe(0);
  });
  it("is refused for a version older than the one shown", async () => {
    const r = await fresh();
    await r.host.ports.store.create(r.client, "document", { ...document(
      "budget-allocation", r.client), envelope: { ...document(
      "budget-allocation", r.client).envelope, version: 2 } });
    expect(await r.plan.approve(await input(r)))
      .toMatchObject({ ok: false, code: "newer-version" });
    expect(r.host.test.payments.effects()).toBe(0);
  });
  it("is refused for a document that is not signed off", async () => {
    const r = await peopleRig();
    await setSwitch(r, { planApproved: false });
    await storePlanDocs(r, PLAN_DOCS.slice(1));
    const d = document("budget-allocation", r.client,
      { status: "in-review" });
    delete (d.envelope as any).signOff;
    await r.host.ports.store.create(r.client, "document", d);
    expect(await r.plan.approve(await input(r)))
      .toMatchObject({ ok: false, code: "document-not-ready" });
  });
  it("is refused for a document of another screen and a missing one",
    async () => {
      const r = await fresh();
      const odd = [...shown(), { artifact: "marketing-strategy", version: 1 }];
      expect(await r.plan.approve(await input(r, { documents: odd })))
        .toMatchObject({ ok: false, code: "not-on-screen" });
      const gone = [{ artifact: "budget-allocation", version: 5 }];
      expect(await r.plan.approve(await input(r, { documents: gone })))
        .toMatchObject({ ok: false, code: "not-found" });
    });
  it("is refused a second time in one period", async () => {
    const r = await fresh();
    await r.plan.approve(await input(r));
    const again: any = await r.plan.approve(await input(r,
      { id: uid(2) }));
    expect(again.ok).toBe(false);
    expect(r.host.test.payments.effects()).toBe(1);
  });
});

describe("settling an approved plan", () => {
  it("releases the documents and makes the standing records", async () => {
    const r = await fresh();
    await r.plan.approve(await input(r));
    const out: any = await r.plan.settle(SET);
    expect(out).toMatchObject({ ok: true, already: false });
    for (const n of PLAN_DOCS) expect(await status(r, n)).toBe("released");
    const recs = await list(r, "standing-release");
    expect(recs.map((x: any) => x.kind).sort()).toEqual(
      ["approved-message-flow", "budget-and-bid-limits",
        "budget-move-limits", "released-content-calendar"]);
    const use = await list(r, "standing-usage");
    expect(use).toHaveLength(recs.length);
    expect(use.every((u: any) => u.amountSpent === "0.00"
      && u.actionsPerDay.length === 0 && u.period === "2026-12")).toBe(true);
    expect((await sw(r))).toMatchObject({ planApproved: true, level: 1,
      changed: "plan" });
    const p: any = (await list(r, "plan-approval"))[0];
    expect(p.standingReleases.slice().sort())
      .toEqual(recs.map((x: any) => x.id).sort());
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries.filter((e: any) => e.kind === "release"))
      .toHaveLength(1);
    expect(((await r.queue.list({ session: r.owner })) as any).entries
      .filter((e: any) => e.kind === "document")).toEqual([]);
  });
  it("is the same after the second call", async () => {
    const r = await fresh();
    await r.plan.approve(await input(r));
    await r.plan.settle(SET);
    const before = (await list(r, "standing-release")).length;
    expect(await r.plan.settle(SET)).toMatchObject({ ok: true,
      already: true });
    expect(await list(r, "standing-release")).toHaveLength(before);
  });
  it("is called twenty times at once with one effect", async () => {
    const r = await fresh();
    await r.plan.approve(await input(r));
    const other = marketingPlan(r.ports as any, r.billing);
    const outs: any[] = await Promise.all(Array.from({ length: 20 },
      (_, i) => (i % 2 ? other : r.plan).settle(SET)));
    expect(outs.every((o) => o.ok)).toBe(true);
    expect(outs.filter((o) => !o.already)).toHaveLength(1);
    expect(await list(r, "standing-release")).toHaveLength(4);
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries.filter((e: any) => e.kind === "release"))
      .toHaveLength(1);
  });
  it("does nothing while the charge is pending, then settles on the event",
    async () => {
      const r = await fresh();
      r.say.charge = { state: "pending" };
      expect(await r.plan.approve(await input(r)))
        .toMatchObject({ ok: false, code: "charge-pending" });
      delete r.say.charge;
      expect(await r.plan.settle(SET))
        .toMatchObject({ ok: false, code: "not-in-force" });
      for (const n of PLAN_DOCS) expect(await status(r, n)).toBe("signed-off");
      expect(await list(r, "standing-release")).toHaveLength(0);
      expect((await sw(r)).planApproved).toBe(false);
      const ch = (await list(r, "charge"))[0];
      const payload = JSON.stringify({ id: "ev1", kind: "charge.succeeded",
        providerRef: ch.providerRef, at: "2026-12-06T09:00:00Z" });
      await r.billing.event({ payload,
        signature: r.host.test.payments.signEvent(payload) });
      expect(await r.plan.settle(SET)).toMatchObject({ ok: true });
      expect(await status(r, "content-calendar")).toBe("released");
    });
  it("does nothing for a failed charge", async () => {
    const r = await fresh();
    r.say.charge = { state: "failed" };
    expect(await r.plan.approve(await input(r)))
      .toMatchObject({ ok: false, code: "declined" });
    expect(await r.plan.settle(SET))
      .toMatchObject({ ok: false, code: "not-found" });
    expect(await status(r, "content-calendar")).toBe("signed-off");
  });
  it("is in force with no charge when there is no content budget",
    async () => {
      const r = await fresh();
      const b: any = await r.host.ports.store.get(r.client, "period-budget",
        "2026-12");
      await r.host.ports.store.replace(r.client, "period-budget",
        { ...b.record, budgets: { ...b.record.budgets,
          contentCreating: "0.00" } }, b.version);
      const a: any = await r.plan.approve(await input(r));
      expect(a).toMatchObject({ ok: true, charged: false });
      expect(r.host.test.payments.effects()).toBe(0);
      expect(await r.plan.settle(SET)).toMatchObject({ ok: true });
      expect(await status(r, "content-calendar")).toBe("released");
      expect((await list(r, "plan-approval"))[0].charge).toBeUndefined();
    });
  it("leaves a released document as it was", async () => {
    const r = await fresh();
    await r.plan.approve(await input(r));
    const g: any = await r.host.ports.store.get(r.client, "document",
      "budget-allocation/1");
    await r.queue.approveDocument({ session: r.owner, client: r.client,
      artifact: "budget-allocation", version: 1 });
    expect(g.ok).toBe(true);
    expect(await r.plan.settle(SET)).toMatchObject({ ok: true });
    expect(await status(r, "budget-allocation")).toBe("released");
  });
  it("refuses input that is not whole", async () => {
    const r = await fresh();
    expect(await r.plan.settle({ client: "x" }))
      .toMatchObject({ ok: false, code: "bad-input" });
  });
});
