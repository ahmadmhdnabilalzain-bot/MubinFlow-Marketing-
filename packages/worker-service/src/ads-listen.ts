// rv-ads-listen: the weekly listening digest of the ads order (4uo:
// listening lives in the ads service). Each week it reads the PUBLIC
// mentions of the client's brand and of the rivals the client named,
// with searches in English and in Arabic, counts them with
// `@payroll/marketing-listening` (share of voice, sentiment) and tells
// the client once, in both languages. It sends no reply to anyone:
// replies are the replies door's work, and this file never touches it.
// The collector door and the sentiment labeller are recorded stand-ins
// (4sm, 4uo): no platform or collector is called from here.
import {
  compareVoice, shareOfVoice, type Base, type BrandCount, type QueryTest,
  type SentimentTest, type ShareOfVoice,
} from "@payroll/marketing-listening";
import {
  addDays, COLL, gulfDate, ORDERS, type AdsOrderRecord, type AdsState,
} from "./ads-core";
import { queueClientMessage } from "./client-messages";
import type { Words } from "./ads-order-texts";
import type { AdsPorts } from "./ads-ports";
import type { JobEnv, JobRan } from "./jobs";

export const LISTEN = "ads-listen";
export type Lang = "en" | "ar";
export const LANGS: readonly Lang[] = ["en", "ar"];

/** One public post or comment found by a search. Anything not public
 * is dropped and counted, never read. */
export type Mention = { id: string; brand: string; at: string;
  lang: Lang; repost: boolean; visibility: "public" | "private";
  text: string };
export type Feeling = "positive" | "negative" | "neutral";

/** A frozen, tested search for one brand: its own words in each
 * language. `test` is the `testQuery` result; only a pass counts. */
export type BrandSearch = { brand: string; own: boolean; version: string;
  terms: Record<Lang, string[]>; test: QueryTest };
export type ListenSetup = { searches: BrandSearch[];
  /** The `testSentiment` result of the labeller; null: never tested. */
  sentiment: SentimentTest | null; source: string };

/** The collector door: public mentions for one search in one language. */
export interface ListenDoor {
  read(s: { brand: string; lang: Lang; text: string; version: string },
    from: string, to: string): Promise<Mention[]>;
}
export type ListenDeps = { door: ListenDoor;
  setup(client: string, order: string): Promise<ListenSetup>;
  /** The recorded stand-in for the sentiment tool (4sm). */
  label(m: Mention): Promise<Feeling> };

export type FeelingMode = "split" | "read-by-hand" | "none";
export type DigestRecord = { client: string; order: string; from: string;
  to: string; own: string; counted: number; reposts: number;
  dropped: number; mix: Record<string, number>; voice: ShareOfVoice;
  move?: { points: number; verdict: "moved" | "noise" };
  feeling: { mode: FeelingMode; split: Record<Feeling, number> };
  madeAt: string };

const quote = (t: string) => `"${t.replace(/"/g, "")}"`;
/** One search text per brand and language: its words, OR-joined. */
export const searchText = (s: BrandSearch, lang: Lang): string =>
  s.terms[lang].map(quote).join(" OR ");

/** The last whole Gulf week (Monday to Sunday) before `at`. */
export function lastWeek(at: string): { from: string; to: string } {
  const day = gulfDate(at);
  const dow = new Date(`${day}T00:00:00Z`).getUTCDay();
  const monday = addDays(day, -((dow + 6) % 7));
  return { from: addDays(monday, -7), to: addDays(monday, -1) };
}

/** What is wrong with the setup, in plain terms; empty when fit. */
export function setupProblems(s: ListenSetup): string[] {
  const own = s.searches.filter((x) => x.own);
  const out: string[] = [];
  if (own.length !== 1) out.push("exactly one search is the client's own");
  for (const x of s.searches) {
    for (const l of LANGS) {
      if (x.terms[l].filter((t) => t.trim()).length === 0) {
        out.push(`${x.brand} has no ${l === "en" ? "English" : "Arabic"}`
          + " words");
      }
    }
  }
  return out;
}

type Found = { items: Mention[]; dropped: number };

