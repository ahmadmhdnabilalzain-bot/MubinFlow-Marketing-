// Review of the paid door (LEDGER 4vd): nothing goes live, and the
// session and link guards of the connector. Against a scripted
// Snapchat; nothing live is called.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { marketingMintCapabilities } from
  "../../marketing/src/marketing/ports/capability";
import {
  at, CLIENT, json, link, me, rig, text, type Handler,
} from "./kit";

const ACCT = randomUUID(), CAMP = randomUUID(), SQUAD = randomUUID();
const SPEC = "7d0a0000-0000-4000-8000-0000000000e1";
const AUD = "7d0a0000-0000-4000-8000-0000000000a1";
const CR = "7d0a0000-0000-4000-8000-0000000000c1";
const AUD2 = "7d0a0000-0000-4000-8000-0000000000a2";
const say = (l: string, r: any, n: number) => console
  .log(`PROOF snapchat | ${l} | ok=${r.ok} code=${r.code ?? "-"} | ${
    String(r.message ?? "").slice(0, 80)} | writes=${n}`);
const KEY = (n: number) => `grd-key-${String(n).padStart(8, "0")}`;
const aud = (id: string) => ({ id, client: CLIENT, platform: "snapchat-ads",
  name: "UAE", source: "targeting", settings: {}, targeting: {
    locations: ["AE"], languages: ["en"], interests: [] } });
const spec = (): any => ({ id: SPEC, client: CLIENT,
  period: "2026-12-01-31d", statusAtCreation: "paused", common: {
    objective: "awareness", budget: { amount: "50.00", per: "day" },
    total: "300.00", schedule: { start: "2026-12-10T08:00:00.000Z",
      end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD, AUD2],
    placements: ["feed"], bidding: { strategy: "lowest-cost" },
    creative: [CR], tracking: { utm: {} } },
  platform: { platform: "snapchat-ads", settings: { adAccount: ACCT,
    limit: "500.00" } } });

type Opts = { campaignLive?: boolean; squadLive?: boolean };
function snap(o: Opts = {}) {
  const posts: string[] = [], puts: { path: string; body: any }[] = [];
  const hs: Handler[] = [me,
    at("GET", `/v1/adaccounts/${ACCT}`, () => json(200, {
      request_status: "SUCCESS", adaccounts: [{ sub_request_status:
        "SUCCESS", adaccount: { id: ACCT, status: "ACTIVE",
          currency: "AED" } }] })),
    at("POST", /\/adaccounts\/[^/]+\/campaigns$/, (u) => {
      posts.push(u.pathname);
      return json(200, { request_status: "SUCCESS", campaigns: [{
        sub_request_status: "SUCCESS", campaign: { id: CAMP, status:
          o.campaignLive ? "ACTIVE" : "PAUSED" } }] });
    }),
    at("POST", /\/campaigns\/[^/]+\/adsquads$/, (u) => {
      posts.push(u.pathname);
      return json(200, { request_status: "SUCCESS", adsquads: [{
        sub_request_status: "SUCCESS", adsquad: { id: SQUAD, status:
          o.squadLive ? "ACTIVE" : "PAUSED" } }] });
    }),
    at("PUT", /\/(adaccounts\/[^/]+\/campaigns|campaigns\/[^/]+\/adsquads)$/,
      (u, r) => {
        puts.push({ path: u.pathname, body: JSON.parse(text(r)) });
        return json(200, { request_status: "SUCCESS" });
      })];
  return { hs, posts, puts };
}
async function ready(o: Opts = {}) {
  const s = snap(o), r = rig(s.hs);
  await link(r);
  for (const id of [AUD, AUD2]) await r.host.ports.store.create(CLIENT,
    "audience-spec", aud(id) as never);
  const run = (n: number) => r.connector.createCampaign(
    r.host.capabilities.worker, CLIENT, { idempotencyKey: KEY(n),
      spec: spec() } as never) as Promise<any>;
  return { r, s, run };
}

