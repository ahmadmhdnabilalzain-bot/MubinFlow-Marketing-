import {
  marketingAssessmentSold,
} from "../../../src/marketing/services/orchestrator-order";
import { describe, expect, it } from "vitest";
import { MARKETING_SERVICES } from "@payroll/contract";
import { marketingPlanClosure } from "@payroll/engine/marketing";
import { marketingReadView } from "../../../src/marketing";
import { CLIENT, PERIOD, m2aRig, stateOf, walkAll } from "./m2a-kit";

const reverse = <T>(x: readonly T[]) => [...x].reverse();
const rotate = <T>(x: readonly T[]) => [...x.slice(1), ...x.slice(0, 1)];

async function closureOf(r: Awaited<ReturnType<typeof m2aRig>>) {
  const v = await marketingReadView(r.ports, r.ports.store, CLIENT, PERIOD);
  if (!v.ok) throw new Error(v.message);
  return [...marketingPlanClosure({ scope: v.view.scope,
    conditions: v.view.conditions })].sort();
}

const artifacts = (s: string[]) => [...new Set(s.map((x) =>
  x.split("@")[0]))].sort();

describe("m2a proof: a brief and no plan is walked to the people", () => {
  it("makes exactly the plan closure and waits for a person", async () => {
    const r = await m2aRig();
    const w = await walkAll(r);
    expect(w?.ok).toBe(true);
    if (!w?.ok) return;
    // A creative brief starts from a slot or a campaign of a released
    // plan, or from an event, so before the plan is released it waits;
    // the creative direction starts by itself, once the strategy and
    // the brand rules are signed.
    const waits = ["creative-brief"];
    // The rig sells social and paid, and search once the product offers
    // it (the launch switch): no assessment is made of the rest.
    const search = MARKETING_SERVICES.some((x) =>
      x.id === "search-optimisation" && x.available);
    const sold = (a: string) => marketingAssessmentSold(a,
      ["organic-social", "paid",
        ...(search ? ["search-optimisation"] : [])] as never[]);
    expect(artifacts(await stateOf(r))).toEqual((await closureOf(r))
      .filter((a) => !waits.includes(a) && sold(a)));
    expect(w.walk.stopped).toEqual([]);
    expect(w.walk.waiting.length).toBeGreaterThan(0);
    expect(w.walk.waiting.every((s) => s.by === "person"
      || s.by === "client")).toBe(true);
    expect(w.walk.waiting.every((s) => s.kind === "release")).toBe(true);
  }, 120_000);

  it("one task for each step, and a second walk does nothing", async () => {
    const r = await m2aRig();
    await walkAll(r);
    const tasks = await r.ports.store.list(CLIENT, "task");
    const again = await r.make().runClient({ client: CLIENT, period:
      PERIOD });
    expect(again.ok && again.walk.ran).toEqual([]);
    const after = await r.ports.store.list(CLIENT, "task");
    expect(tasks.ok && after.ok && after.records.length)
      .toBe(tasks.ok ? tasks.records.length : -1);
    expect(tasks.ok && tasks.records.every((t) =>
      t.record.state === "done")).toBe(true);
  }, 120_000);

  it("ends in the same state with the steps taken in another order",
    async () => {
      const first = await m2aRig();
      await walkAll(first);
      const want = await stateOf(first);
      for (const order of [reverse, rotate]) {
        const r = await m2aRig();
        const w = await walkAll(r, { order });
        expect(w?.ok).toBe(true);
        expect(await stateOf(r)).toEqual(want);
      }
    }, 240_000);

  it("records each run's cost once through the meter", async () => {
    const r = await m2aRig();
    await walkAll(r);
    const runs = await r.ports.store.list(CLIENT, "agent-run");
    const costs = await r.ports.store.list(CLIENT, "cost-entry");
    expect(runs.ok && costs.ok && costs.records.length)
      .toBe(runs.ok ? runs.records.length : -1);
  }, 120_000);
});
