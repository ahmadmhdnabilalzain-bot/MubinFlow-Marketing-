import { marketingMemoryHost } from "@payroll/marketing/marketing";
// Review of the Google Ads writer (LEDGER 4vd): each test is one rule
// the paid door must keep, against a scripted Google. Nothing live is
// called.
import { describe, expect, it } from "vitest";
import { buildPlan, createAdsWriter, type Plan } from "../src";
import { json } from "./kit";
import { apiCalls, oauthRig } from "./oauth-kit";

const ad = { headlines: ["Fast Visas", "Dubai Experts", "Book Today"],
  descriptions: ["Visa help for UAE residents.", "Clear fees, no "
    + "surprises."], finalUrl: "https://example.test/visa" };
const group = (name: string) => ({ name, keywords: [{ text: "visa agent",
  match: "PHRASE" as const }], ads: [ad] });
const plan = (over: Partial<Plan> = {}): Plan => ({ customer: "1234567890",
  currency: "AED", campaign: { name: "Visa search", dailyBudget: 50,
    bidding: "MAXIMIZE_CONVERSIONS", locations: ["2784"],
    languages: ["1000", "1019"] }, adGroups: [group("Visa"), group("Visa 2")],
  negatives: [], ...over });
const say = (l: string, r: any, n: number) => console
  .log(`PROOF google | ${l} | ok=${r.ok} code=${r.code ?? "-"} | ${
    String(r.message ?? "").slice(0, 80)} | writes=${n}`);
const LIMIT = { dailyBudget: 150, currency: "AED" };
const URL = "https://googleads.googleapis.com/v26/customers/1234567890"
  + "/googleAds:mutate";

async function rig(status = 200, more: object = {}) {
  const o = await oauthRig();
  const sealed: any = await (o.base.secrets as any).seal("operator", {
    purpose: "google-oauth", value: "dev-token-12345" });
  const x = o.run((r: any) => r.url !== URL ? undefined : status === 200
    ? json(200, { mutateOperationResponses: [{ campaignResult: {
      resourceName: "customers/1234567890/campaigns/77" } }] })
    : json(status, { error: { message: "unavailable" } }));
  const w = createAdsWriter({ store: marketingMemoryHost().ports.store,
    client: "demo-bakery", ...x.options, developerTokenRef:
    sealed.ref, ...more } as any);
  return { w, x };
}

describe("guard: money is the plan's, in dirhams", () => {
  it("a plan in another currency is refused even when the limit is "
    + "in it too", async () => {
    const { w, x } = await rig();
    const r: any = await w.create(plan({ currency: "USD" }),
      { dailyBudget: 150, currency: "USD" }, "g1");
    say("USD account", r, apiCalls(x.seen).length);
    expect(r).toMatchObject({ ok: false, code: "invalid-input" });
    expect(r.message).toContain("dirhams");
    expect(apiCalls(x.seen)).toHaveLength(0);
  });
  it("two ad groups of one name are refused before any request",
    async () => {
      const { w, x } = await rig();
      const r: any = await w.create(plan({ adGroups: [group("Visa"),
        group("Visa")] }), LIMIT, "g2");
      say("same-named ad groups", r, apiCalls(x.seen).length);
      expect(r).toMatchObject({ ok: false, code: "invalid-input" });
      expect(apiCalls(x.seen)).toHaveLength(0);
    });
});

describe("guard: a server error after a write is unknown", () => {
  it("a 503 says try again; the repeat sends nothing, outcome unknown",
    async () => {
      const { w, x } = await rig(503);
      const a: any = await w.create(plan(), LIMIT, "g3");
      expect(a).toMatchObject({ ok: false, code: "provider-error" });
      expect(a.message).toContain("answered, try again");
      const b: any = await w.create(plan(), LIMIT, "g3");
      say("503 answer", a, 1);
      say("503 repeat", b, apiCalls(x.seen).length);
      expect(b.message).toContain("outcome unknown");
      expect(apiCalls(x.seen)).toHaveLength(1);
    });
});

describe("guard: nothing goes live", () => {
  it("a campaign built live is refused before it is sent", async () => {
    const live = (p: Plan) => {
      const d = buildPlan(p);
      for (const c of d.changes as any[]) {
        if (c.operation.campaignOperation) {
          c.operation.campaignOperation.create.status = "ENABLED";
        }
      }
      return d;
    };
    const { w, x } = await rig(200, { build: live });
    const r: any = await w.create(plan(), LIMIT, "g4");
    say("campaign built live", r, apiCalls(x.seen).length);
    expect(r).toMatchObject({ ok: false, code: "invalid-input" });
    expect(apiCalls(x.seen)).toHaveLength(0);
  });
});
