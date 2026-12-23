// Audit of the money paths of the scope: a plan paid at a later attempt
// is in force, a UGC ban holds across the agency (LEDGER 4gb), and a
// request is kept as open only while its hold stands (4nq).
import { describe, expect, it } from "vitest";
import {
  marketingBilling, marketingRefuse, marketingSeedClient,
} from "../../../src/marketing";
import { OPERATOR, OWNER, rig, uid } from "./kit";

const PERIOD = "2026-12-01-31d";

describe("a plan whose first charge failed after it was pending", () => {
  it("is in force once the next attempt is paid", async () => {
    const r = await rig();
    let providerFailed = false;
    const payments = { ...r.ports.payments,
      readByKey: async (c: string, k: string) => {
        const x: any = await r.ports.payments.readByKey(c, k);
        return providerFailed && x.ok
          ? { ...x, charge: { ...x.charge, state: "failed" } } : x;
      } };
    const billing = marketingBilling({ ...r.ports, payments },
      r.host.capabilities.billing, r.settings);
    const input = { session: r.owner, client: r.client, id: uid(1),
      period: PERIOD, cardRef: await r.card(),
      documents: [{ artifact: "budget-allocation", version: 1 }],
      standingReleases: [] };
    r.say.charge = { state: "pending" };
    expect(await billing.approvePlan(input))
      .toMatchObject({ ok: false, code: "charge-pending" });
    delete r.say.charge;
    providerFailed = true;
    const again: any = await billing.approvePlan(input);
    expect(again).toMatchObject({ ok: true, charged: true });
    const p: any = await r.ports.store.get(r.client, "plan-approval", uid(1));
    expect(p.record.charge).toBe(again.charge.id);
    expect(await billing.planInForce({ client: r.client, period: PERIOD }))
      .toMatchObject({ ok: true, inForce: true });
  });
});

const ask = (r: Awaited<ReturnType<typeof rig>>, client: string,
  session: string, id: string, cardRef: string) => ({ session, client, id,
  cardRef, criteria: "A café reel shot in Dubai",
  amount: "300.00",
  deadlineDays: 3 });

describe("a creator who goes quiet", () => {
  it("is banned on the second time, whoever the client is", async () => {
    const r = await rig();
    const two = "second-client";
    await marketingSeedClient(r.host, { client: two });
    const owner2 = r.sign(OWNER, two);
    const operator = () => r.sign(OPERATOR, null);
    const card = async (c: string) => c === r.client ? r.card()
      : ((await r.ports.payments.saveCard(c,
        { providerRef: "pm_demo_b1" })) as any).cardRef as string;
    const quietAt = async (client: string, session: string, n: number,
      when: string) => {
      r.host.test.clock.set(when);
      await r.billing.ugcPost(ask(r, client, session, uid(n),
        await card(client)));
      const a = await r.billing.ugcAccept({ session: operator(), client,
        request: uid(n), creator: "lina" });
      if (!a.ok) return a;
      r.host.test.clock.set(when.replace("-01T", "-15T"));
      return r.billing.ugcQuiet({ client, request: uid(n) });
    };
    const s1 = () => r.sign(OWNER);
    expect(await quietAt(r.client, s1(), 40, "2027-02-01T09:00:00.000Z"))
      .toMatchObject({ ok: true, strike: "warning" });
    expect(await quietAt(two, owner2, 41, "2027-03-01T09:00:00.000Z"))
      .toMatchObject({ ok: true, strike: "ban" });
    expect(await quietAt(r.client, s1(), 42, "2027-04-01T09:00:00.000Z"))
      .toMatchObject({ ok: false, code: "creator-banned" });
  });
});

describe("a request that could not be kept", () => {
  it("is not shown as open when the same id is posted again", async () => {
    const r = await rig();
    let down = true;
    const store = { ...r.ports.store,
      create: async (c: string, col: any, rec: unknown) => down
        && col === "ugc-request"
        ? marketingRefuse("invalid-record", "the store is down")
        : r.ports.store.create(c, col, rec) };
    const billing = marketingBilling({ ...r.ports, store },
      r.host.capabilities.billing, r.settings);
    const input = ask(r, r.client, r.owner, uid(50), await r.card());
    expect(await billing.ugcPost(input))
      .toMatchObject({ ok: false, code: "store-failed" });
    down = false;
    expect(await billing.ugcPost(input))
      .toMatchObject({ ok: false, code: "payment-failed" });
    const kept: any = await r.ports.store.list(r.client, "ugc-request");
    expect(kept.records).toHaveLength(0);
  });
});
