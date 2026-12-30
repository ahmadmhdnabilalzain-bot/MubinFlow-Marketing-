// What the ads order's proofs share: a paid order's form, recorded ad
// doors (every call is logged, no network), and the order's ports. The
// writers are recorded stand-ins for the platforms (4un, 4uo): nothing
// reaches a real ad account.
import type { MarketingAdsForm } from "@payroll/contract";
import { SERVICE_DEFAULTS } from "../src/settings";
import { memoryRecords } from "../src/records";
import { sending } from "./sender-kit";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import type { JobEnv } from "../src/jobs";
import { adsOrderJobs, openAdsOrder } from "../src/ads-order";
import { adsShownKey } from "../src/ads-preview";
import type {
  AdsAct, AdsBuilt, AdsConfig, AdsLinked, AdsPlan, AdsPlatform, AdsPorts,
} from "../src/ads-ports";
import { adShown, moneyShown } from "../src/ads-mark";
import type { AdsState } from "../src/ads-order";

export const C = "demo-bakery", ORDER = "o1";
export const START = "2026-12-01T09:00:00.000Z";
export const FORM: MarketingAdsForm = { order: ORDER, client: C,
  savedAt: START, goal: "enquiries", emirates: ["dubai"],
  languages: ["english", "emirati-arabic"],
  platforms: [{ platform: "meta", adAccount: "act_1" },
    { platform: "tiktok", adAccount: null }],
  adBudget: { monthlyAed: 12001, paidTo: "platforms" },
  package: { tier: null, price: null } };

export const own = (platform: AdsPlatform): AdsLinked => ({ platform,
  accountId: `${platform}-1`, username: "bakery", owned: true });

type Opt = { form?: MarketingAdsForm | undefined; regulated?: boolean;
  pay?: boolean; limitAed?: number; writes?: AdsPlatform[];
  startsOnBuild?: boolean };

export type Rig = ReturnType<typeof rig>;

/** The store with the order's signed brief and the client's words, which
 * a ruling is shown. */
export function withSigned<S extends { list: (...a: never[]) => unknown }>(
  store: S): S {
  const held: Record<string, unknown> = {
    "intake-chat": { client: C, turns: [{ from: "client", at: START,
      text: "keep it warm, please" }] },
    document: { jobNumber: ORDER, envelope: { artifact: "client-brief",
      status: "signed-off", version: 1, clientApproval: {} },
    body: { goal: "sell more bread" } } };
  const list = store.list as unknown as (...a: unknown[]) => unknown;
  return { ...store, list: (async (...a: unknown[]) =>
    a[0] === C && held[a[1] as string]
      ? { ok: true, records: [{ record: held[a[1] as string] }] }
      : list(...a)) as never };
}

