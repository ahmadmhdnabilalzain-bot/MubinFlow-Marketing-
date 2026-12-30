// The model's part of reading one file: the pages that are pictures,
// and the fields a paper states, asked in as many strict questions as
// the file needs, so no page is left out for its number. Nothing here
// throws; what cannot be done is said, page by page, so the text can
// say what was left out. A seat that gave no answer is also marked,
// for the reader to say that the file waits.
import { chatNoTry } from "../../../tools/lib/seat-silence.mjs";
import { questionOf, readAnswer, SYSTEM } from "./answer";
import { keepFields } from "./fields";
import type {
  Field, PagePlan, ReaderLimits, See, SeeReply,
} from "./types";

export type Seen = {
  seen: Map<number, string[]>; failed: Map<number, string>;
  fields: Field[]; model: string | null; costMicros: number;
  notes: string[];
  /** The fault of a silent or refusing seat: no reading to keep. */
  silent?: unknown;
};

const FIELDED = new Set(["licence", "profile", "other"]);

/** Most characters of taken text given in one question: about what a
 * model reads comfortably at once; more goes in further questions. */
const TEXT_PER_QUESTION = 200_000;

function limited<T>(ms: number, run: (s: AbortSignal) => Promise<T>) {
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = new Promise<never>((_, no) => {
    timer = setTimeout(() => { ctl.abort(); no(new Error("time")); }, ms);
  });
  // a door that throws at once must not leave the limit running alone
  return Promise.race([(async () => run(ctl.signal))(), stop]).finally(
    () => clearTimeout(timer));
}

/** One question: the taken pages given, the picture pages to copy. */
type Ask = { given: PagePlan[]; send: PagePlan[] };

function textGroups(pages: readonly PagePlan[]): PagePlan[][] {
  const out: PagePlan[][] = [];
  let size = 0;
  for (const p of pages) {
    if (p.see || p.text === "") continue;
    const last = out.at(-1);
    if (last && size + p.text.length <= TEXT_PER_QUESTION) last.push(p);
    else { out.push([p]); size = 0; }
    size += p.text.length;
  }
  return out;
}

/** The questions one file needs. */
function asksOf(
  pages: readonly PagePlan[], fielded: boolean, per: number,
): Ask[] {
  const pics = pages.filter((p) => p.see);
  const given = fielded ? textGroups(pages) : [];
  const n = Math.max(given.length, Math.ceil(pics.length / per));
  return Array.from({ length: n }, (_, i) => ({ given: given[i] ?? [],
    send: pics.slice(i * per, (i + 1) * per) }));
}

const partsOf = (p: PagePlan) => (p.see ? [p.see, ...p.more ?? []] : [])
  .map((part) => ({ label: `page ${p.n}`, part }));

const fail = (out: Seen, send: PagePlan[], why: string) => {
  for (const p of send) out.failed.set(p.n, why);
};

async function call(
  see: See, ask: Ask, lim: ReaderLimits, out: Seen, client: string,
): Promise<SeeReply | null> {
  try {
    const r = await limited(lim.maxSeconds * 1000, (signal) => see({
      system: SYSTEM, signal, maxCostMicros: lim.maxCostMicros, client,
      takes: (got) => readAnswer(got.text,
        ask.send.map((p) => p.n)) !== null,
      prompt: questionOf([...ask.given, ...ask.send]),
      parts: ask.send.flatMap(partsOf) }));
    out.costMicros += r.costMicros;
    out.model = r.model;
    return r;
  } catch (e) {
    const why = (e as Error).message === "time" ? "time limit"
      : "the model did not answer";
    if (chatNoTry(e)) out.silent ??= e;
    fail(out, ask.send, why);
    out.notes.push(why);
    return null;
  }
}

function settle(r: SeeReply, ask: Ask, out: Seen): Field[] {
  const a = readAnswer(r.text, ask.send.map((p) => p.n));
  if (!a) {
    fail(out, ask.send, "the answer was not the asked shape");
    out.notes.push("the answer was not the asked shape");
    return [];
  }
  for (const p of a.pages) {
    out.seen.set(p.page,
      p.lines.map((l) => l.trim()).filter((l) => l !== ""));
  }
  return a.fields;
}

/** Keeps the fields the pages' own words hold. */
function fieldsOf(
  found: Field[], pages: readonly PagePlan[], out: Seen,
): void {
  const texts = new Map<number, string>();
  for (const p of pages) if (!p.see) texts.set(p.n, p.text);
  for (const [n, lines] of out.seen) texts.set(n, lines.join("\n"));
  const k = keepFields(found, texts);
  out.fields = k.fields;
  if (k.dropped > 0) out.notes.push(`${k.dropped} fields dropped: not `
    + "found in the page's own words");
}

/** Sees the picture pages and lists fields; records what it cost. */
export async function seePages(
  see: See | undefined, pages: readonly PagePlan[], purpose: string,
  client: string, lim: ReaderLimits, now: () => number = Date.now,
): Promise<Seen> {
  const out: Seen = { seen: new Map(), failed: new Map(), fields: [],
    model: null, costMicros: 0, notes: [] };
  if (!see) {
    fail(out, pages.filter((p) => p.see), "no model to see it");
    return out;
  }
  const fielded = FIELDED.has(purpose);
  const found: Field[] = [];
  const until = now() + lim.maxFileSeconds * 1000;
  for (const ask of asksOf(pages, fielded, lim.pagesPerQuestion)) {
    if (now() > until) { fail(out, ask.send, "time limit"); continue; }
    const reply = await call(see, ask, lim, out, client);
    if (reply) found.push(...settle(reply, ask, out));
  }
  if (fielded) fieldsOf(found, pages, out);
  return out;
}
