// A plan claim carries the approval's details, so whoever settles the
// charge brings the plan into force.
import { describe, expect, it } from "vitest";
import { rig, uid } from "./kit";

const PERIOD = "2026-12-01-31d";
type Rig = Awaited<ReturnType<typeof rig>>;

const input = async (r: Rig, id = uid(1)) => ({ session: r.owner,
  client: r.client, id, period: PERIOD, cardRef: await r.card(),
  documents: [{ artifact: "budget-allocation", version: 1 }],
  standingReleases: [] });
const inForce = async (r: Rig) => (await r.billing.planInForce(
  { client: r.client, period: PERIOD })) as any;
const charges = async (r: Rig) => ((await r.host.ports.store.list(
  r.client, "charge")) as any).records.map((x: any) => x.record);

describe("a plan claim settled by someone else", () => {
  it("is in force when another approval settles it", async () => {
    const r = await rig();
    r.host.test.payments.script(["timeout"]);
    await r.billing.approvePlan(await input(r));
    expect(await r.billing.approvePlan(await input(r, uid(2))))
      .toMatchObject({ ok: false, code: "period-already-charged" });
    expect(await inForce(r)).toMatchObject({ inForce: true,
      approval: uid(1) });
    expect(r.host.test.payments.effects()).toBe(1);
  });
  it("is in force when the provider's event settles it", async () => {
    const r = await rig();
    r.host.test.payments.script(["timeout"]);
    await r.billing.approvePlan(await input(r));
    r.say.charge = { state: "pending" };
    await r.billing.approvePlan(await input(r));
    delete r.say.charge;
    const [c] = await charges(r);
    const payload = JSON.stringify({ id: "ev1", kind: "charge.succeeded",
      providerRef: c.providerRef, at: "2026-12-06T09:00:00Z" });
    await r.billing.event({ payload,
      signature: r.host.test.payments.signEvent(payload) });
    expect((await charges(r))[0].state).toBe("succeeded");
    expect(await inForce(r)).toMatchObject({ inForce: true,
      approval: uid(1) });
  });
});
