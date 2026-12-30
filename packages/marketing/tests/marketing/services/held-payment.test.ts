// A charge a talk held keeps the client's yes and card: it is taken once
// the talk is confirmed, once only, and never for other content.
import { describe, expect, it, vi } from "vitest";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { rig, uid } from "./kit";
import { PERIOD, paidOrder, topUpInput } from "./paid-kit";

vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const AT = "2026-12-05T09:00:00Z";

async function held() {
  const r = await rig();
  await paidOrder(r);
  const store = r.host.ports.store;
  const t = { ...marketingTalkOpen({ id: "talk-pay", client: r.client, n: 1,
    channel: "consult", opener: "copywriter", to: "creative-director",
    askerTask: "a1", consultTask: "c1", question: "Which offer?" }, AT),
  jobNumber: `${r.client}-${PERIOD}` };
  expect((await store.create(r.client, "consult", t)).ok).toBe(true);
  expect(await r.billing.topUp(topUpInput(r, await r.card(), uid(1))))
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

  const reprice = async (h: any, amount: string) => {
    const b: any = await h.store.get(h.r.client, "top-up", uid(1));
    const w = await h.store.replace(h.r.client, "top-up",
      { ...b.record, amount }, b.version);
    expect(w.ok, JSON.stringify(w)).toBe(true);
  };
  const told = async (h: any) => ((await h.r.host.ports.notify.list(
    h.r.client, { kind: "user", userId: "u-owner-1",
      role: "client-owner" })) as any).items.map((x: any) => x.kind);

  it("is dropped, and the client told, when what was agreed changed",
    async () => {
      const h = await held();
      await h.confirm();
      await reprice(h, "1.00");
      expect(await h.pay()).toMatchObject({ ok: true, paid: [] });
      expect(h.effects()).toBe(0);
      expect((await h.kept()).done).toBe("changed");
      expect(await told(h)).toContain("failure-notice");
    });

  it("records money taken as taken, though the top-up changed since",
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
      await reprice(h, "1.00");
      await h.pay();
      expect((await h.kept()).done).toBe("paid-changed");
      const l: any = await h.store.list(h.r.client, "charge");
      expect(l.records.map((x: any) => x.record.state))
        .toEqual(["succeeded"]);
      expect(h.effects()).toBe(1);
      expect(await told(h)).not.toContain("failure-notice");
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
