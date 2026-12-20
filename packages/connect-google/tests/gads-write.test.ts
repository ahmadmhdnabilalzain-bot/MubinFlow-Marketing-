import { describe, expect, it } from "vitest";
import { buildPlan, createAdsWriter, mutateWhy, toOps, type Plan }
  from "../src";
import { json } from "./kit";
import { apiCalls, oauthRig } from "./oauth-kit";

const ad = { headlines: ["Fast Visas", "Dubai Experts", "Book Today"],
  descriptions: ["Visa help for UAE residents.", "Clear fees, no "
    + "surprises."], finalUrl: "https://example.test/visa" };
const plan = (over: Partial<Plan> = {}): Plan => ({ customer: "1234567890",
  currency: "AED", campaign: { name: "Visa search", dailyBudget: 120,
    bidding: "MAXIMIZE_CONVERSIONS", locations: ["2784"],
    languages: ["1000", "1019"] },
  adGroups: [{ name: "Visa", keywords: [{ text: "visa agent dubai",
    match: "PHRASE" }], ads: [ad] }],
  negatives: [{ text: "free", match: "PHRASE" }],
  sitelinks: [{ text: "Prices", finalUrl: "https://example.test/p" }],
  callouts: ["Fixed fees"], ...over });
const LIMIT = { dailyBudget: 150, currency: "AED" };
const URL = "https://googleads.googleapis.com/v26/customers/1234567890"
  + "/googleAds:mutate";

async function rig(more: object = {}) {
  const o = await oauthRig();
  const host = o.base.secrets as any;
  const sealed: any = await host.seal("operator", {
    purpose: "google-oauth", value: `dev-${o.s.refresh.slice(0, 12)}` });
  const reply = (r: any) => r.url === URL ? json(200, {
    mutateOperationResponses: [{ campaignBudgetResult: { resourceName:
      "customers/1234567890/campaignBudgets/5" } }, { campaignResult: {
      resourceName: "customers/1234567890/campaigns/77" } }] })
    : undefined;
  const x = o.run(reply);
  const opts = { ...x.options, developerTokenRef: sealed.ref as string,
    ...more };
  return { ...x, o, opts, w: createAdsWriter(opts as any) };
}

