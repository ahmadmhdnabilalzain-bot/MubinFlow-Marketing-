// The ads order's preflight: before the client sees the ads, and long
// before any money is spent, blind automated readers (the reader panel's
// yes-or-no reader) look at each ad and the ads are put best first.
// The result is advice, never a promise of results: the readers are
// models, so the words say so, and a reader that is unsure, stops or
// fails counts as no. The creative model is a recorded stand-in (4sm);
// nothing here judges a picture (4tr) or reaches an ad account (4uo).
<<<<<<< HEAD
import { marketingSpoken } from "@payroll/contract";
||||||| merged common ancestors
=======
import { signedAd, signedAds, type AdsSigner } from "./ads-signature";
>>>>>>> origin/claude/w-fourth-join
import { createHash } from "node:crypto";
import type { MarketingTalk } from "@payroll/engine/marketing";
import type { AdsCreative, AdsPlatform } from "./ads-ports";
import {
  talkedAds, type AdsFilled, type AdsTakeBack, talkHeld,
} from "./ads-talk";
import type { CreativeMaker } from "./ads-preview";
import { queueClientMessage } from "./client-messages";
import { adsLine } from "./ads-lines";
import type { JobEnv } from "./jobs";

export const ADVICE = "ads-preflight";

/** One yes-or-no reading. The reader panel's `blindCheck` fits it:
 * `(q) => blindCheck(ask, q)`; tests and recorded runs stand in. */
