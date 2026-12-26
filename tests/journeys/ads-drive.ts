// What the ads management journeys share (LEDGER 4un, 4sy, 4uo): the
// platform as RECORDED doors (every call logged, no network, no real
// ad account), the client's form, and the client's moves through the
// production door: the form record, the signed-in acts, the jobs table
// at later instants and the reply step. Nothing here is a real platform.
import { marketingFixture } from "../../packages/marketing/src/marketing";
import { actAds, adsViewOf, type AdsSeams } from "../../packages/host-prod/src";
import { adsFormStore } from "../../packages/host-prod/src/ads-form";
import { handInAdFiles } from "./ad-files";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import {
  queuedMessages, runJobs, standInCreatives, type AdsInbound, type JobEnv,
} from "../../packages/worker-service/src";
import { saveProfile } from "./profile";
import { giveAdFiles } from
  "../../packages/host-prod/tests/ads-files-kit";
import { payAndStart, signUp, type World } from "./world";

export const FORM = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "enquiries", emirates: ["dubai"], languages: ["english",
    "emirati-arabic"], monthlyAdBudgetAed: 3000, tier: null,
  accounts: { "meta-page": "yes" },
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };

/** The recorded platform: what it was asked, what it "spent" on each
 * Gulf day (set by the journey), the comments waiting, what was sent. */
export function recordedPlatform() {
  const log: string[] = [], spend = new Map<string, number>();
  const inbox: AdsInbound[] = [], sent: string[] = [];
  // the creative maker is a recorded stand-in here (4sm): a paid order
  // on the production door has no canned maker (WLA-01)
  const seams: AdsSeams = { creatives: standInCreatives,
    accounts: { linked: async () => [{ platform: "meta" as const,
      accountId: "acct-meta", username: "demobakery", owned: true }],
    connectUrl: async (_c, _o, p) => `https://connect.example.test/${p}` },
    writers: { meta: {
      build: async (_c, _o, p) => { log.push("build");
        return { ok: true as const, built: { platform: "meta" as const,
          campaignId: "cmp-1", status: "paused" as const,
          dailyAed: p.dailyAed, totalAed: p.totalAed } }; },
      start: async () => { log.push("start"); } } },
    run: { spend: async (_c, _o, _p, _id, day) => ({
      spentAed: spend.get(day) ?? 0, results: 1 }),
    pause: async () => { log.push("pause"); },
    totals: async (_c, _o, _p, from, to) => {
      let spendAed = 0;
      for (const [d, v] of spend) if (d >= from && d <= to) spendAed += v;
      return { spendAed, reach: 1000 + spendAed * 5,
        clicks: 40 + spendAed / 5, results: 4 + spendAed / 100 };
    } },
    doors: { meta: { read: async () => inbox,
      write: async (_c, _o, _to, text) => { sent.push(text); return true; } } },
  };
  return { seams, log, spend, inbox, sent };
}

/** The client's approved plan for the order's period, its charge paid:
 * the lifecycle's own step before anything that spends (the spend rule
 * reads it; nothing here makes the rule weaker). */
async function approvePlan(w: World, client: string, order: string) {
  const period = /\d{4}-\d{2}-\d{2}-\d+d$/.exec(order)![0];
  const store = w.h.ports.store;
  const charge = "00000000-0000-4000-8000-00000000d002";
  const made = await store.create(client, "charge", {
    ...marketingFixture("charge"), client, id: charge,
    state: "succeeded" } as never);
  const plan = await store.create(client, "plan-approval", {
    ...marketingFixture("plan-approval"), client,
    id: "00000000-0000-4000-8000-00000000d001", period, charge,
    packageSize: 1 } as never);
  if (!made.ok || !plan.ok) throw new Error("the plan could not be kept");
}

/** One ads client: signed up, form saved, paid, with the production
 * door's first step taken. `at(min)` moves the host clock. */
export async function paidAdsClient(w: World, t: { did(s: string): void }) {
  const up = await signUp(w, "paid-social");
  if (!up.order) throw new Error(up.refused?.message ?? "no order");
  await giveAdFiles(w.h, up.client);
  const saved = await adsFormStore(w.h.db, w.h.time.iso).save(up.client,
    up.order.id, FORM);
  if (!saved.ok) throw new Error(saved.why);
  t.did("ads-form-saved");
  await handInAdFiles(w, up.client, FORM.platforms.map((p) => p.platform));
  await saveProfile(w, up.client);
  // paid on the 20th: the plan begins on the 21st, when the client acts
  w.clock.set(Date.UTC(2026, 11, 20, 9));
  const unit = await payAndStart(w, t,
    up as Required<typeof up> & { job: string });
  await approvePlan(w, up.client, up.order.id);
  const env = jobsEnv(w.h, w.wiring, "journey") as unknown as JobEnv;
  const records = pgRecords(w.h.db, w.h.time.iso);
  const t0 = Date.UTC(2026, 11, 21, 6);
  const at = (min: number) => { w.clock.set(t0 + min * 60_000);
    return w.h.time.iso(); };
  const tick = (min: number) => runJobs(env, up.client, at(min));
  const act = (min: number, a: Parameters<typeof actAds>[3]) => {
    at(min);
    return actAds(w.h, { client: up.client, name: "Noor" }, up.order.id, a);
  };
  const keys = async () => (await queuedMessages(records, up.client))
    .map((m) => m.key);
  return { up, unit, env, records, at, tick, act, keys, h: w.h,
    order: up.order.id, client: up.client };
}
export type AdsClient = Awaited<ReturnType<typeof paidAdsClient>>;

/** The version of an ad that the client's page shows. */
export async function shownMark(h: Parameters<typeof adsViewOf>[0],
  c: { client: string; order: string }, plan: string, creative: string) {
  const v = await adsViewOf(h, c.client, c.order, plan);
  return v!.creatives.find((x) => x.id === creative)!.mark;
}

/** The ad approved, the budget approved, the campaigns started: the
 * client's own acts, each followed by the jobs table. Returns the id
 * of the plan the client approved. */
export async function launchAds(c: AdsClient, from = 10) {
  const plan = `${c.order}-plan1`;
  await c.act(from, { kind: "approve-creative", creative: "cr-meta",
    shown: await shownMark(c.h, c, plan, "cr-meta") });
  await c.tick(from + 1);
  await c.act(from + 2, { kind: "approve-money", plan, totalAed: 3000 });
  await c.tick(from + 3);
  return plan;
}
