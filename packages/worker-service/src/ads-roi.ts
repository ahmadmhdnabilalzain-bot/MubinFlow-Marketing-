// What the month's ads report says about sales and enquiries (LEDGER
// 4un, 4ro). It reads the client's own recorded conversions (the
// conversions package) and recorded customer paths (the attribution
// package) for the plan's month and adds a few sentences to the report.
// The words follow the common results wording (rv-k-roi): say what was
// seen, by whom, over what period; name what is not known; an estimate
// says it is one, with its range and method; "brought", "returned" and
// "paid for" are never written, and no return figure is ever given.
import type { Credit, Journey, Method }
  from "@payroll/marketing-attribution";
import { check, ConversionEvent } from "@payroll/marketing-conversions";
import { addDays, gulfDate } from "./ads-core";
import type { Words } from "./ads-order-texts";
import type { AdsPlatform } from "./ads-ports";
import { roiWords } from "./ads-roi-words";
import {
  attributeSafe, platformFigures, type PlatformFigure,
} from "./ads-roi-return";
import type { JobEnv } from "./jobs";

/** The client's recorded conversions and customer paths of one order. */
export const ROI_RECORDS = "ads-conversions";
export type RoiRecords = { events?: unknown[]; journeys?: unknown[] };

/** Fewer recorded results than this cannot be told from chance. */
export const ENOUGH = 30; // [judgment] small-sample-decisions
/** Credit is shared between places only from this many paths. */
export const SHARE_FROM = 10; // [judgment] small-sample-decisions

export type RoiBlock = {
  /** none: nothing recorded; few: under ENOUGH; enough: ENOUGH or more. */
  state: "none" | "few" | "enough";
  from: string; to: string;
  purchases: number; enquiries: number;
  /** Value of the purchases recorded in dirhams; null when none is. */
  valueAed: number | null;
  /** Value the client's records give their enquiries, in dirhams;
   * null when none is. */
  enquiryValueAed: number | null;
  /** Purchases recorded in another currency, left out of the value. */
  otherCurrency: number;
  /** Records left out: not valid, outside the month, or repeated. */
  left: number;
  /** What the platforms showed as results in the same period. */
  platformResults: number;
  /** Platforms whose figures were not read: in no sum above. */
  unread?: AdsPlatform[];
  /** Customer paths that ended in a sale or enquiry. */
  paths: number;
  /** Per place, whole per cent of those paths, across the methods. */
  share: { place: string; low: number; high: number }[];
  /** Per platform of the order: cost of each result, and its credit
   * by Markov and Shapley with the value credited for each dirham. */
  platforms: PlatformFigure[];
  /** The day after the report, from which recording is asked. */
  recordFrom: string;
  words: Words;
};

const METHODS: Method[] = ["first", "last", "linear", "timeDecay",
  "markov", "shapley"];
/** The valid events of the month, each once (by id; a purchase also by
 * its transaction), and how many records were left out. */
function readEvents(raw: unknown[], from: string, to: string) {
  const seen = new Set<string>(), ok: ConversionEvent[] = [];
  let left = 0;
  for (const r of raw) {
    const p = ConversionEvent.safeParse(r);
    if (!p.success || check(p.data).length) { left++; continue; }
    const e = p.data, day = gulfDate(new Date(e.time * 1000).toISOString());
    const id = e.name === "purchase" && e.transactionId
      ? `t:${e.transactionId}` : `e:${e.eventId}`;
    if (day < from || day > to || seen.has(id) || seen.has(`e:${e.eventId}`)) {
      left++; continue;
    }
    seen.add(id); seen.add(`e:${e.eventId}`); ok.push(e);
  }
  return { ok, left };
}

const readPaths = (raw: unknown[]): Journey[] => raw.flatMap((r) => {
  const j = r as Partial<Journey> | null;
  if (!j || !Array.isArray(j.path) || j.path.length === 0
    || !j.path.every((x) => typeof x === "string")) return [];
  return [{ path: j.path, converted: j.converted === true }];
});

