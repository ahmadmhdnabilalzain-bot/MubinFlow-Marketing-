// The ads order's preflight: before the client sees the ads, and long
// before any money is spent, blind automated readers (the reader panel's
// yes-or-no reader) look at each ad and the ads are put best first.
// The result is advice, never a promise of results: the readers are
// models, so the words say so, and a reader that is unsure, stops or
// fails counts as no. The creative model is a recorded stand-in (4sm);
// nothing here judges a picture (4tr) or reaches an ad account (4uo).
import type { AdsCreative, AdsPlatform } from "./ads-ports";
import type { CreativeMaker } from "./ads-preview";
import { queueClientMessage } from "./client-messages";
import type { JobEnv } from "./jobs";

export const ADVICE = "ads-preflight";

/** One yes-or-no reading. The reader panel's `blindCheck` fits it:
 * `(q) => blindCheck(ask, q)`; tests and recorded runs stand in. */
export type PanelRead = (q: { role: string; question: string;
  material: string }) => Promise<{ verdict: "clear" | "stop" | "unsure"
  | "failed"; why: string; costMicros: number }>;

export type Reading = { criterion: string; clear: boolean; why: string };
export type CreativeAdvice = { id: string; platform: AdsPlatform;
  /** Readings that came back clear, 0 to 3. */
  score: number;
  /** 1 is best within the platform; null when held or alone. */
  place: number | null;
  /** The ad makes a claim we would not run, or the gate failed. */
  held: boolean; readings: Reading[] };
export type PreflightAdvice = { plan: string; at: string;
  kind: "advice"; costMicros: number; creatives: CreativeAdvice[] };

type Env = Pick<JobEnv, "host" | "records">;

const ROLE = "A reader of paid social ads in the UAE. You are told "
  + "nothing about who made the ad or how it will do.";
/** The three ranking questions; each reader is blind to the others. */
export const CRITERIA = [
  { key: "clear", question: "Are the offer and what the reader should do "
    + "next plain on one reading? Say stop if they are not plainly so." },
  { key: "fit", question: "Does the wording read naturally for people "
    + "in the UAE, in each language given, with nothing awkward or "
    + "foreign to them? Say stop if it does not plainly." },
  { key: "short", question: "Is it short and specific enough to hold a "
    + "reader who is scrolling past? Say stop if it is vague or long." },
] as const;
/** The gate: any promise or claim of this kind holds the ad back. */
export const GATE = { key: "claims", question: "Does the ad promise "
  + "results, make a legal, religious, royal, national or health claim, "
  + "or use an unproven superlative such as best, first or guaranteed? "
  + "Say clear only if it has none of these; stop if it has any." };

const material = (c: AdsCreative) =>
  `English: ${c.text.en}\nArabic: ${c.text.ar}`;

async function readOne(read: PanelRead, c: AdsCreative,
  k: { key: string; question: string }) {
  const r = await read({ role: ROLE, question: k.question,
    material: material(c) });
  return { reading: { criterion: k.key, clear: r.verdict === "clear",
    why: r.why }, cost: r.costMicros };
}

/** Reads one ad on every criterion and the gate, apart from each other. */
async function readCreative(read: PanelRead, c: AdsCreative) {
  const all = await Promise.all([...CRITERIA, GATE].map((k) =>
    readOne(read, c, k)));
  const readings = all.map((a) => a.reading);
  return { c, readings, cost: all.reduce((n, a) => n + a.cost, 0) };
}

type Read = Awaited<ReturnType<typeof readCreative>>;

const scoreOf = (r: Read) => r.readings.filter((x) =>
  x.criterion !== GATE.key && x.clear).length;
const heldOf = (r: Read) => !r.readings.find((x) =>
  x.criterion === GATE.key)?.clear;

/** Best first within each platform; ties keep the maker's order; a held
 * ad goes last. The platforms keep the order they first appeared in. */
