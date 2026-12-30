// One wait, one reminder a day, in the runner's own tick order: the daily
// rule gives way to the order's own reminder, the one that says when
// silence approves. Stand-ins only: nothing is called or sent.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { newSearchOrder, openAdsOrder, standInCreatives }
  from "@payroll/marketing-worker-service";
import { marketingFixture } from "@payroll/marketing/marketing";
import { adsDoorsOf, runnerSteps, runnerTick, searchWiring, wiringOf,
  type RunnerWiring } from "../src";
import { adsFormStore } from "../src/ads-form";
import { pgRecords } from "../src/kv";
import { CLIENT, freshDb, hand, host } from "./kit";
import { agreedYes } from "./ads-agreed";

process.env["MF_JOBS_ROOT"] ??= fs.mkdtempSync(path.join(os.tmpdir(), "j-"));
const HOUR = 3_600_000, DAY = 24 * HOUR;
const ADS = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "enquiries", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 3000, tier: null,
  accounts: { "meta-page": "yes" },
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };

async function base() {
  const clock = hand();
  const h = await host(await freshDb(), { now: clock });
  const at = h.time.iso();
  await h.ports.store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await h.ports.store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo", email: "o@demo.example", createdAt: at });
  return { h, clock, records: pgRecords(h.db, h.time.iso) };
}
type World = Awaited<ReturnType<typeof base>>;
type Mail = { at: number; own: boolean; en: string };

/** Three days of hourly ticks of the two steps, as the runner lists them;
 * every queued mail is marked sent, as the mail sender would. */
async function threeDays(x: World, w: RunnerWiring,
  run: { gapAfter?: number; hours?: number } = {}) {
  const steps = () => runnerSteps(x.h, w, "w")
    .filter((s) => s.id === "scheduler" || s.id === "jobs");
  type Own = { key: string; kind: string; at: string; en: string };
  for (let hour = 0; hour < (run.hours ?? 72); hour += 1) {
    // the server is down for 200 hours after its first ticks
    x.clock.add(hour === run.gapAfter ? 200 * HOUR : HOUR);
    await runnerTick(x.h, steps(), "w");
    for (const { key } of await x.records.list<Own>("client-message")) {
      if (await x.records.get("client-message-sent", key)) continue;
      await x.records.put("client-message-sent", key,
        { at: x.h.time.iso() });
    }
  }
  const own = (await x.records.list<Own>("client-message"))
    .map((r) => r.value);
  const daily = await x.h.ports.store.list(CLIENT, "client-message",
    (m) => /\/nudge-\d+$/.test(m.id));
  if (!daily.ok) throw new Error("unread");
  const mails: Mail[] = [
    ...own.filter((m) => m.kind === "reminder").map((m) =>
      ({ at: Date.parse(m.at), own: true, en: m.en })),
    ...daily.records.map((r) => ({ at: Date.parse(r.record.at),
      own: false, en: String(r.record.text.en) }))];
  return { own, mails: mails.sort((a, b) => a.at - b.at) };
}

function judged({ own, mails }: Awaited<ReturnType<typeof threeDays>>) {
  for (let i = 1; i < mails.length; i += 1) {
    expect(mails[i]!.at - mails[i - 1]!.at).toBeGreaterThanOrEqual(DAY);
  }
  expect(mails[0]).toMatchObject({ own: true });
  // approval by silence comes only after the reminder that names it
  const by = own.find((m) => /\/silence/.test(m.key));
  if (by) expect(mails[0]!.at).toBeLessThan(Date.parse(by.at));
  return by;
}