/** Per place, the share of converted paths under each method: the low
 * and the high, in whole per cent. Places that are not an ad platform of
 * the order are one, "other places". */
function shares(js: Journey[], platforms: string[]) {
  const rep = attributeSafe(js, platforms), total = rep.conversions;
  const place = (c: string) => platforms.includes(c) ? c : "other";
  const sums = METHODS.map((m) => {
    const credit: Credit = rep.methods[m], sum: Record<string, number> = {};
    for (const [c, v] of Object.entries(credit)) {
      sum[place(c)] = (sum[place(c)] ?? 0) + v;
    }
    return sum;
  });
  // A method that gives a place nothing counts as 0 for it, so every
  // place has one value per method, however late it first appears.
  const by: Record<string, number[]> = {};
  for (const p of new Set(sums.flatMap((x) => Object.keys(x)))) {
    by[p] = sums.map((x) => (x[p] ?? 0) * 100 / total);
  }
  return Object.entries(by).map(([p, v]) => ({ place: p,
    low: Math.round(Math.min(...v)), high: Math.round(Math.max(...v)) }))
    .filter((s) => s.high > 0).sort((a, b) => b.high - a.high);
}

type Base = { client: string; order: string; from: string; to: string;
  rows: { platform: AdsPlatform; missing?: true;
    now: { spendAed: number; results: number } }[] };

/** The block for one month: from the order's recorded conversions and
 * paths, beside what the platforms showed. */
export async function roiBlock(e: JobEnv, rep: Base, at: string):
Promise<RoiBlock> {
  const rec = await e.records.get<RoiRecords>(ROI_RECORDS,
    `${rep.client}/${rep.order}`);
  const { ok, left } = readEvents(rec?.events ?? [], rep.from, rep.to);
  const sale = ok.filter((x) => x.name === "purchase");
  const dirham = sale.filter((x) => x.currency === "AED");
  const asked = ok.filter((x) => x.name === "lead" || x.name === "signup");
  const enquiries = asked.length;
  const askedAed = asked.filter((x) => x.currency === "AED"
    && x.value !== undefined);
  const js = readPaths(rec?.journeys ?? []);
  const paths = js.filter((j) => j.converted).length;
  const platforms = rep.rows.map((r) => r.platform as string);
  // figures that were not read are no zeros: they are left out
  const read = rep.rows.filter((r) => !r.missing);
  const unread = rep.rows.filter((r) => r.missing).map((r) => r.platform);
  const counted = sale.length + enquiries;
  const state = counted === 0 ? "none" : counted < ENOUGH ? "few" : "enough";
  const valueAed = dirham.length === 0 ? null
    : dirham.reduce((t, x) => t + (x.value ?? 0), 0);
  const enquiryValueAed = askedAed.length === 0 ? null
    : askedAed.reduce((t, x) => t + (x.value ?? 0), 0);
  const worth = valueAed === null && enquiryValueAed === null ? null
    : (valueAed ?? 0) + (enquiryValueAed ?? 0);
  const share = paths >= SHARE_FROM ? shares(js, platforms) : [];
  const rank = paths >= SHARE_FROM ? attributeSafe(js, platforms) : null;
  const block = { state, from: rep.from, to: rep.to, purchases: sale.length,
    enquiries, valueAed, enquiryValueAed,
    otherCurrency: sale.length - dirham.length, left,
    platformResults: read.reduce((t, r) => t + r.now.results, 0), paths,
    ...(unread.length ? { unread } : {}),
    share, platforms: platformFigures(read.map((r) => ({
      platform: r.platform, now: r.now })), rank, worth),
    recordFrom: addDays(gulfDate(at), 1) } as Omit<RoiBlock, "words">;
  return { ...block, words: roiWords(block) };
}

/** The report with its sales and enquiries block. This is the one call
 * the month's report makes. */
export async function addRoi<R extends Base>(e: JobEnv, rep: R, at: string):
Promise<R & { roi: RoiBlock }> {
  return { ...rep, roi: await roiBlock(e, rep, at) };
}

export { roiWords };
