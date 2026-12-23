// What each key has done is kept in the store, so a restart or a second
// host does not send the same campaign again; and only the UAE's people
// are targeted, never those merely interested in it.
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { buildPlan, createAdsWriter, mutateWhy, toOps } from "../src";
import { LIMIT, plan } from "./gads-plan-kit";
import { json } from "./kit";
import { apiCalls, oauthRig } from "./oauth-kit";

async function writers(answer: (n: number) => any) {
  const o = await oauthRig();
  const store = marketingMemoryHost().ports.store;
  let n = 0;
  const x = o.run((r: any) => r.url.endsWith("googleAds:mutate")
    ? answer(++n) : undefined);
  // Each call is a fresh writer, as after a restart.
  const make = () => createAdsWriter({ ...x.options, store,
    client: "demo-bakery" });
  return { make, seen: x.seen };
}
const made = () => json(200, { mutateOperationResponses: [{
  campaignResult: { resourceName:
    "customers/1234567890/campaigns/77" } }] });

describe("a key across restarts", () => {
  it("a repeat returns the first result and sends nothing", async () => {
    const w = await writers(made);
    await w.make().create(plan(), LIMIT, "k1");
    const r: any = await w.make().create(plan(), LIMIT, "k1");
    expect(r).toMatchObject({ ok: true, repeat: true,
      written: { campaign: "customers/1234567890/campaigns/77" } });
    expect(apiCalls(w.seen)).toHaveLength(1);
  });
  it("after no clear answer nothing is sent again", async () => {
    const w = await writers(() => json(503, {}));
    await w.make().create(plan(), LIMIT, "k1");
    const r: any = await w.make().create(plan(), LIMIT, "k1");
    expect(r.message).toContain("outcome unknown");
    expect(apiCalls(w.seen)).toHaveLength(1);
  });
  it("a request Google refused may be sent again", async () => {
    const w = await writers((n) => n === 1 ? json(400, {}) : made());
    await w.make().create(plan(), LIMIT, "k1");
    expect(await w.make().create(plan(), LIMIT, "k1"))
      .toMatchObject({ ok: true, repeat: false });
  });
  it("the same key for another plan is refused", async () => {
    const w = await writers(made);
    await w.make().create(plan(), LIMIT, "k1");
    const other = plan({ callouts: ["Open late"] });
    expect(await w.make().create(other, LIMIT, "k1"))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(apiCalls(w.seen)).toHaveLength(1);
  });
});

describe("presence only", () => {
  const ops = () => toOps("1", buildPlan(plan()).changes);
  const camp = (o: any[]) => o.find((x) => x.campaignOperation)
    .campaignOperation.create;
  it("a campaign targets people in the UAE, not those interested", () => {
    expect(camp(ops()).geoTargetTypeSetting)
      .toEqual({ positiveGeoTargetType: "PRESENCE" });
    expect(mutateWhy(ops(), LIMIT)).toEqual([]);
  });
  it.each([undefined, { positiveGeoTargetType: "PRESENCE_OR_INTEREST" }])(
    "%j is not sent", (setting) => {
      const o = ops();
      camp(o).geoTargetTypeSetting = setting;
      expect(mutateWhy(o, LIMIT).join()).toContain("presence only");
    });
});
