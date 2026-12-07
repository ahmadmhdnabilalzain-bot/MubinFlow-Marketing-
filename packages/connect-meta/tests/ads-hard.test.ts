// The paid side under the same rules as publishing: a request with no
// answer is never sent twice, a key is claimed once across
// connectors, and no token reaches a message.
import { describe, expect, it } from "vitest";
import { createMetaConnector, storeLedger } from "../src";
import { marketingMemoryHost } from "../../marketing/src/marketing";
import { scripted, START } from "./kit";
import { at, healthy, link } from "./wkit";
import {
  ads, ACCT, aud, AUD, CLIENT, ready, spec,
} from "./adskit";

const KEY = (n: number) => `hard-key-${String(n).padStart(8, "0")}`;
const UNKNOWN = "outcome unknown: look at the account";
const down = (state: { on: boolean }, match: RegExp) =>
  (q: { method: string; url: string }) => {
    if (state.on && q.method === "POST" && match.test(
      new URL(q.url).pathname)) throw new Error("connection reset");
    return undefined;
  };

describe("a spend-capable request with no answer is never resent", () => {
  it("the account's limit", async () => {
    const lost = { on: true };
    const h = ads({ hook: down(lost, new RegExp(`act_${ACCT}$`)) });
    const { r, w } = await ready(h);
    const i = { idempotencyKey: KEY(1), platform: "meta-ads",
      amount: "200.00" };
    expect(await r.connector.setAccountLimit(w, CLIENT, i as never))
      .toMatchObject({ ok: false });
    lost.on = false;
    const again: any = await r.connector.setAccountLimit(w, CLIENT,
      i as never);
    expect(again).toMatchObject({ ok: false, message: UNKNOWN });
    expect(h.seen.posts).toHaveLength(0);
  });
  it("switching on; pausing is safe to repeat", async () => {
    const lost = { on: true };
    const h = ads({ hook: down(lost, /\/9101$/) });
    const { r, w } = await ready(h);
    const made: any = await r.connector.createCampaign(w, CLIENT,
      { idempotencyKey: KEY(2), spec: spec() });
    await r.host.ports.store.create(CLIENT, "platform-campaign",
      made.campaign);
    const on = { idempotencyKey: KEY(3), campaignId: made.campaign.id };
    expect(await r.connector.activate(w, CLIENT, on)).toMatchObject({
      ok: false });
    lost.on = false;
    const n = h.seen.posts.length;
    expect(await r.connector.activate(w, CLIENT, on)).toMatchObject({
      ok: false, message: UNKNOWN });
    expect(h.seen.posts.length).toBe(n);
    lost.on = true;
    const off = { idempotencyKey: KEY(4), campaignId: made.campaign.id };
    h.hook = undefined;
    expect(await r.connector.pause(w, CLIENT, off)).toMatchObject({
      ok: true });
  });
  it("lowering a campaign", async () => {
    const lost = { on: false };
    const h = ads({ current: { daily_budget: "5000",
      spend_cap: "30000" }, hook: down(lost, /\/9\d+$/) });
    const { r, w } = await ready(h);
    const c: any = await r.connector.createCampaign(w, CLIENT,
      { idempotencyKey: KEY(5), spec: spec() });
    await r.host.ports.store.create(CLIENT, "platform-campaign",
      c.campaign);
    lost.on = true;
    const low = spec({}, { budget: { amount: "40.00", per: "day" },
      total: "200.00" });
    const i = { idempotencyKey: KEY(6), campaignId: c.campaign.id,
      spec: low };
    expect(await r.connector.updateCampaign(w, CLIENT, i))
      .toMatchObject({ ok: false });
    lost.on = false;
    const n = h.seen.posts.length;
    expect(await r.connector.updateCampaign(w, CLIENT, i))
      .toMatchObject({ ok: false, message: UNKNOWN });
    expect(h.seen.posts.length).toBe(n);
  });
  it("a boost", async () => {
    const lost = { on: true };
    const h = ads({ hook: down(lost, /\/adsets$/) });
    const { r, w } = await ready(h);
    const i = { idempotencyKey: KEY(7), platform: "meta-ads",
      platformPostId: "1001_501", amount: "60.00", total: "90.00",
      meta: { limit: "100.00", specialAdCategories: ["NONE"],
        optimizationGoal: "LINK_CLICKS", billingEvent: "IMPRESSIONS",
        countries: ["AE"], days: 3, objective: "traffic" } };
    expect(await r.connector.boost(w, CLIENT, i as never)).toMatchObject(
      { ok: false });
    lost.on = false;
    const n = h.seen.posts.length;
    expect(await r.connector.boost(w, CLIENT, i as never)).toMatchObject(
      { ok: false, message: UNKNOWN });
    expect(h.seen.posts.length).toBe(n);
  });
});

