// A charge a talk held keeps the client's yes and card: it is taken once
// the talk is confirmed, once only, and never for other content.
import { describe, expect, it, vi } from "vitest";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { rig, uid } from "./kit";
import { storePlanDocs } from "./people-kit";
import { marketingDocumentHash }
  from "../../../src/marketing/services/plan-shown";

vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const AT = "2026-12-05T09:00:00Z";
const PERIOD = "2026-12-01-31d";

async function held(print = true) {
  const r = await rig();
  await storePlanDocs(r, ["budget-allocation"]);
  const store = r.host.ports.store;
  const t = { ...marketingTalkOpen({ id: "talk-pay", client: r.client, n: 1,
    channel: "consult", opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which offer?" }, AT),
  ref: { artifact: "budget-allocation", version: 1 } };
  expect((await store.create(r.client, "consult", t)).ok).toBe(true);
  const d: any = await store.list(r.client, "document",
    (x) => x.envelope.artifact === "budget-allocation");
  const shown = { client: r.client, approval: uid(1), period: PERIOD,
    by: { userId: "u-owner-1", name: "Sam Owner", role: "client-owner" },
    at: AT, documents: [{ artifact: "budget-allocation", version: 1,
      hash: marketingDocumentHash(d.records[0].record) }] };
  if (print) {
    const made = await store.create(r.client, "plan-shown", shown as never);
    expect(made.ok, JSON.stringify(made)).toBe(true);
  }
  const input = { session: r.owner, client: r.client, id: uid(1),
    period: PERIOD, cardRef: await r.card(),
    documents: [{ artifact: "budget-allocation", version: 1 }],
    standingReleases: [] };
  expect(await r.billing.approvePlan(input))
    .toMatchObject({ ok: false, code: "talk-open" });
  const confirm = async () => {
    const g: any = await store.get(r.client, "consult", "talk-pay");
    expect((await store.replace(r.client, "consult", { ...g.record,
      state: "confirmed", answer: "Yes.", answeredAt: AT }, g.version)).ok)
      .toBe(true);
  };
  const kept = async () => ((await store.get(r.client, "held-payment",
    uid(1))) as any).record;
  const pay = () => r.billing.payHeld({ client: r.client });
  const effects = () => r.host.test.payments.effects();
  return { r, store, confirm, kept, pay, effects };
}

describe("a charge a talk held", () => {
  it("waits, goes by itself once confirmed, and only once", async () => {
    const h = await held();
    expect(await h.pay()).toMatchObject({ ok: true, paid: [] });
    expect(h.effects()).toBe(0);
    await h.confirm();
    expect(await h.pay()).toMatchObject({ ok: true, paid: [uid(1)] });
    expect(h.effects()).toBe(1);
    expect((await h.kept()).done).toBe("paid");
    expect(await h.pay()).toMatchObject({ ok: true, paid: [] });
    expect(h.effects()).toBe(1);
  });

  it("is not taken twice after a crash between charge and record",
    async () => {
      const h = await held();
      await h.confirm();
      const real = h.r.ports.payments.charge;
      h.r.ports.payments.charge = async (...a: Parameters<typeof real>) => {
        await real(...a);
        throw new Error("the process died");
      };
      expect(await h.pay()).toMatchObject({ ok: false });
      expect(h.effects()).toBe(1);
      expect((await h.kept()).done).toBeUndefined();
      h.r.ports.payments.charge = real;
      expect(await h.pay()).toMatchObject({ ok: true, paid: [uid(1)] });
      expect(h.effects()).toBe(1);
      const l: any = await h.store.list(h.r.client, "charge");
      expect(l.records.map((x: any) => x.record.state))
        .toEqual(["succeeded"]);
    });

  it("is tried again when what follows it is not done", async () => {
    const h = await held();
    await h.confirm();
    expect(await h.r.billing.payHeld({ client: h.r.client },
      async () => false)).toMatchObject({ ok: true, paid: [] });
    expect((await h.kept()).done).toBeUndefined();
    expect(await h.pay()).toMatchObject({ ok: true, paid: [uid(1)] });
    expect(h.effects()).toBe(1);
  });

  it("is dropped, and the client told, when what was shown changed",
    async () => {
      const h = await held();
      await h.confirm();
      const b: any = await h.store.get(h.r.client, "period-budget", PERIOD);
      await h.store.replace(h.r.client, "period-budget", { ...b.record,
        budgets: { ...b.record.budgets, contentCreating: "1.00" } },
      b.version);
      expect(await h.pay()).toMatchObject({ ok: true, paid: [] });
      expect(h.effects()).toBe(0);
      expect((await h.kept()).done).toBe("changed");
    });

  const setBudget = async (h: any, contentCreating: string) => {
    const b: any = await h.store.get(h.r.client, "period-budget", PERIOD);
    await h.store.replace(h.r.client, "period-budget", { ...b.record,
      budgets: { ...b.record.budgets, contentCreating } }, b.version);
  };
  const told = async (h: any) => ((await h.r.host.ports.notify.list(
    h.r.client, { kind: "user", userId: "u-owner-1",
      role: "client-owner" })) as any).items.map((x: any) => x.kind);

  it("records money taken as taken, though the plan changed since",
    async () => {
      const h = await held();
      await h.confirm();
      const real = h.r.ports.payments.charge;
      h.r.ports.payments.charge = async (...a: Parameters<typeof real>) => {
        await real(...a);
        throw new Error("the process died");
      };
      await h.pay();
      h.r.ports.payments.charge = real;
      await setBudget(h, "1.00");
      await h.pay();
      expect((await h.kept()).done).toBe("paid-changed");
      const l: any = await h.store.list(h.r.client, "charge");
      expect(l.records.map((x: any) => x.record.state))
        .toEqual(["succeeded"]);
      expect(h.effects()).toBe(1);
      expect(await told(h)).not.toContain("failure-notice");
    });

  it.each(["changes-requested", "draft", "in-review"])(
    "is not charged when the plan was sent back to %s", async (status) => {
      const h = await held();
      await h.confirm();
      const d: any = await h.store.list(h.r.client, "document",
        (x: any) => x.envelope.artifact === "budget-allocation");
      const { record, version } = d.records[0];
      const { signOff, clientApproval, release, approval, ...early }
        = record.envelope;
      const w = await h.store.replace(h.r.client, "document",
        { ...record, envelope: { ...early, status } } as never, version);
      expect(w.ok, JSON.stringify(w)).toBe(true);
      await h.pay();
      expect(h.effects()).toBe(0);
      expect((await h.kept()).done).toBe("changed");
      expect(await told(h)).toContain("failure-notice");
    });

  it("is not charged with no print of what was shown", async () => {
    const h = await held(false);
    await h.confirm();
    await h.pay();
    expect(h.effects()).toBe(0);
    expect((await h.kept()).done).toBe("changed");
  });

  it("is cancelled by the client's withdrawal before it is taken",
    async () => {
      const h = await held();
      const w = { session: h.r.owner, client: h.r.client, id: uid(1) };
      expect(await h.r.billing.withdraw(w)).toMatchObject({ ok: true });
      await h.confirm();
      await h.pay();
      expect(h.effects()).toBe(0);
      expect((await h.kept()).done).toBe("withdrawn");
    });

  it("cannot be withdrawn once the money is asked for", async () => {
    const h = await held();
    await h.confirm();
    await h.pay();
    expect(await h.r.billing.withdraw({ session: h.r.owner,
      client: h.r.client, id: uid(1) }))
      .toMatchObject({ ok: false, code: "charge-pending" });
    expect(h.effects()).toBe(1);
  });
});
