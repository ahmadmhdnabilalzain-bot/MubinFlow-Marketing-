// Spend reaches the records: the ad platform's name, the ad account of
// the plan and Snapchat's campaign id turned into ours.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createSnapchatConnector } from "../src";
import { ourCampaign, readIntoRecords } from
  "../../marketing/tests/marketing/services/spend-kit";
import { at, CLIENT, json, link, me, rig, scripted } from "./kit";

const ACCT = randomUUID(), C1 = randomUUID();
const ok = (v: object) => json(200, { request_status: "SUCCESS", ...v });

describe("snapchat spend into the records", () => {
  it("keeps the day's spend under our campaign", async () => {
    const r = rig([me]);
    await link(r);
    const s = scripted(
      at("GET", `/v1/adaccounts/${ACCT}`, () => ok({ adaccounts: [{
        sub_request_status: "SUCCESS",
        adaccount: { id: ACCT, currency: "AED" } }] })),
      at("GET", `/v1/adaccounts/${ACCT}/campaigns`, () => ok({ campaigns: [
        { campaign: { id: C1, name: "Eid" } }] })),
      at("GET", `/v1/adaccounts/${ACCT}/stats`, () => ok({
        timeseries_stats: [{ sub_request_status: "SUCCESS",
          timeseries_stat: { id: ACCT, breakdown_stats: { campaign: [{
            id: C1, timeseries: [{
              start_time: "2026-12-03T00:00:00.000+04:00",
              end_time: "2026-12-04T00:00:00.000+04:00",
              stats: { spend: 12_500_000 } }] }] } } }] })));
    const c = createSnapchatConnector({ store: r.host.ports.store,
      secrets: r.host.ports.secrets, adapter: r.host.capabilities.adapter,
      clock: r.host.ports.clock, http: s.http } as never).connector;
    const ours = await ourCampaign(r.host.ports.store, CLIENT,
      "snapchat-ads", C1, { adAccount: ACCT });
    const got = await readIntoRecords(r.host.ports, c, CLIENT);
    expect(got.out).toMatchObject({ read: ["snapchat-ads"], unread: [],
      kept: 1 });
    expect(got.entries).toEqual([{ platform: "snapchat-ads",
      campaign: ours, day: "2026-12-03", aed: "12.50" }]);
  });
});
