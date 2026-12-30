// No plan work before payment (ruling 5dw).
import { YES_AT } from "./yes-kit";
import { describe, expect, it } from "vitest";
import {
  marketingPaidGate, MARKETING_PLAN_DOCUMENTS,
} from "../../../src/marketing/services/orchestrator-paid-gate";
import { m2aRig, stateOf, walkAll, PERIOD, CLIENT } from "./m2a-kit";
import { paidOrder } from "./paid-kit";

const made = async (r: any) => (await stateOf(r)).filter((x) =>
  MARKETING_PLAN_DOCUMENTS.includes(x.split("@")[0]!));
// held: money landed that differs from what was asked, so the order is
// still not paid
const held = async (r: any) => {
  await paidOrder({ client: CLIENT, host: r.host });
  const l: any = await r.ports.store.list(CLIENT, "signup-order");
  const o = l.records[0];
  const { paidAt: _p, ...rest } = o.record;
  const w = await r.ports.store.replace(CLIENT, "signup-order", { ...rest,
    state: "awaiting-payment", differs: [{ session: "cs_1",
      dueFils: 100_000, paidFils: 50_000 }] }, o.version);
  if (!w.ok) throw new Error(w.message);
};
const steps = MARKETING_PLAN_DOCUMENTS.flatMap((artifact) =>
  ["create", "release"].map((kind) =>
    ({ artifact, version: 1, kind }))) as never[];

describe("our plan documents wait for the payment", () => {
  for (const [name, set] of [["unpaid", async () => {}],
    ["held", held]] as const) {
    it(`${name}: none is made and none is released`, async () => {
      const r = await m2aRig({ paid: false });
      await set(r);
      const g = await marketingPaidGate(r.ports.store, CLIENT, PERIOD,
        steps);
      expect(g.steps).toEqual([]);
      expect(g.waits).toHaveLength(steps.length);
      const w: any = await walkAll(r);
      expect(await made(r)).toEqual([]);
      expect(w.walk.stopped.some((x: any) =>
        x.why.includes("payment"))).toBe(true);
    });
  }

  it("paid: they are made and may be released", async () => {
    const r = await m2aRig();
    const g = await marketingPaidGate(r.ports.store, CLIENT, PERIOD,
      steps);
    expect(g.steps).toHaveLength(steps.length);
    await walkAll(r);
    expect((await made(r)).length).toBeGreaterThan(0);
  });
});