describe("a limit is the ad platform's", () => {
  it("another platform's limit is not offered, and nothing is sent",
    async () => {
      const { r, w, h } = await ready();
      for (const platform of ["instagram", "facebook"]) {
        expect(await r.connector.setAccountLimit(w, CLIENT, {
          idempotencyKey: KEY(20), platform, amount: "100.00" } as never))
          .toMatchObject({ ok: false, code: "operation-not-offered" });
      }
      expect(h.seen.posts).toHaveLength(0);
    });
});

describe("the paid side over one Store", () => {
  /** Two connectors, one Store, one ledger in it. */
  async function two() {
    const h = ads();
    const host = marketingMemoryHost({ start: START });
    const s = scripted(...h.handlers);
    const opts = { store: host.ports.store, secrets: host.ports.secrets,
      adapter: host.capabilities.adapter, clock: host.ports.clock,
      http: s.http, ledger: storeLedger(host.ports.store) };
    const a = createMetaConnector(opts), b = createMetaConnector(opts);
    const l: any = await a.connector.link(host.capabilities.link, CLIENT, {
      platform: "facebook", wayIn: "operator-app", credential:
        "USER-1234567890", accountLabelData: "Bakery", consents: [] } as never);
    expect(l.ok).toBe(true);
    await host.ports.store.create(CLIENT, "audience-spec", aud());
    return { h, host, a, b, w: host.capabilities.worker };
  }
  it("the chosen account is kept in the ledger, for both", async () => {
    const t = await two();
    const u: any = await (t.a as any).ads.useAccount(t.w, CLIENT,
      { adAccount: `act_${ACCT}` });
    expect(u.ok).toBe(true);
    const r: any = await (t.b as any).ads.readLimit(CLIENT);
    expect(r.ok).toBe(true);
  });
  it("a plan made through two connectors at once is made once",
    async () => {
      const t = await two();
      await (t.a as any).ads.useAccount(t.w, CLIENT,
        { adAccount: `act_${ACCT}` });
      const i = { idempotencyKey: KEY(8), spec: spec() };
      const [x, y]: any[] = await Promise.all([
        t.a.connector.createCampaign(t.w, CLIENT, i),
        t.b.connector.createCampaign(t.w, CLIENT, i)]);
      expect([x.ok, y.ok].filter(Boolean)).toHaveLength(1);
      expect(t.h.seen.posts.filter((p) => p.path.endsWith("/campaigns")))
        .toHaveLength(1);
    });
});

describe("no token reaches a message on the paid side", () => {
  it("Meta's words are scrubbed", async () => {
    const h = ads();
    const { r, w } = await ready(h);
    h.hook = (q) => /act_/.test(q.url) && q.method === "POST"
      ? { status: 400, headers: {}, body: new TextEncoder().encode(
        JSON.stringify({ error: { code: 100, message:
          `bad ${q.headers.authorization!.slice(7)}` } })) } : undefined;
    const a: any = await r.connector.createCampaign(w, CLIENT,
      { idempotencyKey: KEY(9), spec: spec() });
    expect(a.ok).toBe(false);
    expect(a.message).toContain("[token]");
    expect(JSON.stringify(a)).not.toContain(r.token);
  });
});
void at; void healthy; void link; void AUD;