async function searchShown() {
  const x = await base();
  const since = x.h.time.iso();
  const done = ["brief", "readback", "payment", "audit-technical",
    "audit-onpage", "audit-local", "audit-geo", "themes",
    "change-set", "approval", "preview"];
  await x.records.put("search-order", `${CLIENT}/s1`, { ...newSearchOrder(
    "s1", CLIENT, "https://demo.example", false), paid: true, done,
  shownAt: since });
  await x.records.put("client-message-sent",
    `${CLIENT}/search/s1/preview/first`, { at: since });
  const search = { ...searchWiring({ store: x.h.ports.store,
    ask: async () => { throw new Error("no model"); },
    out: fs.mkdtempSync(path.join(os.tmpdir(), "s-")),
    now: x.h.time.iso, rules: { seat: "performance-lead" } }),
  open: async () => [{ order: "s1", since }] };
  return { x, w: { env: {}, search } as RunnerWiring };
}

async function adsShown() {
  const x = await base();
  const ads = await adsDoorsOf(x.h, {
    accounts: { linked: async () => [{ platform: "meta",
      accountId: "act_1", username: "demo", owned: true }],
    connectUrl: async () => "https://link.example/meta" },
    run: { spend: async () => ({ spentAed: 0, results: 0 }),
      pause: async () => {}, totals: async () => ({ spendAed: 0,
        reach: 0, clicks: 0, results: 0 }) },
    creatives: standInCreatives, ask: null,
    read: async () => JSON.stringify(
      { verdict: "clear", why: "", costMicros: 0 }) });
  // a client whose silence approves after 48 hours: not regulated
  const profile = marketingFixture("client-profile") as object;
  expect(await x.h.ports.store.create(CLIENT, "profile", { ...profile,
    client: CLIENT, regulated: { verdict: "not-regulated", value: false,
      source: "operator", sectors: [], decidedAt: x.h.time.iso() },
  } as never)).toMatchObject({ ok: true });
  await x.records.put("client-rules", CLIENT, { silenceHours: 48 });
  expect(await adsFormStore(x.h.db, x.h.time.iso).save(CLIENT, "o1",
    ADS)).toMatchObject({ ok: true });
  await agreedYes(x.h, "o1", ADS.monthlyAdBudgetAed);
  await openAdsOrder(ads.env(), { client: CLIENT, order: "o1",
    at: x.h.time.iso(), event: { id: "e1", amountFils: 1 } }, false);
  return x;
}

describe("one reminder a day", () => {
  it("a search change set: its own, never the daily one beside it",
    async () => {
      const { x, w } = await searchShown();
      const got = await threeDays(x, w);
      expect(judged(got)?.key).toContain("search/s1/silence");
    }, 300_000);

  it("ads shown: their own, never the daily one beside it", async () => {
    const x = await adsShown();
    const got = await threeDays(x, await wiringOf(x.h, {}));
    judged(got);
    expect(got.mails[0]!.en).toContain("If we hear nothing by");
    // and then silence did approve the ad, the client having been warned
    expect(await x.records.get("ads-order", `${CLIENT}/o1`))
      .toMatchObject({ creatives: { "cr-meta": { status: "approved" } } });
  }, 300_000);

  it("search, runner down past the window: reminded, then 24 hours",
    async () => {
      const { x, w } = await searchShown();
      const before = await threeDays(x, w, { gapAfter: 2, hours: 22 });
      expect(before.own.filter((m) => /silence/.test(m.key))).toEqual([]);
      expect(before.mails.map((m) => m.own)).toEqual([true]);
      expect(before.mails[0]!.en).toContain("approved on");
      const got = await threeDays(x, w, { hours: 8 });
      expect(judged(got)?.key).toContain("search/s1/silence");
    }, 300_000);

  it("ads, runner down past the window: reminded, then 24 hours",
    async () => {
      const x = await adsShown();
      const w = await wiringOf(x.h, {});
      const ad = async () => (await x.records.get<{ creatives:
        Record<string, { status: string }> }>("ads-order",
        `${CLIENT}/o1`))!.creatives["cr-meta"]!.status;
      const before = await threeDays(x, w, { gapAfter: 2, hours: 22 });
      expect(await ad()).toBe("shown");
      expect(before.mails.map((m) => m.own)).toEqual([true]);
      expect(before.mails[0]!.en).toContain("approved on");
      judged(await threeDays(x, w, { hours: 8 }));
      expect(await ad()).toBe("approved");
    }, 300_000);
});
