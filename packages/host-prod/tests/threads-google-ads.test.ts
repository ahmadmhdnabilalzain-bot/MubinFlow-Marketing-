// Threads and Google Ads on the production host, end to end over an
// in-process PostgreSQL with scripted platform answers: sign-in, account
// choice, the campaign made paused, the approval, spend read from the
// client's own account, the pause, renewal and disconnect. Nothing
// leaves the machine.
import { describe, expect, it } from "vitest";
import { ADS_ORDER_STATE, queuedMessages }
  from "@payroll/marketing-worker-service";
import { adsDoorsOf, adsFormStore } from "../src";
import { pgRecords } from "../src/kv";
import { renewPass } from "../src/threads-renew";
import { CLIENT, ENV, FULL, config, freshDb, hand } from "./kit";
import { buildHost } from "../src";

const seen: { url: string; body: string }[] = [];
const res = (status: number, v: unknown) => ({ status, headers: {},
  body: new TextEncoder().encode(JSON.stringify(v)) });
const script = { threadsDead: false, googleSpend: 25_000_000 };

async function threads(r: { url: string; body?: unknown }) {
  const u = new URL(r.url);
  seen.push({ url: r.url, body: r.body ? new TextDecoder()
    .decode(r.body as Uint8Array) : "" });
  if (u.pathname === "/oauth/access_token") return res(200,
    { access_token: "TH-short-0001", user_id: 77 });
  if (u.pathname === "/access_token") return res(200,
    { access_token: "TH-long-000001", expires_in: 5_184_000 });
  if (u.pathname === "/refresh_access_token") return script.threadsDead
    ? res(400, { error: { message: "expired" } }) : res(200,
      { access_token: "TH-long-000002", expires_in: 5_184_000 });
  if (script.threadsDead) return res(401, { error: {} });
  return res(200, { id: "77", username: "demobakery" });
}

async function google(r: { url: string; method: string; body?: unknown }) {
  const u = new URL(r.url), body = String(r.body ?? "");
  seen.push({ url: r.url, body });
  if (u.host === "oauth2.googleapis.com") return res(200,
    { access_token: "ya29-access-0001", expires_in: 3600,
      refresh_token: "1//refresh-0001" });
  if (u.pathname.endsWith(":listAccessibleCustomers")) return res(200,
    { resourceNames: ["customers/1111111111", "customers/2222222222"] });
  const id = /customers\/(\d+)/.exec(u.pathname)![1]!;
  if (u.pathname.endsWith(":mutate")) {
    const ops = JSON.parse(body).mutateOperations;
    if (!ops[0].campaignBudgetOperation) return res(200, {});
    return res(200, { mutateOperationResponses: [
      { campaignResult: { resourceName: `customers/${id}/campaigns/9` } },
      { adGroupAdResult: { resourceName:
        `customers/${id}/adGroupAds/5~6` } }] });
  }
  if (body.includes("customer_client")) return res(200, { results: [{
    customerClient: { id, descriptiveName: `Bakery ${id[0]}`,
      manager: false, currencyCode: "AED", level: "0" } }] });
  return res(200, { results: [{ segments: { date: "2026-12-08" },
    campaign: { id: "9", name: "c" }, customer: { currencyCode: "AED" },
    metrics: { costMicros: String(script.googleSpend), clicks: "12",
      impressions: "300", conversions: 2 } }] });
}

const ORIGIN = "https://app.example";
async function world() {
  seen.length = 0;
  script.threadsDead = false;
  const app = { idSecret: "g-id", secretSecret: "g-secret" };
  const time = hand();
  const cfg = config({ app: { origin: ORIGIN },
    secrets: { ...FULL.secrets, "g-id": "G_ID", "g-secret": "G_SECRET" },
    connectors: { threads: { on: true, app, checkFiles: false },
      "google-ads": { on: true, app } } } as never);
  const r = await buildHost(cfg, { db: await freshDb(),
    env: { ...ENV, G_ID: "app-id-000001", G_SECRET: "app-secret-0001" },
    now: time, migrate: true,
    http: { threads, "google-ads": google } } as never);
  if (!r.ok) throw new Error(r.message);
  return { h: r.host, time };
}
type SignIn = Record<string, (...a: unknown[]) => Promise<any>>;
const of = (h: any, id: string) => h.built.signIn[id] as SignIn;
const agreed = [{ wording: "yes", givenAt: "2026-12-07T09:00:00.000Z" }];

