// `readSpend` of the connector reads ad spend through the ad reader and
// gives the port's entries. The stand-in answers; nothing here calls
// Snapchat.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { at, CLIENT, json, link, me, rig } from "./kit";

const ACCT = randomUUID(), C1 = randomUUID();
const day = (d: number) => ({ start_time:
  `2026-12-0${d}T00:00:00.000+04:00`, end_time:
  `2026-12-0${d + 1}T00:00:00.000+04:00`, stats: { impressions: 5000,
  swipes: 120, spend: 12_500_000, conversion_purchases: 4 } });
const ask = { platform: "snapchat", account: ACCT, from: "2026-12-01",
  to: "2026-12-02" };

async function ready() {
  const r = rig([me,
    at("GET", `/v1/adaccounts/${ACCT}`, () => json(200, {
      request_status: "SUCCESS", adaccounts: [{ sub_request_status:
        "SUCCESS", adaccount: { id: ACCT, currency: "AED" } }] })),
    at("GET", `/v1/adaccounts/${ACCT}/campaigns`, () => json(200, {
      request_status: "SUCCESS", campaigns: [{ campaign: { id: C1,
        name: "Ramadan" } }] })),
    at("GET", `/v1/adaccounts/${ACCT}/stats`, () => json(200, {
      request_status: "SUCCESS", timeseries_stats: [{
        sub_request_status: "SUCCESS", timeseries_stat: { id: ACCT,
          type: "AD_ACCOUNT", granularity: "DAY", breakdown_stats: {
            campaign: [{ id: C1, type: "CAMPAIGN", granularity: "DAY",
              timeseries: [day(1), day(2)] }] } } }] }))]);
  await link(r);
  return r;
}

describe("snapchat readSpend", () => {
  it("gives the port's entries", async () => {
    const r = await ready();
    const a: any = await r.connector.readSpend(CLIENT, ask as never);
    expect(a.ok).toBe(true);
    expect(a.spend).toEqual(["2026-12-01", "2026-12-02"].map((d) => ({
      platform: "snapchat-ads", campaign: C1, day: d,
      reported: { value: "12.5", currency: "AED" } })));
  });
  it("refuses another platform and a bad account", async () => {
    const r = await ready();
    expect(await r.connector.readSpend(CLIENT, { ...ask,
      platform: "x" } as never)).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(await r.connector.readSpend(CLIENT, { ...ask,
      account: "no" } as never)).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
});