async function gather(d: ListenDeps, s: ListenSetup, from: string,
  to: string): Promise<Found> {
  const seen = new Set<string>();
  const items: Mention[] = [];
  let dropped = 0;
  for (const x of s.searches) {
    for (const lang of LANGS) {
      const got = await d.door.read({ brand: x.brand, lang,
        text: searchText(x, lang), version: x.version }, from, to);
      for (const m of got) {
        const k = `${x.brand}/${m.id}`;
        const day = gulfDate(m.at);
        if (seen.has(k) || day < from || day > to) continue;
        seen.add(k);
        if (m.visibility !== "public") { dropped++; continue; }
        items.push({ ...m, brand: x.brand });
      }
    }
  }
  return { items, dropped };
}

const countsOf = (s: ListenSetup, items: Mention[]): BrandCount[] =>
  s.searches.map((x) => {
    const mine = items.filter((m) => m.brand === x.brand);
    return { brand: x.brand,
      originals: mine.filter((m) => !m.repost).length,
      reposts: mine.filter((m) => m.repost).length,
      queryTested: x.test.verdict === "pass" };
  });

const versionOf = (s: ListenSetup) => s.searches.map((x) =>
  `${x.brand}:${x.version}`).sort().join(",");

async function feelings(d: ListenDeps, s: ListenSetup, items: Mention[]):
  Promise<DigestRecord["feeling"]> {
  const split = { positive: 0, negative: 0, neutral: 0 };
  const v = s.sentiment?.verdict;
  const mode: FeelingMode = v === "pass" ? "split"
    : v === "conditional" ? "read-by-hand" : "none";
  if (mode === "none") return { mode, split };
  const own = s.searches.find((x) => x.own)!.brand;
  for (const m of items.filter((x) => x.brand === own && !x.repost)) {
    split[await d.label(m)]++;
  }
  return { mode, split };
}

/** The digest of one week: counts, share of voice, the move since last
 * week, and the sentiment split only as far as the tool earned it. */
export async function makeDigest(d: ListenDeps, s: ListenSetup,
  ctx: { client: string; order: string; from: string; to: string;
    at: string; before?: DigestRecord }): Promise<DigestRecord> {
  const { items, dropped } = await gather(d, s, ctx.from, ctx.to);
  const originals = items.filter((m) => !m.repost);
  const mix: Record<string, number> = { ar: 0, en: 0 };
  for (const m of originals) mix[m.lang] = (mix[m.lang] ?? 0) + 1;
  const base: Base = { n: originals.length, queryVersion: versionOf(s),
    from: ctx.from, to: ctx.to, source: s.source, mix };
  const voice = shareOfVoice(countsOf(s, items), base);
  const own = s.searches.find((x) => x.own)!.brand;
  const cmp = ctx.before ? compareVoice(ctx.before.voice, voice) : null;
  const move = cmp?.moves.find((x) => x.brand === own);
  return { client: ctx.client, order: ctx.order, from: ctx.from,
    to: ctx.to, own, counted: originals.length,
    reposts: items.length - originals.length, dropped, mix, voice,
    ...(move ? { move: { points: move.points, verdict: move.verdict } }
      : {}),
    feeling: await feelings(d, s, items), madeAt: ctx.at };
}

const pc = (v: number) => `${Math.round(v * 100)}%`;

function noShare(r: DigestRecord): Words {
  const m = r.voice.reasons[0] ?? "";
  const rival = /two or more brands/.test(m);
  const test = /untested/.test(m);
  return {
    en: rival ? "No share of voice yet: name at least one rival."
      : test ? "No share of voice this week: a rival's search is not "
        + "tested yet." : "No share of voice this week: nothing was "
        + "counted.",
    ar: rival ? "لا حصة حضور بعد: سمّوا منافساً واحداً على الأقل."
      : test ? "لا حصة حضور هذا الأسبوع: بحث أحد المنافسين لم يُختبر بعد."
        : "لا حصة حضور هذا الأسبوع: لم يُحصَ شيء." };
}

function shareWords(r: DigestRecord): Words {
  if (!r.voice.ok) return noShare(r);
  const rows = (sep: string) => r.voice.rows.map((x) =>
    `${x.brand} ${pc(x.share.value)}`).join(sep);
  const n = r.voice.rows[0]!.share.base.n;
  return { en: `Share of voice over ${n} public posts: ${rows(", ")}.`,
    ar: `حصة الحضور، محسوبة على المنشورات العامة وعددها ${n}: `
      + `${rows("، ")}.` };
}