async function signIn(h: any, id: "threads" | "google-ads") {
  const back = `${ORIGIN}/client/connect/${id}/return`;
  const a = await of(h, id).address!(CLIENT, { platform: id,
    redirectUri: back, seat: "seat-1" });
  expect(a.ok, JSON.stringify(a)).toBe(true);
  const state = new URL(a.url).searchParams.get("state");
  return { url: a.url as string, done: (who = CLIENT, seat = "seat-1") =>
    of(h, id).complete!(h.capabilities.link, who, { state, seat,
      code: "code-1", consents: agreed, accountLabelData: id }) };
}
const connection = async (h: any, p: string) => {
  const c = await h.ports.store.get(CLIENT, "connection", p);
  return c.ok ? c.record : undefined;
};

describe("Threads on the host", () => {
  it("links by sign-in, renews, asks once to reconnect, disconnects",
    async () => {
      const { h, time } = await world();
      const s = await signIn(h, "threads");
      expect(s.url).toContain("threads.com/oauth/authorize");
      expect((await s.done("another-client")).ok).toBe(false);
      expect((await s.done(CLIENT, "seat-2")).ok).toBe(false);
      expect(await s.done()).toMatchObject({ ok: true });
      expect((await connection(h, "threads"))!.state).toBe("linked");
      // a day later the pass puts one renewal, and it renews
      time.add(2 * 86_400_000);
      expect(await renewPass(h)).toBe(1);
      const run = () => h.queue.handlers["grant-renewal"]!.run({ client:
        CLIENT, payload: { platform: "threads" } } as never, {} as never);
      expect(await run()).toMatchObject({ ok: true });
      const kept = (await connection(h, "threads"))!;
      expect(kept.lapsesOn).toBeDefined();
      // far from its end it is not queued again
      expect(await renewPass(h)).toBe(0);
      // near the end and refused: lapsed, and the client is told once
      time.add(55 * 86_400_000);
      script.threadsDead = true;
      expect(await run()).toMatchObject({ ok: false, retryable: false });
      expect((await connection(h, "threads"))!.state).toBe("lapsed");
      const calls = seen.length;
      expect(await renewPass(h)).toBe(0);
      await renewPass(h);
      expect(seen.length).toBe(calls);
      const told = await queuedMessages(pgRecords(h.db, h.time.iso), CLIENT);
      expect(told).toHaveLength(1);
      expect(told[0]!.en).toContain("connect Threads again");
      expect(await h.ports.connector.unlink(h.capabilities.link, CLIENT,
        "threads")).toMatchObject({ ok: true });
      expect((await connection(h, "threads"))!.state).toBe("revoked");
    });
});

const FORM = { platforms: [{ platform: "google", adAccount: null }],
  goal: "visits", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 3000, tier: null };
const WORDS = { finalUrl: "https://bakery.example/",
  keywords: ["fresh bread dubai"], headlines: ["Fresh bread",
    "Baked at dawn", "Demo Bakery"], descriptions: ["Bread baked daily.",
    "Come and see us."], wholeUae: false };
const PLAN = { platform: "google" as const, adAccountId: "2222222222",
  dailyAed: 100, days: 30, totalAed: 3000 };

