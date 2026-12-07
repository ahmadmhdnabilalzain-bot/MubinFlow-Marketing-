// The model's part of reading one file: the pages that are pictures,
// and the fields a paper states, in one strict question, inside the
// limits. Nothing here throws; what cannot be done is said, page by
// page, so the text can say what was left out.
import { questionOf, readAnswer, SYSTEM } from "./answer";
import { keepFields } from "./fields";
import type {
  Field, PagePlan, ReaderLimits, See, SeeReply,
} from "./types";

/** What one intake has used so far. */
export type Budget = { pages: number; cost: number };

export type Seen = {
  seen: Map<number, string[]>; failed: Map<number, string>;
  fields: Field[]; model: string | null; costMicros: number;
  notes: string[];
};

const FIELDED = new Set(["licence", "profile", "other"]);

function limited<T>(ms: number, run: (s: AbortSignal) => Promise<T>) {
  const ctl = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = new Promise<never>((_, no) => {
    timer = setTimeout(() => { ctl.abort(); no(new Error("time")); }, ms);
  });
  return Promise.race([run(ctl.signal), stop]).finally(
    () => clearTimeout(timer));
}

const empty = (): Seen => ({ seen: new Map(), failed: new Map(),
  fields: [], model: null, costMicros: 0, notes: [] });

function overLimit(pics: PagePlan[], lim: ReaderLimits, b: Budget):
{ send: PagePlan[]; why: string | null } {
  if (b.cost >= lim.maxCostMicrosPerIntake) {
    return { send: [], why: "cost limit for this intake" };
  }
  const room = Math.max(0, lim.maxSeenPagesPerIntake - b.pages);
  return { send: pics.slice(0, room), why: pics.length > room
    ? "limit on pages seen in this intake" : null };
}

/** Sees the picture pages and lists fields; records what it cost. */
export async function seePages(
  see: See | undefined, pages: readonly PagePlan[], purpose: string,
  lim: ReaderLimits, b: Budget,
): Promise<Seen> {
  const out = empty();
  const pics = pages.filter((p) => p.see);
  const { send, why } = overLimit(pics, lim, b);
  for (const p of pics) if (!send.includes(p)) {
    out.failed.set(p.n, why ?? "not read");
  }
  const hasText = pages.some((p) => !p.see && p.text !== "");
  const wantFields = FIELDED.has(purpose) && hasText;
  if (!see) {
    for (const p of send) out.failed.set(p.n, "no model to see it");
    return out;
  }
  if (send.length === 0 && !(wantFields && why === null)) return out;
  const ask = send.length === 0 ? pages.filter((p) => !p.see)
    : [...pages.filter((p) => !p.see), ...send];
  const reply = await call(see, ask, send, lim, b, out);
  if (reply) settle(reply, pages, send, FIELDED.has(purpose), out);
  return out;
}

async function call(
  see: See, ask: PagePlan[], send: PagePlan[], lim: ReaderLimits,
  b: Budget, out: Seen,
): Promise<SeeReply | null> {
  b.pages += send.length;
  const left = lim.maxCostMicrosPerIntake - b.cost;
  try {
    const r = await limited(lim.maxSeconds * 1000, (signal) => see({
      system: SYSTEM, prompt: questionOf(ask), signal,
      maxCostMicros: Math.max(0, Math.min(lim.maxCostMicros, left)),
      parts: send.map((p) => ({ label: `page ${p.n}`,
        part: p.see ?? null })) }));
    b.cost += r.costMicros; out.costMicros = r.costMicros;
    out.model = r.model;
    return r;
  } catch (e) {
    const why = (e as Error).message === "time" ? "time limit"
      : "the model did not answer";
    for (const p of send) out.failed.set(p.n, why);
    out.notes.push(why);
    return null;
  }
}

function settle(
  r: SeeReply, pages: readonly PagePlan[], send: PagePlan[],
  fielded: boolean, out: Seen,
): void {
  const a = readAnswer(r.text, send.map((p) => p.n));
  if (!a) {
    for (const p of send) {
      out.failed.set(p.n, "the answer was not the asked shape");
    }
    out.notes.push("the answer was not the asked shape");
    return;
  }
  const texts = new Map<number, string>();
  for (const p of pages) if (!p.see) texts.set(p.n, p.text);
  for (const p of a.pages) {
    const lines = p.lines.map((l) => l.trim()).filter((l) => l !== "");
    out.seen.set(p.page, lines);
    texts.set(p.page, lines.join("\n"));
  }
  if (!fielded) return;
  const k = keepFields(a.fields, texts);
  out.fields = k.fields;
  if (k.dropped > 0) out.notes.push(`${k.dropped} fields dropped: not `
    + "found in the page's own words");
}