describe("guard: nothing goes live", () => {
  it("a campaign that comes back ACTIVE is paused at once, once",
    async () => {
      const x = await ready({ campaignLive: true });
      const a = await x.run(1);
      say("campaign ACTIVE", a, x.s.puts.length);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("not paused");
      expect(x.s.puts).toHaveLength(1);
      expect(x.s.puts[0]!.path).toBe(`/v1/adaccounts/${ACCT}/campaigns`);
      expect(x.s.puts[0]!.body.campaigns[0]).toMatchObject({ id: CAMP,
        status: "PAUSED" });
      expect(x.s.posts).toHaveLength(1);
    });
  it("an ad squad that comes back ACTIVE is paused at once, once",
    async () => {
      const x = await ready({ squadLive: true });
      const a = await x.run(2);
      say("ad squad ACTIVE", a, x.s.puts.length);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(x.s.puts).toHaveLength(1);
      expect(x.s.puts[0]!.path).toBe(`/v1/campaigns/${CAMP}/adsquads`);
      expect(x.s.puts[0]!.body.adsquads[0]).toMatchObject({ id: SQUAD,
        status: "PAUSED" });
    });
});

const APP = "app-id-4242", SEC = "s3cret-grd";
type Tok = { n: number; used: Set<string> };
/** A token address that takes each refresh token once, as a rotating
 * one does; the first read of the link and the clock can be bent. */
async function session() {
  const t: Tok = { n: 0, used: new Set() };
  const minted = marketingMintCapabilities({}, ["platform-app"]);
  if (!minted.ok) throw new Error("mint");
  const app = { holder: "operator", idRef: "", secretRef: "",
    adapter: minted.capabilities.adapter };
  let down = false, dropOnToken = false;
  let hold: (() => void) | undefined, armed = false;
  let reached: () => void = () => {};
  const gate = new Promise<void>((go) => { hold = go; });
  const atGate = new Promise<void>((go) => { reached = go; });
  const r = rig([me, at("POST", "/login/oauth2/access_token", (_u, q) => {
    const rt = new URLSearchParams(text(q)).get("refresh_token") ?? "";
    if (t.used.has(rt)) return json(400, { error: "invalid_grant" });
    t.used.add(rt); t.n += 1;
    if (dropOnToken) down = true;
    return json(200, { access_token: `ACC-${t.n}-${"x".repeat(12)}`,
      refresh_token: `REF-${t.n}-${"y".repeat(12)}`, expires_in: 3600 });
  })], (h) => ({ app, clock: { now: async () => {
    if (armed) { armed = false; reached(); await gate; }
    return down ? { ok: false, code: "unavailable",
      message: "no clock" } : h.ports.clock.now();
  } } } as never));
  const seal = async (v: string) => ((await r.host.ports.secrets.seal(
    "operator", { purpose: "platform-app", value: v })) as any).ref;
  app.idRef = await seal(APP); app.secretRef = await seal(SEC);
  return { r, t, atGate, hold: () => hold?.(),
    arm: () => { armed = true; },
    dropOnToken: () => { dropOnToken = true; },
    up: () => { down = false; dropOnToken = false; } };
}

describe("guard: the session", () => {
  it("a call that read the link before another renewed it does not "
    + "use the refresh token it read", async () => {
    const s = await session();
    await link(s.r, { refreshToken: s.r.refresh, expiresIn: 30 });
    s.arm();
    const late = s.r.connector.accountState(CLIENT, "snapchat");
    await s.atGate;
    const first: any = await s.r.connector.accountState(CLIENT,
      "snapchat");
    expect(first.ok).toBe(true);
    expect(s.t.n).toBe(1);
    s.hold();
    expect(await late).toMatchObject({ ok: true });
    expect(s.t.n).toBe(1);
  });
  it("a clock that fails during a renewal never stores a 1970 "
    + "expiry", async () => {
    const s = await session();
    await link(s.r, { refreshToken: s.r.refresh, expiresIn: 30 });
    s.dropOnToken();
    await s.r.connector.accountState(CLIENT, "snapchat");
    expect(s.t.n).toBe(1);
    s.up();
    const again: any = await s.r.connector.accountState(CLIENT,
      "snapchat");
    expect(again.ok).toBe(true);
    expect(s.t.n).toBe(1);
  });
});

describe("guard: link", () => {
  it("an expected handle of '@' alone is refused", async () => {
    const r = rig([at("GET", "/v1/public_profiles/my_profile", () =>
      json(200, { request_status: "SUCCESS", public_profile: {
        id: randomUUID(), display_name: "No handle" } }))]);
    expect(await link(r, { expectedHandle: "@" })).toMatchObject({
      ok: false, code: "invalid-input" });
  });
});
