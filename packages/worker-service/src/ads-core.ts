// What the ads order's steps share: the record written at payment, the
// state each tick keeps, the plan made from the client's own budget,
// and the small helpers. The collections named here are the contract
// with the units that read them (the daily run, the month's report, the
// replies): `ads-order` holds the state, `ads-order-config` the record.
import { filmAwaited } from "./ads-waits";
import type { AdWords } from "./ads-words-gate";
import type { ClaimProof } from "./ads-words-gate";
import type { MarketingAdsForm } from "@payroll/contract";
import { queueClientMessage } from "./client-messages";
import type { JobEnv } from "./jobs";
import type { ServiceRecords } from "./records";
import type {
  AdsBuilt, AdsConfig, AdsCreative, AdsLinked, AdsMoneyApproval, AdsPlan,
  AdsPlatform, AdsPorts, AdsTotals,
} from "./ads-ports";
import * as say from "./ads-order-texts";
import { adsLine } from "./ads-lines";
import { forecastPlan } from "./ads-forecast";
import type { AdsAsk } from "./ads-asks";
import type { Quiet } from "./search-quiet";

export const ORDERS = "ads-order-config";
export const COLL = "ads-order";
export const HOLDS = "ads-hold";
export const NO_FORM = "no ads form on the order";
export const HOUR = 3_600_000;
export const MAX_TRIES = 3;
/** Spreading the month: the days a plan covers at most. */
export const PLAN_DAYS = 30;

/** Written once, when the order is paid; nothing exists before. */
export type AdsOrderRecord = { paid: true; paidAt: string;
  event?: string; closed?: boolean };

export const ADS_STEPS = ["link", "plan", "creatives", "build", "money",
  "launch", "running"] as const;
export type AdsStep = (typeof ADS_STEPS)[number];
export type CreativeState = { creative: AdsCreative; shownAt: string;
  status: "shown" | "approved" | "rewriting";
  /** It waited for its film's report: its mails are its own. */
  late?: boolean;
  how?: "client-signed-in" | "silence"; rounds: number;
  /** The mark of the ad as it was approved. */
  approvedMark?: string;
  /** The sha256 of the media's bytes as they were shown. */
  print?: string;
  /** It changed after it was shown: said so until approved again. */
  moved?: true;
  /** The change asked for, until the new words are made. */
  note?: string;
  /** The client's own words, given while a change waits: they stand
   * whatever the writer sends back. */
  own?: AdWords;
  /** Why the client's own words were not taken; the preview says it. */
  refused?: string;
  /** Its writer gives no answer: the clock that asks again. */
  quiet?: Quiet;
  /** The mail that told the client of this version; unset for one
   * changed since, or filed before it was kept. */
  told?: string };

export type AdsRetired = { platform: AdsPlatform; campaignId: string;
  plan: string; replacedBy: string; at: string;
  /** Made with other bytes: its row's number, and whether the platform
   * has said it is off. */
  stale?: number; off?: true };

export type AdsState = {
  /** Platforms whose ad waited when the others started: they catch up
   * while the order runs. */
  late?: AdsPlatform[]; step: AdsStep; since: string;
  /** The client's last act, for the scheduler's rules. */
  lastClientAt?: string; lastRoundAt?: string;
  linked: AdsLinked[]; asked: AdsPlatform[];
  /** Claims proven for this order; "best" or "first" passes only with
   * one. TODO: no screen records them yet, so they stay refused. */
  claims?: ClaimProof[];
  baseline?: Partial<Record<AdsPlatform, AdsTotals>>;
  /** The days the baseline was read over (inclusive). */
  baselineRange?: { from: string; to: string };
  plan?: AdsPlan; planNo?: number; link?: string;
  creatives: Record<string, CreativeState>; reminded: string[];
  built: Partial<Record<AdsPlatform, AdsBuilt>>;
  /** A campaign spends over the client's budget: nothing is started. */
  overBudget?: true;
  /** Daily figures declared set on a platform by hand, and when. */
  setByHand?: Partial<Record<AdsPlatform, { aed: number; at: string }>>;
  /** The lowest figure agreed since the campaign stopped. */
  atStop?: Partial<Record<AdsPlatform, number>>;
  /** The daily figure now agreed with the client, and since when. */
  agreed?: Partial<Record<AdsPlatform, { aed: number; at: string }>>;
  /** The prints a build was sent with, until it is recorded. */
  building?: Partial<Record<AdsPlatform, string>>;
  /** The client's support entries already on the order's row, and when a
   * manager paused on their word: nothing is started after it. */
  wrote?: string[];
  clientStop?: string;
  /** The first day of a campaign whose days were moved at its start. */
  starts?: Partial<Record<AdsPlatform, string>>;
  /** The plan the campaigns were built for, and its first day then. */
  builtFor?: { plan: string; start: string };
  /** The askings of the maker and writers that brought nothing. */
  asks?: Record<string, AdsAsk>;
  remakes?: Partial<Record<AdsPlatform, number>>;
  /** How often the money is asked again for changed files. */
  moneyAgain?: number;
  /** When the money was asked; only an act after it counts. */
  moneyAsked?: string; money?: AdsMoneyApproval;
  /** When the client was last asked for their ad accounts, and since when
   * our own check of them has been failing. */
  linkAsked?: string; linkDownAt?: string;
  /** Milliseconds since then that our check was failing. */
  linkAway?: number;
  /** Paused campaigns of an earlier plan, kept (never deleted): the
   * client's view shows them as stopped, replaced by the new plan. */
  retired?: AdsRetired[];
  launched: Partial<Record<AdsPlatform, { at: string }>>;
  seenActs: string[]; failures: Record<string, number>;
  /** The click caps asked for, by platform: what was asked about, how
   * often without an answer, and the answer. */
  bids?: Record<string, { key: string; mark: string; tries: number;
    at?: string;
    /** The seat's clock while it gives no answer. */
    silent?: Quiet;
    said?: { aed: number; why: string } }>;
  held: Record<string, string[]>;
  /** When each step was passed; only steps passed while watched. */
  done?: Partial<Record<AdsStep, string>>;
  /** When the ads were first shown, kept through later changes. */
  shownAt?: string;
  /** The changes the client asked that were taken in. */
  changes?: { creative: string; at: string }[] };