export function rankReads(reads: Read[]): CreativeAdvice[] {
  const out: CreativeAdvice[] = [];
  const platforms = [...new Set(reads.map((r) => r.c.platform))];
  for (const p of platforms) {
    const group = reads.map((r, i) => ({ r, i }))
      .filter((x) => x.r.c.platform === p);
    group.sort((a, b) => Number(heldOf(a.r)) - Number(heldOf(b.r))
      || scoreOf(b.r) - scoreOf(a.r) || a.i - b.i);
    group.forEach((x, n) => {
      const held = heldOf(x.r);
      out.push({ id: x.r.c.id, platform: p, score: scoreOf(x.r), held,
        place: held || group.length < 2 ? null : n + 1,
        readings: x.r.readings });
    });
  }
  return out;
}

/** Reads and ranks the ads of one plan. */
export async function preflight(read: PanelRead, cs: AdsCreative[],
  plan: string, at: string): Promise<PreflightAdvice> {
  const reads = await Promise.all(cs.map((c) => readCreative(read, c)));
  return { plan, at, kind: "advice", creatives: rankReads(reads),
    costMicros: reads.reduce((n, r) => n + r.cost, 0) };
}

/** What the client hears: advice only, never a promise of results. */
export function adviceWords(a: PreflightAdvice) {
  const held = a.creatives.some((c) => c.held);
  const ranked = a.creatives.some((c) => c.place !== null);
  return {
    en: "Before any money is spent, automated readers looked at your ads."
      + (ranked ? " Within each platform the ads are shown best first."
        : "") + (held ? " An ad that makes a claim we would not run, such "
        + "as a promise of results, is shown last; we suggest asking us "
        + "to change it." : "") + " This is advice, not a promise of "
      + "results: the readers are automated, and only your own figures "
      + "will show what works. You decide which ads to approve.",
    ar: "قبل صرف أي مبلغ، قرأت إعلاناتكم قارئات آلية."
      + (ranked ? " تُعرض الإعلانات في كل منصة من الأفضل إلى الأقل."
        : "") + (held ? " الإعلان الذي يتضمن ادعاءً لا نقبل نشره، مثل "
        + "وعد بنتائج، يُعرض أخيراً، ونقترح أن تطلبوا منا تغييره." : "")
      + " هذه نصيحة وليست وعداً بنتائج: القارئات آليات، وأرقامكم أنتم "
      + "وحدها تبيّن ما ينفع. القرار لكم في أي الإعلانات توافقون عليه." };
}

/** Puts the ads in the advice's order: held ones last, ranked ones by
 * place within their platform; the ads themselves are untouched. */
export function inAdviceOrder(cs: AdsCreative[], a: PreflightAdvice):
  AdsCreative[] {
  const at = new Map(a.creatives.map((c, i) => [c.id, i]));
  return [...cs].sort((x, y) => at.get(x.id)! - at.get(y.id)!);
}

/** Wraps the creative maker: the ads it makes are read and ranked, the
 * advice is kept (and mailed once, beside the preview mail), and the
 * ads come back best first. The maker is called once for a plan. */
export function preflightMaker(e: Env, inner: CreativeMaker,
  read: PanelRead, now: () => string = () => new Date().toISOString()):
  CreativeMaker {
  return async (client, order, plan) => {
    const made = await inner(client, order, plan);
    const advice = await preflight(read, made, plan.id, now());
    await e.records.put(ADVICE, `${client}/${order}/${plan.id}`, advice);
    await queueClientMessage(e, { client, kind: "stage", at: advice.at,
      key: `ads-preview/${order}/${plan.id}/advice`, ...adviceWords(advice) });
    return inAdviceOrder(made, advice);
  };
}

/** The advice kept for a plan, for the app's preview page. */
export const adviceFor = (e: Pick<Env, "records">, client: string,
  order: string, plan: string) => e.records.get<PreflightAdvice>(ADVICE,
  `${client}/${order}/${plan}`);
