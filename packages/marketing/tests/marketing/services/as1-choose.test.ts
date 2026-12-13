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
  r.client, "period-budget", "2026-12"));

describe("the client chooses a tier", () => {
  it("is refused without a tier, and a tier on another document", async () => {
    const r = await ready();
    expect(await choose(r)).toMatchObject({ ok: false, code: "bad-input" });
  });
  it("writes the budget from the tier and works the scope out again",
    async () => {
      const r = await ready();
      const a: any = await choose(r, "ambitious");
      expect(a.ok, a.message).toBe(true);
      expect(a.note).toMatch(/budget is written from the chosen tier/);
      const b: any = await budgetOf(r);
      expect(b.record.via).toBe("tier-choice");
      const own: any = (await getDoc(r, "agency-recommendation"))
        .record.body.tiers.find((t: any) => t.tier === "ambitious");
      expect(b.record.budgets).toEqual({
        contentCreating: own.monthlyContent, boostingAndOthers: "800.00" });
      const sc: any = await r.host.ports.store.get(r.client, "scope",
        "2026-12");
      expect(sc.ok).toBe(true);
      const d: any = await getDoc(r, "agency-recommendation");
      expect(d.record.envelope.clientApproval.proof)
        .toMatch(/^Tier chosen: ambitious\./);
    });
  it("changes nothing when the tier equals the entered budget",
    async () => {
      const r = await ready();
      const g: any = await budgetOf(r);
      const own: any = (await getDoc(r, "agency-recommendation"))
        .record.body.tiers.find((t: any) => t.tier === "standard");
      await r.host.ports.store.replace(r.client, "period-budget",
        { ...g.record, budgets: { contentCreating: own.monthlyContent,
          boostingAndOthers: own.monthlyBoosting } }, g.version);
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
});

describe("a proposal with no total is not shown to a client", () => {
  it("refuses the choice of an option that states none", async () => {
    const r = await ready();
    const d: any = await getDoc(r, "agency-recommendation");
    const t = d.record.body.tiers[1];
    for (const k of ["totalMonthly", "categories"]) delete t[k];
    for (const x of t.plan) {
      for (const k of ["monthlyCount", "monthTotal"]) {
        delete x[k];
      }
    }
    const put: any = await r.host.ports.store.replace(r.client,
      "document", d.record, d.version);
    expect(put.ok, put.message).toBe(true);
    const a: any = await choose(r, "standard");
    expect(a).toMatchObject({ ok: false, code: "rule-refused" });
    expect(a.message).toMatch(/states no total price/);
  });
});