<<<<<<< HEAD
type ReadCall = (q: { role: string; question: string;
  material: string }) => Promise<{ verdict: "clear" | "stop" | "unsure"
||||||| merged common ancestors
export type PanelRead = (q: { role: string; question: string;
  material: string }) => Promise<{ verdict: "clear" | "stop" | "unsure"
=======
export type PanelRead = (q: { role: string; question: string;
  material: string;
  /** What the reader looks at beside the words. */
  files?: readonly { name: string; bytes: Uint8Array;
    note?: unknown }[] }) =>
  Promise<{ verdict: "clear" | "stop" | "unsure"
>>>>>>> origin/claude/w-fourth-join
  | "failed"; why: string; costMicros: number }>;
/** One reading; `print` names the instructions and model that made it. */
export type PanelRead = ReadCall & { print?: string | undefined };

export type Reading = { criterion: string; clear: boolean; why: string;
  verdict?: "clear" | "stop" | "unsure" | "failed" };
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

const material = (c: AdsCreative) => [
  ...(c.text.en ? [`English: ${c.text.en}`] : []),
  ...(c.text.ar ? [`Arabic: ${c.text.ar}`] : []),
  ...Object.entries(c.search ?? {}).map(([k, v]) =>
    `${k}: ${v.join(" | ")}`)].join("\n");

async function readOne(read: PanelRead, c: AdsCreative,
  k: { key: string; question: string }) {
  const r = await read({ role: ROLE, question: k.question,
    material: material(c) });
  return { reading: { criterion: k.key, clear: r.verdict === "clear",
    why: r.why, verdict: r.verdict }, cost: r.costMicros };
}

/** Reads one ad on every criterion and the gate, apart from each other. */
export async function readCreative(read: PanelRead, c: AdsCreative) {
  const all = await Promise.all([...CRITERIA, GATE].map((k) =>
    readOne(read, c, k)));
  const readings = all.map((a) => a.reading);
  return { c, readings, cost: all.reduce((n, a) => n + a.cost, 0) };
}

export type Read = Awaited<ReturnType<typeof readCreative>>;

const scoreOf = (r: Read) => r.readings.filter((x) =>
  x.criterion !== GATE.key && x.clear).length;
const heldOf = (r: Read & { held?: boolean }) => r.held
  ?? !r.readings.find((x) => x.criterion === GATE.key)?.clear;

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
  plan: string, at: string, talks: MarketingTalk[] = []):
  Promise<PreflightAdvice> {
  const reads = await Promise.all(cs.map((c) => readCreative(read, c)));
  const ruled = reads.map((r) => ({ ...r, held: talkHeld(talks.find(
    (t) => t.id.endsWith(`/ad/${r.c.id}`)), r) }));
  return { plan, at, kind: "advice", creatives: rankReads(ruled),
    costMicros: reads.reduce((n, r) => n + r.cost, 0) };
}

/** What the client hears: advice only, never a promise of results. */
export function adviceWords(a: PreflightAdvice) {
  const held = a.creatives.some((c) => c.held);
  const ranked = a.creatives.some((c) => c.place !== null);
  const part = (k: string) => adsLine(`ads-preflight.${k}`);
  const ids = ["intro", ...(ranked ? ["ranked"] : []),
    ...(held ? ["held"] : []), "outro"];
  const w = ids.map(part);
  return { en: w.map((x) => x.en).join(""),
    ar: w.map((x) => x.ar).join("") };
}

/** Puts the ads in the advice's order: held ones last, ranked ones by
 * place within their platform; the ads themselves are untouched. */
export function inAdviceOrder(cs: AdsCreative[], a: PreflightAdvice):
  AdsCreative[] {
  const at = new Map(a.creatives.map((c, i) => [c.id, i]));
  return [...cs].sort((x, y) => at.get(x.id)! - at.get(y.id)!);
}

const READS = "ads-reads";
type Reads = Record<string, Awaited<ReturnType<PanelRead>>>;
const READING = new Set([...CRITERIA, GATE].map((k) => k.question));

/** One reading for one question on one text: an ad that did not change
 * is not read twice. A failed reading is not kept, so it is tried. The
 * readings of an ad are kept over passes too: a pass that breaks off buys
 * none of them again. */
async function once(read: PanelRead, records: Env["records"], key: string):
  Promise<PanelRead> {
  const stored = await records.get<Reads>(READS, key) ?? {};
  const kept = new Map(Object.entries(stored));
  return async (q) => {
    // tightened instructions, or another model, read the ad again
    const k = JSON.stringify(read.print ? [read.print, q] : q);
    const had = kept.get(k);
    if (had) return { ...had, costMicros: 0 };
    const r = await read(q);
    // a wordless answer is not kept: it is asked for again
    if (r.verdict !== "failed" && marketingSpoken(r.why)) {
      kept.set(k, r);
      if (READING.has(q.question)) {
        stored[k] = r;
        await records.put(READS, key, stored);
      }
    }
    return r;
  };
}

/** Wraps the creative maker: what a reader does not pass is talked out
 * with the writer first (ads-talk.ts); then the ads are read and ranked,
 * the advice is kept (and mailed once, beside the preview mail), and the
 * ads come back best first. */
export function preflightMaker(e: Env, inner: CreativeMaker,
<<<<<<< HEAD
  reader: PanelRead, form: AdsFilled,
  now: () => string = () => new Date().toISOString(),
  takeBack?: AdsTakeBack): CreativeMaker {
  return async (client, order, plan, change) => {
||||||| merged common ancestors
  reader: PanelRead, now: () => string = () => new Date().toISOString()):
  CreativeMaker {
  return async (client, order, plan, change) => {
=======
  reader: PanelRead, signer: AdsSigner,
  now: () => string = () => new Date().toISOString()): CreativeMaker {
  const make: CreativeMaker = async (client, order, plan, change) => {
>>>>>>> origin/claude/w-fourth-join
    // the cost of each reading is counted where it was first made
    let cost = 0;
    const counted: PanelRead = async (q) => {
      const r = await reader(q);
      cost += r.costMicros;
      return r;
    };
    const read = await once(Object.assign(counted, { print: reader.print }),
      e.records, `${client}/${order}`);
    // the whole note, not its start, tells two changes apart
    const of = change ? `/${change.old.id}/${createHash("sha256")
      .update(change.note).digest("hex").slice(0, 16)}` : "";
    const { creatives: made, talks } = await talkedAds({ env: e, client,
      order, plan, write: inner, read, now, form, takeBack,
      key: `${client}/${order}/${plan.id}${of}` },
    () => inner(client, order, plan, change));
<<<<<<< HEAD
    const advice = { ...await preflight(read, made, plan.id, now(), talks),
||||||| merged common ancestors
    const advice = { ...await preflight(read, made, plan.id, now(), talks,
      shown),
=======
    // the signature comes after the reader and before the client is asked
    const signed = await signedAds({ records: e.records, client, order,
      plan, signer, now, write: inner }, made);
    const ready = signed.filter((c) => !c.waiting);
    const advice = { ...await preflight(read, ready, plan.id, now(), talks,
      shown),
>>>>>>> origin/claude/w-fourth-join
      costMicros: cost };
    await e.records.put(ADVICE, `${client}/${order}/${plan.id}`, advice);
    await queueClientMessage(e, { client, kind: "stage", at: advice.at,
      key: `ads-preview/${order}/${plan.id}/advice`, ...adviceWords(advice) });
    return [...inAdviceOrder(ready, advice),
      ...signed.filter((c) => c.waiting)];
  };
  make.sign = async (client, order, plan, ad) => signedAd({
    records: e.records, client, order, plan, signer, now, write: inner },
  inner.fresh ? await inner.fresh(client, order, ad) : ad);
  return make;
}

/** The advice kept for a plan, for the app's preview page. */
export const adviceFor = (e: Pick<Env, "records">, client: string,
  order: string, plan: string) => e.records.get<PreflightAdvice>(ADVICE,
  `${client}/${order}/${plan}`);