export const fresh = (at: string): AdsState => ({ step: "link", since: at,
  linked: [], asked: [], creatives: {}, reminded: [], built: {},
  launched: {}, seenActs: [], failures: {}, held: {} });

export type AdsRun = { e: JobEnv; p: AdsPorts; client: string;
  order: string; at: string; cfg: AdsConfig & { form: MarketingAdsForm };
  s: AdsState };

/** The first of a launched campaign's days: the plan's own, the day it
 * began where that was earlier, or the day its dates were moved to. */
export function firstDay(s: AdsState, x: AdsPlatform): string {
  const began = gulfDate(s.launched[x]!.at), start = s.plan!.startDate;
  return s.starts?.[x] ?? (began < start ? began : start);
}

/** Dates a step passed now: not one already behind the step the order
 * stood at (`began`), nor a later one whose result was there already
 * (`had`): the order went back, and the time was never recorded. */
export function markDone(s: AdsState, began: AdsStep, step: AdsStep,
  at: string, had: Partial<Record<AdsStep, boolean>> = {}) {
  const order: AdsStep[] = ["link", "plan", "creatives", "build",
    "money", "launch"];
  if (order.indexOf(step) < order.indexOf(began)) return;
  if (step !== began && had[step]) return;
  (s.done ??= {})[step] ??= at;
}

/** A new plan is planned now, and its campaigns are not built yet. */
export function replanned(s: AdsState, at: string) {
  s.done = { ...s.done, plan: at };
  delete s.done.build;
}

export const tell = (r: AdsRun, key: string, w: say.Words,
  kind = "stage") =>
  queueClientMessage(r.e, { client: r.client, key:
    `ads/${r.order}/${key}`, kind, at: r.at, ...w });

/** The Gulf day (UTC+4) of an instant, and a day moved by whole days. */
export const gulfDate = (iso: string) => new Date(Date.parse(iso)
  + 4 * HOUR).toISOString().slice(0, 10);
