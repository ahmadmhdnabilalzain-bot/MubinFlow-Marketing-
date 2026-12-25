// LEDGER 5dp/5dr: a plan approval and a top-up may only renew or add
// money for a service whose list is full and confirmed.
import { describe, expect, it, vi } from "vitest";
import { giveList } from "./list-kit";
import { rig, uid } from "./kit";

vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const PERIOD = "2026-12-01-31d";
const approve = async (r: any) => r.billing.approvePlan({
  session: r.owner, client: r.client, id: uid(1), period: PERIOD,
  cardRef: await r.card(), standingReleases: [],
  documents: [{ artifact: "budget-allocation", version: 1 }] });
const topUp = async (r: any) => r.billing.topUp({ session: r.owner,
  client: r.client, id: uid(2), period: PERIOD,
  cardRef: await r.card(),
  pieces: [{ id: uid(3), item: "extra-card-name" }],
  reason: "More posts, please." });
const give = (r: any, service: string, without: string[] = []) =>
  giveList(r.host.ports.store, r.client, "order-1", service, without);
const shut = { ok: false, code: "list-not-complete" };

describe("billing asks the list before it takes money", () => {
  for (const [name, road] of [["plan approval", approve],
    ["top-up", topUp]] as const) {
    it(`${name}: nothing is charged while the list is short`, async () => {
      const r = await rig({}, false);
      expect(await road(r)).toMatchObject(shut);
      await give(r, "organic-social", ["approver"]);
      await give(r, "paid-social");
      const no: any = await road(r);
      expect(no).toMatchObject(shut);
      expect(no.message).toMatch(/approv/i);
      expect(r.host.test.payments.effects()).toBe(0);
      await give(r, "organic-social");
      expect(await road(r)).toMatchObject({ ok: true });
      expect(r.host.test.payments.effects()).toBe(1);
    });
  }
  it("a boost budget also asks the paid social list", async () => {
    const r = await rig({}, false);
    await give(r, "organic-social");
    expect(await approve(r)).toMatchObject(shut);
    await give(r, "paid-social");
    expect(await approve(r)).toMatchObject({ ok: true });
  });
});