function moveWords(r: DigestRecord): Words {
  const m = r.move;
  if (!m) return { en: "", ar: "" };
  const p = Math.abs(m.points);
  if (m.verdict === "noise") return {
    en: " Against last week this is within normal weekly movement.",
    ar: " مقارنة بالأسبوع الماضي، هذا ضمن التذبذب الأسبوعي المعتاد." };
  const up = m.points >= 0;
  return { en: ` Against last week, ${r.own} is ${up ? "up" : "down"} `
    + `${p} points.`, ar: ` مقارنة بالأسبوع الماضي، ${up ? "ارتفعت"
    : "انخفضت"} حصة ${r.own} ${p} نقطة.` };
}

function feelingWords(r: DigestRecord): Words {
  const f = r.feeling, s = f.split;
  if (f.mode === "none") return {
    en: " We show no sentiment split this week: our reading is not "
      + "reliable enough yet.",
    ar: " لا نعرض تقسيماً للمشاعر هذا الأسبوع: قراءتنا ليست موثوقة بعد." };
  const hand = f.mode === "read-by-hand";
  return { en: ` Feeling in ${r.own}'s mentions: ${s.positive} positive, `
    + `${s.negative} negative, ${s.neutral} neutral`
    + `${hand ? " (read by hand: this is a guide, not a count)" : ""}.`,
  ar: ` المشاعر في الإشارات إلى ${r.own}: ${s.positive} إيجابي، ${s.negative} `
    + `سلبي، ${s.neutral} محايد${hand ? " (تُقرأ يدوياً: هذا مؤشر وليس "
      + "عدّاً)" : ""}.` };
}

/** The digest as the client reads it: plain, in both languages. */
export function digestWords(r: DigestRecord): Words {
  if (r.counted === 0) return {
    en: `Your weekly listening digest (${r.from} to ${r.to}). We found `
      + "no public mentions this week.",
    ar: `ملخص الاستماع الأسبوعي (${r.from} إلى ${r.to}). لم نجد أي `
      + "إشارة عامة هذا الأسبوع." };
  const sh = shareWords(r), mv = moveWords(r), fe = feelingWords(r);
  const mix = `${r.mix.en ?? 0} English, ${r.mix.ar ?? 0} Arabic`;
  return {
    en: `Your weekly listening digest (${r.from} to ${r.to}). We found `
      + `${r.counted} public mentions across your brand and the rivals `
      + `you named (${mix}). ${sh.en}${mv.en}${fe.en} These are public `
      + "mentions we could find, not every mention.",
    ar: `ملخص الاستماع الأسبوعي (${r.from} إلى ${r.to}). `
      + "عدد الإشارات العامة لعلامتكم ولمنافسيكم الذين سمّيتموهم: "
      + `${r.counted} (${r.mix.en ?? 0} بالإنجليزية، `
      + `${r.mix.ar ?? 0} بالعربية). ${sh.ar}${mv.ar}${fe.ar} هذه `
      + "إشارات عامة استطعنا إيجادها، وليست كل ما قيل." };
}

/** Makes each due digest once, on the Monday after the week ends. The
 * record keeps it, so the client is told once; a read that fails
 * leaves none and the next pass tries. A setup that is not fit is a
 * named hold, never a guess. No reply is sent here, ever. */
export async function adsListenJobs(e: JobEnv, p: AdsPorts,
  d: ListenDeps, client: string, at: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  const wk = lastWeek(at);
  for (const order of await p.order.orders(client)) {
    const key = `${client}/${order}`, job = `ads-listen:${order}`;
    const rec = await e.records.get<AdsOrderRecord>(ORDERS, key);
    const s = await e.records.get<AdsState>(COLL, key);
    if (!rec || rec.closed || !s || s.step !== "running") continue;
    const cfg = await p.order.config(client, order);
    if (cfg.closed || wk.to < cfg.periodStart) continue;
    if (await e.records.get(LISTEN, `${key}/${wk.from}`)) continue;
    try {
      const setup = await d.setup(client, order);
      if (setupProblems(setup).length) {
        out.push({ job, slot: wk.from, state: "held" }); continue;
      }
      const before = await e.records.get<DigestRecord>(LISTEN,
        `${key}/${addDays(wk.from, -7)}`);
      const dig = await makeDigest(d, setup, { client, order, ...wk, at,
        ...(before ? { before } : {}) });
      await e.records.put(LISTEN, `${key}/${wk.from}`, dig);
      await queueClientMessage(e, { client, key: `ads/${order}/listen/`
        + wk.from, kind: "stage", at, ...digestWords(dig) });
      out.push({ job, slot: wk.from, state: "done" });
    } catch { out.push({ job, slot: wk.from, state: "retrying" }); }
  }
  return out;
}