describe("Google Ads on the host", () => {
  it("takes a client from sign-in to a paused campaign, an approved "
    + "start, spend, pause and disconnect", async () => {
    const { h } = await world();
    const s = await signIn(h, "google-ads");
    expect(s.url).toContain("access_type=offline");
    expect(await s.done()).toMatchObject({ ok: true });
    const si = of(h, "google-ads");
    const found = await si.accounts!(CLIENT);
    expect(found.accounts.map((a: any) => a.id))
      .toEqual(["1111111111", "2222222222"]);
    expect(found.customer).toBeUndefined();
    const doors = await adsDoorsOf(h);
    const ports = doors.ports, rec = pgRecords(h.db, h.time.iso);
    await adsFormStore(h.db, h.time.iso).save(CLIENT, "o1", FORM);
    await rec.put(ADS_ORDER_STATE, `${CLIENT}/o1`,
      { plan: { startDate: "2026-12-08" } });
    // nothing is linked for the order until the client chooses
    expect((await ports.accounts.linked(CLIENT, "o1"))
      .filter((a) => a.platform === "google")).toEqual([]);
    expect(await si.choose!(h.capabilities.link, CLIENT, "3333333333",
      WORDS)).toMatchObject({ ok: false });
    expect(await si.choose!(h.capabilities.link, CLIENT, "2222222222",
      WORDS)).toMatchObject({ ok: true });
    expect(await ports.accounts.linked(CLIENT, "o1")).toMatchObject([
      { platform: "google", accountId: "2222222222", owned: true }]);
    const writer = ports.writers.google!;
    // Dubai only, and the whole UAE not agreed: nothing is built
    expect(await writer.build(CLIENT, "o1", PLAN, [])).toMatchObject({
      ok: false, why: expect.stringContaining("whole UAE") });
    await si.choose!(h.capabilities.link, CLIENT, "2222222222",
      { ...WORDS, wholeUae: true });
    const made = await writer.build(CLIENT, "o1", PLAN, []);
    expect(made).toMatchObject({ ok: true, built: { status: "paused",
      campaignId: "9", totalAed: 3000 } });
    const sent = seen.filter((x) => x.url.endsWith(":mutate"));
    expect(sent).toHaveLength(1);
    expect(sent[0]!.url).toContain("/customers/2222222222/");
    expect(sent[0]!.body).not.toContain('"ENABLED","advertising');
    expect(sent[0]!.body).toContain('"endDateTime":"2027-01-06 23:59:59"');
    if (!made.ok) return;
    const approval = { plan: "p", totalAed: 3000, by: "o", at: h.time.iso(),
      how: "client-signed-in" as const };
    await expect(writer.start(CLIENT, "o1", made.built,
      { ...approval, totalAed: 10 })).rejects.toThrow(/approval/);
    await writer.start(CLIENT, "o1", made.built, approval);
    expect(seen.at(-1)!.body).toContain('"status":"ENABLED"');
    expect(await ports.run.spend(CLIENT, "o1", "google", "9", "2026-12-08"))
      .toEqual({ spentAed: 25, results: 2 });
    await expect(ports.run.spend(CLIENT, "o2", "google", "9", "2026-12-08"))
      .rejects.toThrow(/not a campaign of this order/);
    expect(await ports.run.totals(CLIENT, "o1", "google", "2026-12-01",
      "2026-12-08")).toMatchObject({ spendAed: 25, clicks: 12 });
    await ports.run.pause(CLIENT, "o1", "google", "9");
    expect(seen.at(-1)!.body).toContain('"status":"PAUSED"');
    expect(await h.ports.connector.unlink(h.capabilities.link, CLIENT,
      "google-ads")).toMatchObject({ ok: true });
    // our campaign was paused again before the sign-in was revoked
    const order = seen.map((x) => x.url);
    expect(order.at(-1)).toContain("/revoke");
    expect(seen.at(-2)!.body).toContain('"status":"PAUSED"');
    expect((await connection(h, "google-ads"))!.state).toBe("revoked");
    expect((await ports.accounts.linked(CLIENT, "o1"))
      .filter((a) => a.platform === "google")).toEqual([]);
  });
});
