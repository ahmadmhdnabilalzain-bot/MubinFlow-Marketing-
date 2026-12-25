// What the Threads and Google Ads proofs share: the production host over
// an in-process PostgreSQL with scripted platform answers.
import { expect } from "vitest";
import { ADS_ORDER_STATE } from "@payroll/marketing-worker-service";
import { adsDoorsOf, adsFormStore, buildHost } from "../src";
import { pgRecords } from "../src/kv";
import { CLIENT, ENV, FULL, config, freshDb, hand } from "./kit";

export const seen: { url: string; body: string }[] = [];
export const res = (status: number, v: unknown) => ({ status, headers: {},
  body: new TextEncoder().encode(JSON.stringify(v)) });
export const script = { threadsDead: false, googleSpend: 25_000_000,
  pauseDown: false, token: "ok" as string, refuseWords: false,
  zone: "Asia/Dubai", currency: "AED", unreadable: "", status: "PAUSED",
  lost: "", found: true, names: new Set<string>(),
  reach: ["1111111111", "2222222222"] };

export async function threads(r: { url: string; body?: unknown }) {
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

export async function google(r: { url: string; method: string; body?:
    unknown }) {
  const u = new URL(r.url), body = String(r.body ?? "");
  seen.push({ url: r.url, body });
  if (u.host === "oauth2.googleapis.com" && u.pathname === "/token"
    && script.token !== "ok") return script.token === "down" ? res(503, {})
    : res(401, { error: script.token });
  if (u.host === "oauth2.googleapis.com") return res(200,
    { access_token: "ya29-access-0001", expires_in: 3600,
      refresh_token: "1//refresh-0001" });
  if (u.pathname.endsWith(":listAccessibleCustomers")) return res(200,
    { resourceNames: script.reach.map((x) => `customers/${x}`) });
  const id = /customers\/(\d+)/.exec(u.pathname)![1]!;
  if (u.pathname.endsWith(":mutate")) {
    const ops = JSON.parse(body).mutateOperations;
    if (!ops[0].campaignBudgetOperation) {
      return script.pauseDown ? res(503, {}) : res(200, {});
    }
    if (script.refuseWords) return res(400, { error: { message:
      "a headline was not taken", status: "INVALID_ARGUMENT" } });
    // as Google does: two campaigns or budgets cannot share a name
    const names = (ops as any[]).flatMap((o) => [o.campaignBudgetOperation,
      o.campaignOperation].map((x) => x?.create?.name)).filter(Boolean);
    if (names.some((n) => script.names.has(n))) return res(400, { error: {
      message: "duplicate name", status: "INVALID_ARGUMENT" } });
    // no answer comes back, whether or not Google made it
    if (script.lost) {
      if (script.lost === "made") for (const n of names) {
        script.names.add(n);
      }
      return res(503, {});
    }
    for (const n of names) script.names.add(n);
    return res(200, { mutateOperationResponses: [
      { campaignResult: { resourceName: `customers/${id}/campaigns/9` } },
      { adGroupAdResult: { resourceName:
        `customers/${id}/adGroupAds/5~6` } }] });
  }
  if (body.includes("customer_client")
    && id === script.unreadable) return res(503, {});
  if (body.includes("WHERE campaign.name =") && !script.found) {
    return res(200, { results: [] });
  }
  if (body.includes("FROM ad_group_ad WHERE")) return res(200, {
    results: [{ adGroupAd: { resourceName:
      `customers/${id}/adGroupAds/5~6` } }] });
  if (body.includes("campaign.status FROM campaign WHERE")) return res(200,
    { results: [{ campaign: { id: "9", name: "c",
      status: script.status } }] });
  if (body.includes("customer_client")) return res(200, { results: [{
    customerClient: { id, descriptiveName: `Bakery ${id[0]}`,
      manager: false, currencyCode: script.currency, level: "0",
      timeZone: script.zone } }] });
  const row = (id: string) => ({ segments: { date: "2026-12-08" },
    campaign: { id, name: "c" }, customer: { currencyCode: "AED" },
    metrics: { costMicros: String(script.googleSpend), clicks: "12",
      impressions: "300", conversions: 2 } });
  // the account holds our campaign and one of the client's own
  return res(200, { results: [row("9"), row("555")] });
}

export const ORIGIN = "https://app.example";
export async function world() {
  seen.length = 0;
  Object.assign(script, { lost: "", found: true,
    threadsDead: false, pauseDown: false,
    token: "ok", refuseWords: false, zone: "Asia/Dubai",
    currency: "AED", unreadable: "", status: "PAUSED",
    names: new Set<string>(),
    reach: ["1111111111", "2222222222"] });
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
export type SignIn = Record<string, (...a: unknown[]) => Promise<any>>;
export const of = (h: any, id: string) => h.built.signIn[id] as SignIn;
export const agreed = [{ wording: "yes", givenAt: "2026-12-07T09:00:00.000Z" }];

export async function signIn(h: any, id: "threads" | "google-ads") {
  const back = `${ORIGIN}/client/connect/${id}/return`;
  const a = await of(h, id).address!(CLIENT, { platform: id,
    redirectUri: back, seat: "seat-1" });
  expect(a.ok, JSON.stringify(a)).toBe(true);
  const state = new URL(a.url).searchParams.get("state");
  return { url: a.url as string, done: (who = CLIENT, seat = "seat-1") =>
    of(h, id).complete!(h.capabilities.link, who, { state, seat,
      code: "code-1", consents: agreed, accountLabelData: id }) };
}
export const connection = async (h: any, p: string) => {
  const c = await h.ports.store.get(CLIENT, "connection", p);
  return c.ok ? c.record : undefined;
};

export const FORM = { platforms: [{ platform: "google", adAccount: null }],
  goal: "visits", emirates: ["dubai"],
  languages: ["english", "modern-standard-arabic"],
  monthlyAdBudgetAed: 3000, tier: null };
export const SEARCH = { keywords: ["fresh bread dubai"], headlines:
  ["Fresh bread", "Baked at dawn", "Demo Bakery"], descriptions:
  ["Bread baked daily.", "Come and see us."] };
export const AD = (search: object = SEARCH) => [{ id: "cr-google",
  platform: "google" as const, text: { en: "Fresh bread daily",
    ar: "خبز طازج كل يوم" }, search: search as typeof SEARCH }];
/** The client's intake, with the page their ads send people to. */
export const intake = (h: any) => h.ports.store.create(CLIENT, "intake",
  { client: CLIENT, files: [], socialLinks: [], notesData: "",
    website: "https://bakery.example/",
    submittedAt: "2026-12-07T09:00:00.000Z" });
export const PLAN = { platform: "google" as const, adAccountId: "2222222222",
  dailyAed: 100, days: 30, totalAed: 3000 };

/** A client who linked Google, chose an account and wrote the words. */
export async function chosen(account = "2222222222") {
  const { h, time } = await world();
  await (await signIn(h, "google-ads")).done();
  const si = of(h, "google-ads"), rec = pgRecords(h.db, h.time.iso);
  const doors = await adsDoorsOf(h);
  await adsFormStore(h.db, h.time.iso).save(CLIENT, "o1", FORM);
  await rec.put(ADS_ORDER_STATE, `${CLIENT}/o1`,
    { plan: { startDate: "2026-12-08" }, built: {} });
  const made = await intake(h);
  expect(made, JSON.stringify(made)).toMatchObject({ ok: true });
  const pick = (id: string) => si.choose!(h.capabilities.link, CLIENT, id);
  await pick(account);
  const build = (day = "2026-12-08", search?: object,
    adAccountId = account) => doors.ports.writers.google!.build(CLIENT,
    "o1", { ...PLAN, adAccountId, startDate: day }, AD(search));
  const held = async (made: any) => rec.put(ADS_ORDER_STATE,
    `${CLIENT}/o1`, { plan: { startDate: "2026-12-08" },
      built: { google: made.built } });
  const renew = () => h.queue.handlers["grant-renewal"]!.run({ client:
    CLIENT, payload: { platform: "google-ads" } } as never, {} as never);
  const approval = { plan: "p", totalAed: 3000, by: "o", at: h.time.iso(),
    how: "client-signed-in" as const };
  const start = (made: any) => doors.ports.writers.google!.start(CLIENT,
    "o1", made.built, approval);
  return { h, time, si, doors, pick, build, held, renew, start };
}
