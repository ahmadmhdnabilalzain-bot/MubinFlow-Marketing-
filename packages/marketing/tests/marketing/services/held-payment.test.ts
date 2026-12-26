// A charge a talk held keeps the client's yes and card: it is taken once
// the talk is confirmed, once only, and never for other content.
import { describe, expect, it, vi } from "vitest";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { rig, uid } from "./kit";
import { storePlanDocs } from "./people-kit";

vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const AT = "2026-12-05T09:00:00Z";
const PERIOD = "2026-12-01-31d";

async function held() {
  const r = await rig();
  await storePlanDocs(r, ["budget-allocation"]);
  const store = r.host.ports.store;
  const t = { ...marketingTalkOpen({ id: "talk-pay", client: r.client, n: 1,
    channel: "consult", opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which offer?" }, AT),
  ref: { artifact: "budget-allocation", version: 1 } };
  expect((await store.create(r.client, "consult", t)).ok).toBe(true);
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
});