export const addDays = (day: string, n: number) => new Date(Date.parse(
  `${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** The plan from the client's own monthly budget: split evenly over the
 * ticked platforms (the first takes the odd dirhams), spread over at
 * most 30 days, the total of each never above its share. The plan holds
 * no fee: the client's budget is paid to the platforms alone. It
 * carries the forecast: sourced estimate ranges, never promises. */
export function makePlan(order: string, form: MarketingAdsForm,
  linked: AdsLinked[], startDate: string, at = startDate,
  no = 1): AdsPlan {
  const n = form.platforms.length;
  const share = Math.floor(form.adBudget.monthlyAed / n);
  const shares = form.platforms.map((t, i) => ({ t, mine: share
    + (i === 0 ? form.adBudget.monthlyAed - share * n : 0) }));
  // a platform whose share is zero dirhams is left out: a campaign with
  // a daily limit and no total is a budget nobody approved
  const platforms = shares.filter((x) => x.mine > 0).map(({ t, mine }) => {
    const days = Math.min(PLAN_DAYS, mine);
    const dailyAed = Math.max(1, Math.floor(mine / PLAN_DAYS));
    const acc = linked.find((a) => a.platform === t.platform);
    return { platform: t.platform, adAccountId: acc?.accountId ?? "",
      dailyAed, days, totalAed: Math.min(dailyAed * days, mine) };
  });
  const plan = { id: `${order}-plan${no}`, monthlyAed: form.adBudget.monthlyAed,
    totalAed: platforms.reduce((t, x) => t + x.totalAed, 0),
    startDate, platforms };
  const narrow = new Set(form.emirates).size < 7;
  return { ...plan, ...(narrow ? { wholeUae: true } : {}),
    forecast: forecastPlan(plan, at) };
}

/** Whether the client is what the order waits for: never while a step of
 * our side is open, so silence closes no order for our own fault. */
function owedByClient(s: AdsState | undefined): boolean {
  const step = s?.step ?? "link";
  if (step === "link") {
    return !s?.asks?.link && Boolean(s?.linkAsked || s?.asked.length);
  }
  if (step === "money") return !!s!.moneyAsked && !s!.money;
  return step === "creatives" && !!s!.link && !s!.asks?.make
    && shownAds(s!).length > 0;
}

/** Their film file alone is waited for: a wait on the client like any
 * other, reminded and closed on the same days. */
const filmOnly = (s: AdsState | undefined) => !!s && !s.asks?.make
  && filmAwaited(s);

/** The ads put to the client and still open. One that waits for its
 * film's report was never put to them: that wait is ours. */
const shownAds = (s: AdsState) => Object.values(s.creatives)
  .filter((c) => c.status === "shown" && !c.creative?.waiting);

/** When the question the client is asked now was put to them: the 30 days
 * count from it, never from the payment or an earlier step (4rg). */
function askedAt(s: AdsState): string {
  const put = s.step === "link" ? s.linkAsked && new Date(
      Date.parse(s.linkAsked) + (s.linkAway ?? 0)).toISOString()
    : s.step === "money" ? s.moneyAsked
    : shownAds(s).map((c) => c.shownAt).sort().at(-1);
  return put ?? s.since;
}

type AdsFact = { order: string; paid: boolean; waiting: boolean;
  owes?: say.Words; waitingSince: string;
  lastClientActionAt: string; askedAt?: string; approved: boolean;
  lastRoundAt?: string; roundsUsed: number };

/** What the scheduler's order rules read of an ads order (the shape of
 * `OrderFacts`): it waits on the client at the link, at ads shown and at
 * the money asked; `since` is when that question was put. The reminder
 * every 24 hours, the 7-day question and the 30-day close follow from
 * these facts once the host joins this watch with `combineWatches`. */
export function adsOrderWatch(records: ServiceRecords,
  orders: (client: string) => Promise<string[]>) {
  const OWES: Record<string, say.Words> = {
    link: adsLine("ads-core.owesLink"),
    creatives: adsLine("ads-core.owesCreatives"),
    money: adsLine("ads-core.owesMoney") };
  return {
    async facts(client: string) {
      const out: AdsFact[] = [];
      for (const order of await orders(client)) {
        const key = `${client}/${order}`;
        const rec = await records.get<AdsOrderRecord>(ORDERS, key);
        if (!rec || rec.closed) continue;
        const s = await records.get<AdsState>(COLL, key);
        const step = s?.step ?? "link", film = filmOnly(s);
        const waits = film || owedByClient(s);
        const since = s ? (waits ? askedAt(s) : s.since) : rec.paidAt;
        out.push({ order, paid: true, waiting: waits,
          // the first reminder, a day in, is what asks for the file
          ...(film ? { owes: adsLine("ads-core.owesFilm"), askedAt:
            new Date(Date.parse(since) + 24 * HOUR).toISOString() }
            : waits ? { owes: OWES[step]! } : {}), waitingSince: since,
          lastClientActionAt: s?.lastClientAt ?? since,
          ...(waits && step === "link" && s?.linkAsked
            ? { askedAt: s.linkAsked } : {}),
          approved: step === "running",
          ...(s?.lastRoundAt ? { lastRoundAt: s.lastRoundAt } : {}),
          roundsUsed: Object.values(s?.creatives ?? {}).reduce(
            (n, c) => n + c.rounds, 0) });
      }
      return out;
    },
    async close(client: string, order: string, _at: string) {
      const key = `${client}/${order}`;
      const rec = await records.get<AdsOrderRecord>(ORDERS, key);
      if (rec) await records.put(ORDERS, key, { ...rec, closed: true });
    },
  };
}