export function rig(o: Opt = {}) {
  const log: string[] = [];
  const st = { linked: [] as AdsLinked[], acts: [] as AdsAct[],
    pay: o.pay ?? true, regulated: o.regulated ?? false,
    form: ("form" in o ? o.form : FORM) as MarketingAdsForm | undefined,
    shows: 0, rounds: 0,
    bytes: undefined as string | undefined,
    /** Tiktok's own file, where it has one. */
    other: undefined as string | undefined,
    /** The next build dies once its campaign is made. */
    crash: false, sent: [] as string[] };
  const writer = (platform: AdsPlatform) => ({
    build: async (_c: string, _o: string, p: AdsPlan["platforms"][number],
      ads: { print?: string }[]) => {
      log.push(`build:${platform}`);
      if (ads[0]?.print) st.sent.push(`${platform}:${ads[0].print}`);
      if (st.crash) { st.crash = false; throw new Error("killed"); }
      if (o.limitAed !== undefined && p.totalAed > o.limitAed) {
        return { ok: false as const, why: "above the account's limit" };
      }
      const n = (p as { remake?: number }).remake;
      const built = { platform,
        campaignId: `${platform}-c1${n ? `-r${n}` : ""}`,
        status: (o.startsOnBuild ? "active" : "paused") as "paused",
        dailyAed: p.dailyAed, totalAed: p.totalAed } satisfies AdsBuilt;
      return { ok: true as const, built };
    },
    start: async () => { log.push(`start:${platform}`); },
    redate: async (_c: string, _o: string, _b: AdsBuilt,
      read: { startDate: string; endDate: string }) => {
      log.push(`redate:${platform}:${read.startDate}:${read.endDate}`);
      return { ok: true as const, read };
    } });
  const writers: AdsPorts["writers"] = {};
  for (const x of o.writes ?? ["meta", "tiktok"]) writers[x] = writer(x);
  const ports: AdsPorts = {
    order: { orders: async () => [ORDER], config: async (): Promise<
    AdsConfig> => ({ ...(st.form ? { form: st.form } : {}),
      regulated: st.regulated, silenceHours: 48, periodStart: "2026-12-01",
      periodDays: 30 }) },
    accounts: { linked: async () => { log.push("linked"); return st.linked; },
      connectUrl: async (_c, _o, p) => `https://link.example/${p}` },
    preview: { show: async (client, order, plan) => { st.shows++;
      // as the real port does: the plan's own mail goes with the ads
      await records.put("client-message",
        `${client}/${adsShownKey(order, plan.id)}`, { client, kind:
        "stage", key: adsShownKey(order, plan.id), at: START,
        en: "Your ads plan is ready.", ar: "خطة إعلاناتك جاهزة.",
        queued: true });
      return { link: `https://app.example/preview/${plan.id}`,
        creatives: plan.platforms.map((x) => ({ id: `cr-${x.platform}`,
          platform: x.platform,
          text: { en: "Fresh bread", ar: "خبز طازج" },
          ...((x.platform === "meta" ? st.bytes : st.other) ? { media: {
            kind: "image" as const, file: `files/c/${x.platform}.jpg` } }
            : {}) })) };
    }, acts: async () => st.acts,
    revise: async () => st.rounds >= 2 ? { ok: false,
      why: "the two rounds are used" } : { ok: true, round: ++st.rounds } },
    mediaPrint: async (_c, file) => (file.includes("tiktok")
      ? st.other : st.bytes) || undefined,
    writers,
    run: { spend: async () => ({ spentAed: 0, results: 0 }),
      pause: async () => {}, totals: async () => ({ spendAed: 0, reach: 100,
        clicks: 5, results: 1 }) },
    replies: { inbox: async () => [], send: async () => ({ ok: true }),
      draft: async () => ({ text: "Thank you" }) },
    maySpend: async () => st.pay ? { ok: true }
      : { ok: false, reason: "unpaid" } };
  const records = sending(memoryRecords());
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t", ports: {},
    host: { run: {}, ports: { notify: { put: async (_c: string,
      _n: unknown) => ({ ok: true }) },
    store: withSigned(marketingMemoryStore()) } } } as never as JobEnv;
  const tick = (at: string) => adsOrderJobs(e, ports, C, at);
  const pay = (at = START) => openAdsOrder(e, { client: C, order: ORDER,
    at, event: { id: "evt-1" } });
  const act = (a: Partial<AdsAct> & { kind: AdsAct["kind"] }) =>
    st.acts.push({ id: `a${st.acts.length + 1}`, at: START, by: "Sara",
      signedInAs: C, ...a } as AdsAct);
  /** The client's messages, as the outbox holds them. */
  const msgs = async () => (await records.list<{ en: string; ar: string }>(
    "client-message")).map((x) => x.value);
  const state = async () => (await records.get<AdsState>("ads-order",
    `${C}/${ORDER}`))!;
  /** The yes the page as it now stands would send. */
  const yes = async (creative: string) => act({ kind: "approve-creative",
    creative, shown: adShown((await state()).creatives[creative]!) });
  const yesMoney = async (when: string) => {
    const s = await state();
    act({ kind: "approve-money", plan: s.plan!.id, at: when,
      totalAed: s.plan!.totalAed,
      shown: moneyShown(Object.values(s.creatives))! });
  };
  return { ports, st, log, tick, pay, act, yes, yesMoney, state, records, e,
    msgs };
}

/** An hour count after the start, as an instant. */
export const at = (hours: number) => new Date(Date.parse(START)
  + hours * 3_600_000).toISOString();
