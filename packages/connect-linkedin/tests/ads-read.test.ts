// Ad spend by day and campaign: rows in the shared shape, fields not
// given as null, names and currency from their own pages, refusals in
// words. The stand-in answers; nothing here calls LinkedIn.
import { describe, expect, it } from "vitest";
import { AdSpendRow } from "@payroll/contract";
import { capabilityRecords, createLinkedInAdSpend } from "../src";
import { at, CLIENT, healthy, json, link, rig, scripted, type Handler }
  from "./kit";

const el = (day: number, id: string, over: object = {}) => ({
  dateRange: { start: { year: 2026, month: 12, day },
    end: { year: 2026, month: 12, day } },
  pivotValues: [`urn:li:sponsoredCampaign:${id}`], impressions: 900,
  clicks: 30, costInLocalCurrency: "19.91833",
  externalWebsiteConversions: 2, ...over });
const ask = { account: "502840441", from: "2026-12-01", to: "2026-12-03" };

async function build(elements: object[], extra: Handler[] = []) {
  const r = rig(healthy());
  await link(r);
  const s = scripted(
    at("GET", "adAccounts/502840441", () => json(200, { currency: "AED",
      name: "Acct" })),
    at("GET", /^adAccounts\/502840441\/adCampaigns\/\d+$/, (u) => json(
      200, { name: "Camp " + u.pathname.split("/").pop() })),
    at("GET", "adAnalytics", () => json(200, { elements })), ...extra);
  const reader = createLinkedInAdSpend({ store: r.host.ports.store,
    secrets: r.host.ports.secrets, adapter: r.host.capabilities.adapter,
    clock: r.host.ports.clock, http: s.http });
  return { reader, seen: s.seen, r };
}

describe("linkedin ad spend", () => {
  it("gives rows in the shared shape with name and currency",
    async () => {
      const { reader, seen, r } = await build([el(1, "11"),
        el(2, "11", { clicks: 5 }), el(2, "12")]);
      const a: any = await reader.readAdSpend(CLIENT, ask);
      expect(a.ok).toBe(true);
      a.read.rows.forEach((x: unknown) => AdSpendRow.parse(x));
      expect(a.read.rows).toHaveLength(3);
      expect(a.read.rows[0]).toEqual({ date: "2026-12-01",
        platform: "linkedin", campaignId: "11", campaignName: "Camp 11",
        spend: 19.91833, currency: "AED", impressions: 900, clicks: 30,
        conversions: 2 });
      const q = decodeURIComponent(seen.find((x) => x.url.includes(
        "adAnalytics"))!.url);
      expect(q).toContain("pivots=List(CAMPAIGN)");
      expect(q).toContain("timeGranularity=DAILY");
      expect(q).toContain("urn:li:sponsoredAccount:502840441");
      expect(q).toContain("start:(year:2026,month:12,day:1)");
      expect(seen[0]!.headers["linkedin-version"]).toBeTruthy();
      expect(JSON.stringify(a)).not.toContain(r.token);
    });
  it("a field not given is null, never 0; no cost drops the row",
    async () => {
      const { reader } = await build([el(1, "11", { clicks: undefined,
        externalWebsiteConversions: undefined }),
      el(2, "11", { costInLocalCurrency: undefined })]);
      const a: any = await reader.readAdSpend(CLIENT, ask);
      expect(a.read.rows).toHaveLength(1);
      expect(a.read.rows[0]).toMatchObject({ clicks: null,
        conversions: null, impressions: 900 });
      expect(a.read.notRead[0].what).toContain("spend of campaign 11");
    });
  it("names a campaign whose name could not be read", async () => {
    const s = scripted(
      at("GET", "adAccounts/502840441", () => json(200, {
        currency: "USD" })),
      at("GET", "adAnalytics", () => json(200, { elements: [el(1, "11")]
      })));
    const r = rig(healthy()); await link(r);
    const two = createLinkedInAdSpend({ store: r.host.ports.store,
      secrets: r.host.ports.secrets, adapter: r.host.capabilities.adapter,
      clock: r.host.ports.clock, http: s.http });
    const a: any = await two.readAdSpend(CLIENT, ask);
    expect(a.read.rows[0]).toMatchObject({ campaignName: "",
      currency: "USD" });
    expect(a.read.notRead.map((n: any) => n.what)).toContain(
      "name of campaign 11");
  });
  it("cuts a long span into 31 days", async () => {
    const { reader, seen } = await build([]);
    const a: any = await reader.readAdSpend(CLIENT, { ...ask,
      from: "2026-10-01", to: "2026-12-03" });
    expect(a.ok).toBe(true);
    expect(seen.filter((x) => x.url.includes("adAnalytics")).length)
      .toBe(3);
  });
  it("passes on a throttle and a refusal in words", async () => {
    const r = rig(healthy()); await link(r);
    const s = scripted(
      at("GET", "adAccounts/502840441", () => json(200, {
        currency: "AED" })),
      at("GET", "adAnalytics", () => json(429, { message: "slow down" },
        { "retry-after": "120" })));
    const reader = createLinkedInAdSpend({ store: r.host.ports.store,
      secrets: r.host.ports.secrets, adapter: r.host.capabilities.adapter,
      clock: r.host.ports.clock, http: s.http });
    const a: any = await reader.readAdSpend(CLIENT, ask);
    expect(a).toMatchObject({ ok: false, code: "rate-limited" });
    const n = s.seen.length;
    const b: any = await reader.readAdSpend(CLIENT, ask);
    expect(b.code).toBe("rate-limited");
    expect(s.seen.length).toBe(n);
  });
  it("refuses bad input and an unlinked client", async () => {
    const { reader } = await build([]);
    for (const bad of [{ ...ask, account: "1;x" },
      { ...ask, from: "2026-12-09" },
      { ...ask, from: "2026-01-01", to: "2026-12-31" }]) {
      const a: any = await reader.readAdSpend(CLIENT, bad);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    }
    const n: any = await reader.readAdSpend("nobody", ask);
    expect(n.code).toBe("not-linked");
  });
});

describe("the stated limit: no campaign is built here (4n)", () => {
  const WRITES = ["createCampaign", "updateCampaign", "createAudience",
    "activate", "setAccountLimit", "boost"];
  it("offers no advertising write, and says so in its records", () => {
    const caps = capabilityRecords();
    for (const op of WRITES) {
      const rows = caps.filter((c) => c.operation === op);
      expect(rows.length, op).toBeGreaterThan(0);
      expect(rows.every((c) => c.offered === false), op).toBe(true);
    }
  });
});