describe("google ads writer", () => {
  it("sends one paused create-only request and says so", async () => {
    const { w, seen, o } = await rig();
    const s = o.s;
    const r: any = await w.create(plan(), LIMIT, "k1");
    expect(r.ok).toBe(true);
    expect(r.written).toMatchObject({ applied: true,
      campaign: "customers/1234567890/campaigns/77" });
    const q = apiCalls(seen);
    expect(q).toHaveLength(1);
    expect(q[0]!.method).toBe("POST");
    expect(q[0]!.url).toBe(URL);
    expect(q[0]!.headers.authorization).toBe(`Bearer ${s.access}`);
    const body = JSON.parse(q[0]!.body!);
    expect(body.partialFailure).toBeUndefined();
    expect(body.validateOnly).toBeUndefined();
    const ops = body.mutateOperations;
    expect(ops.length).toBe(13);
    expect(mutateWhy(ops, LIMIT)).toEqual([]);
    const camp = ops.find((o: any) => o.campaignOperation)
      .campaignOperation.create;
    expect(camp.status).toBe("PAUSED");
    expect(camp.containsEuPoliticalAdvertising).toBe(
      "DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING");
    expect(ops.every((o: any) => Object.keys(
      Object.values(o)[0] as object).join() === "create")).toBe(true);
    expect(JSON.stringify(ops)).not.toContain("linkTo");
    const links = ops.filter((o: any) => o.campaignAssetOperation);
    expect(links.map((o: any) => o.campaignAssetOperation.create
      .fieldType)).toEqual(["SITELINK", "CALLOUT"]);
  });
  it("sends the developer token when set, none when absent", async () => {
    const a = await rig();
    await a.w.create(plan(), LIMIT, "k1");
    expect(apiCalls(a.seen)[0]!.headers["developer-token"])
      .toMatch(/^dev-/);
    const b = await rig();
    const o: any = { ...b.opts };
    delete o.developerTokenRef;
    const r: any = await createAdsWriter(o).create(plan(), LIMIT, "k2");
    expect(r.ok).toBe(true);
    const q = apiCalls(b.seen);
    expect(q).toHaveLength(1);
    expect(q[0]!.headers).not.toHaveProperty("developer-token");
  });
  it("sends nothing twice for one key", async () => {
    const { w, seen } = await rig();
    await w.create(plan(), LIMIT, "k1");
    const again: any = await w.create(plan(), LIMIT, "k1");
    expect(again.repeat).toBe(true);
    expect(apiCalls(seen)).toHaveLength(1);
  });
  it("validateOnly sends the flag and changes nothing", async () => {
    const { w, seen } = await rig();
    const r: any = await w.create(plan(), LIMIT, "k2", true);
    expect(r.written).toMatchObject({ applied: false,
      validatedOnly: true });
    expect(JSON.parse(apiCalls(seen)[0]!.body!).validateOnly).toBe(true);
  });
  it("refuses a budget over the limit, sending nothing", async () => {
    const { w, seen } = await rig();
    const r: any = await w.create(plan(), { ...LIMIT,
      dailyBudget: 100 }, "k3");
    expect(r.ok).toBe(false);
    expect(r.message).toContain("never raised");
    expect(apiCalls(seen)).toHaveLength(0);
  });
  it("refuses a started campaign from a faulty builder", async () => {
    const bad = (p: Plan) => {
      const d = buildPlan(p);
      (d.changes[1]!.operation as any).campaignOperation.create.status
        = "ENABLED";
      return d;
    };
    const { w, seen } = await rig({ build: bad });
    const r: any = await w.create(plan(), LIMIT, "k4");
    expect(r.ok).toBe(false);
    expect(r.message).toContain("PAUSED");
    expect(apiCalls(seen)).toHaveLength(0);
  });
  it("refuses a raised budget and an enabled ad from a builder", async () => {
    const bad = (p: Plan) => {
      const d = buildPlan(p);
      (d.changes[0]!.operation as any).campaignBudgetOperation.create
        .amountMicros = "999000000";
      return d;
    };
    const { w, seen } = await rig({ build: bad });
    const r: any = await w.create(plan(), LIMIT, "k5");
    expect(r.message).toContain("over the limit");
    expect(apiCalls(seen)).toHaveLength(0);
    const ops = toOps("1", buildPlan(plan()).changes);
    const ad = ops.find((o) => o.adGroupAdOperation)!;
    ad.adGroupAdOperation.create.status = "ENABLED";
    expect(mutateWhy(ops, LIMIT).join()).toContain("an ad must be");
  });
  it("refuses update and remove operations", () => {
    expect(mutateWhy([{ campaignOperation: { update: {},
      updateMask: "status" } }], LIMIT).join()).toContain("only create");
    expect(mutateWhy([{ campaignOperation: { remove: "x" } }], LIMIT)
      .length).toBe(1);
  });
  it("refuses a plan the limits break, and a currency clash", async () => {
    const { w, seen } = await rig();
    const bad: any = await w.create(plan({ adGroups: [] }), LIMIT, "k6");
    expect(bad.ok).toBe(false);
    const cur: any = await w.create(plan(), { ...LIMIT,
      currency: "USD" }, "k7");
    expect(cur.message).toContain("currency");
    expect(apiCalls(seen)).toHaveLength(0);
  });
  it("does not repeat a request that got no answer", async () => {
    const o = await oauthRig();
    const host = o.base.secrets as any;
    const sealed: any = await host.seal("operator", {
      purpose: "google-oauth", value: "dev-token-12345" });
    const x = o.run((r: any) => r.url === URL ? json(500, {
      error: { message: "boom" } }) : undefined);
    const w = createAdsWriter({ ...x.options,
      developerTokenRef: sealed.ref } as any);
    const a: any = await w.create(plan(), LIMIT, "k8");
    expect(a.ok).toBe(false);
    const b: any = await w.create(plan(), LIMIT, "k8");
    expect(b.message).toContain("check the account");
    expect(apiCalls(x.seen)).toHaveLength(1);
  });
  it("keeps secrets out of a refusal", async () => {
    const o = await oauthRig();
    const host = o.base.secrets as any;
    const sealed: any = await host.seal("operator", {
      purpose: "google-oauth", value: "dev-token-12345" });
    const x = o.run((r: any) => r.url === URL ? json(400, { error: {
      message: `bad ${o.s.access} dev-token-12345` } }) : undefined);
    const w = createAdsWriter({ ...x.options,
      developerTokenRef: sealed.ref } as any);
    const r: any = await w.create(plan(), LIMIT, "k9");
    expect(r.message).not.toContain(o.s.access);
    expect(r.message).not.toContain("dev-token-12345");
  });
});
