// Ad spend by day and campaign: micro-currency made whole, the shared
// shape, fields not given as null, names and currency, refusals in
// words. The stand-in answers; nothing here calls Snapchat.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { AdSpendRow } from "@payroll/contract";
import { createSnapchatAdSpend } from "../src";
import { at, CLIENT, json, link, me, rig, scripted, type Handler }
  from "./kit";

const ACCT = randomUUID(), C1 = randomUUID(), C2 = randomUUID();
const day = (d: number, stats: object) => ({
  start_time: `2026-12-0${d}T00:00:00.000+04:00`,
  end_time: `2026-12-0${d + 1}T00:00:00.000+04:00`, stats });
const camp = (id: string, ts: object[]) => ({ id, type: "CAMPAIGN",
  granularity: "DAY", timeseries: ts });
const answer = (...c: object[]) => ({ request_status: "SUCCESS",
  timeseries_stats: [{ sub_request_status: "SUCCESS", timeseries_stat: {
    id: ACCT, type: "AD_ACCOUNT", granularity: "DAY",
    breakdown_stats: { campaign: c } } }] });
const full = { impressions: 5000, swipes: 120, spend: 12_500_000,
  conversion_purchases: 4 };
const ask = { account: ACCT, from: "2026-12-01", to: "2026-12-03" };

async function build(stats: (u: URL) => any, extra: Handler[] = []) {
  const r = rig([me]);
  await link(r);
  const s = scripted(
    at("GET", `/v1/adaccounts/${ACCT}`, () => json(200, {
      request_status: "SUCCESS", adaccounts: [{ sub_request_status:
        "SUCCESS", adaccount: { id: ACCT, currency: "AED" } }] })),
    at("GET", `/v1/adaccounts/${ACCT}/campaigns`, () => json(200, {
      request_status: "SUCCESS", campaigns: [
        { campaign: { id: C1, name: "Ramadan" } },
        { campaign: { id: C2, name: "Eid" } }] })),
    at("GET", `/v1/adaccounts/${ACCT}/stats`, (u) => stats(u)), ...extra);
  const reader = createSnapchatAdSpend({ store: r.host.ports.store,
    secrets: r.host.ports.secrets, adapter: r.host.capabilities.adapter,
    clock: r.host.ports.clock, http: s.http });
  return { reader, seen: s.seen, r };
}

describe("snapchat ad spend", () => {
  it("makes micro-currency whole and gives the shared shape",
    async () => {
      const { reader, seen, r } = await build(() => json(200, answer(
        camp(C1, [day(1, full), day(2, { ...full, spend: 1 })]),
        camp(C2, [day(1, full)]))));
      const a: any = await reader.readAdSpend(CLIENT, ask);
      expect(a.ok).toBe(true);
      a.read.rows.forEach((x: unknown) => AdSpendRow.parse(x));
      expect(a.read.rows).toHaveLength(3);
      expect(a.read.rows[0]).toEqual({ date: "2026-12-01",
        platform: "snapchat", campaignId: C1, campaignName: "Ramadan",
        spend: 12.5, currency: "AED", impressions: 5000, clicks: 120,
        conversions: 4 });
      expect(a.read.rows[1].spend).toBe(0.000001);
      const u = new URL(seen.find((x) => x.url.includes("/stats"))!.url);
      expect(u.searchParams.get("granularity")).toBe("DAY");
      expect(u.searchParams.get("breakdown")).toBe("campaign");
      expect(u.searchParams.get("start_time")).toBe(
        "2026-12-01T00:00:00.000");
      expect(u.searchParams.get("end_time")).toBe(
        "2026-12-04T00:00:00.000");
      expect(JSON.stringify(a)).not.toContain(r.token);
      expect(a.read.notRead.map((n: any) => n.what)).toContain(
        "conversions other than purchases");
    });
  it("a figure not given is null, never 0; no spend drops the row",
    async () => {
      const { reader } = await build(() => json(200, answer(camp(C1, [
        day(1, { spend: 3_000_000, impressions: 10 }),
        day(2, { impressions: 10 })]))));
      const a: any = await reader.readAdSpend(CLIENT, ask);
      expect(a.read.rows).toHaveLength(1);
      expect(a.read.rows[0]).toMatchObject({ spend: 3, clicks: null,
        conversions: null, impressions: 10 });
      expect(a.read.notRead.map((n: any) => n.what)).toContain(
        `spend of campaign ${C1} on 2026-12-02`);
    });
  it("cuts a long span into 31 days", async () => {
    const { reader, seen } = await build(() => json(200, answer()));
    const a: any = await reader.readAdSpend(CLIENT, { ...ask,
      from: "2026-10-01", to: "2026-12-03" });
    expect(a.ok).toBe(true);
    expect(seen.filter((x) => x.url.includes("/stats")).length).toBe(3);
  });
  it("passes on a too-large answer and a throttle in words",
    async () => {
      let status = 400;
      const { reader, seen } = await build(() => status === 400
        ? json(400, { request_status: "ERROR", error_code: "E9001",
          display_message: "Stats response is too large" })
        : json(429, { request_status: "ERROR" },
          { "retry-after": "90" }));
      const a: any = await reader.readAdSpend(CLIENT, ask);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("E9001");
      status = 429;
      const b: any = await reader.readAdSpend(CLIENT, ask);
      expect(b.code).toBe("rate-limited");
      const n = seen.length;
      const c: any = await reader.readAdSpend(CLIENT, ask);
      expect(c.code).toBe("rate-limited");
      expect(seen.length).toBe(n);
    });
  it("refuses bad input and an unlinked client", async () => {
    const { reader } = await build(() => json(200, answer()));
    for (const bad of [{ ...ask, account: "nope" },
      { ...ask, from: "2026-12-09" },
      { ...ask, from: "2026-01-01", to: "2026-12-31" }]) {
      const a: any = await reader.readAdSpend(CLIENT, bad);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    }
    const n: any = await reader.readAdSpend("nobody", ask);
    expect(n.code).toBe("not-linked");
  });
});
