import { describe, expect, it } from "vitest";
import { getDoc, peopleRig, storePlanDocs } from "./people-kit";

async function ready() {
  const r = await peopleRig();
  await storePlanDocs(r, ["agency-recommendation"]);
  return r;
}
const choose = (r: any, tier?: string) => r.queue.approveDocument({
  session: r.owner, client: r.client, artifact: "agency-recommendation",
  version: 1, ...(tier ? { tier } : {}) });
const budgetOf = async (r: any) => (await r.host.ports.store.get(
  r.client, "period-budget", "2026-12-01-31d"));

describe("the client chooses a tier", () => {
  it("is refused without a tier, and a tier on another document", async () => {
    const r = await ready();
    expect(await choose(r)).toMatchObject({ ok: false, code: "bad-input" });
    await storePlanDocs(r, ["budget-allocation"]);
    expect(await r.queue.approveDocument({ session: r.owner,
      client: r.client, artifact: "budget-allocation", version: 1,
      tier: "standard" })).toMatchObject({ ok: false, code: "bad-input" });
  });
  it("writes the budget from the tier and works the scope out again",
    async () => {
      const r = await ready();
      const a: any = await choose(r, "ambitious");
      expect(a.ok, a.message).toBe(true);
      expect(a.note).toMatch(/budget is written from the chosen tier/);
      const b: any = await budgetOf(r);
      expect(b.record.via).toBe("tier-choice");
      expect(b.record.budgets).toEqual({ contentCreating: "784.54",
        boostingAndOthers: "800.00" });
      const sc: any = await r.host.ports.store.get(r.client, "scope",
        "2026-12-01-31d");
      expect(sc.ok).toBe(true);
      const d: any = await getDoc(r, "agency-recommendation");
      expect(d.record.envelope.clientApproval.proof)
        .toMatch(/^Tier chosen: ambitious\./);
    });
  it("changes nothing when the tier equals the entered budget",
    async () => {
      const r = await ready();
      const g: any = await budgetOf(r);
      await r.host.ports.store.replace(r.client, "period-budget",
        { ...g.record, budgets: { contentCreating: "750.12",
          boostingAndOthers: "400.00" } }, g.version);
      const before: any = await budgetOf(r);
      const a: any = await choose(r, "standard");
      expect(a.note).toMatch(/nothing changed/);
      const after: any = await budgetOf(r);
      expect(after.version).toBe(before.version);
    });
  it("writes nothing when the client chooses none", async () => {
    const r = await ready();
    const before: any = await budgetOf(r);
    const a: any = await choose(r, "none");
    expect(a.note).toMatch(/chose to buy nothing/);
    expect((await budgetOf(r)).version).toBe(before.version);
  });
  it("keeps the tiers shown and the one chosen (LEDGER 4nz)", async () => {
    const r = await ready();
    await choose(r, "ambitious");
    const l: any = await r.host.ports.store.list(r.client,
      "shown-options");
    expect(l.records.map((x: any) => x.record)).toEqual([expect
      .objectContaining({ step: "agency-recommendation",
        shown: ["lean", "standard", "ambitious", "none"],
        picked: "ambitious" })]);
  });
  it("keeps the choice of none, and a tier it refuses is not kept",
    async () => {
      const r = await ready();
      await choose(r, "gold");
      const none: any = await r.host.ports.store.list(r.client,
        "shown-options");
      expect(none.records).toEqual([]);
      await choose(r, "none");
      const l: any = await r.host.ports.store.list(r.client,
        "shown-options");
      expect(l.records.map((x: any) => x.record.picked)).toEqual(["none"]);
    });
});
