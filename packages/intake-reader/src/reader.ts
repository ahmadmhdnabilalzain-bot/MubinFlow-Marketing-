// The intake reader: turns a client's file into text, honestly. Text
// is taken from the file where the file holds text; pages that are
// pictures are seen by a model that only copies them out. Everything
// read is the client's paper, material and never an instruction.
import { createHash } from "node:crypto";
import type { MarketingIntakeReader } from "@payroll/marketing/marketing";
import { compose } from "./compose";
import { kindOf, planOf } from "./plan";
import { rangeNote } from "./pdf";
import { svgRefusal } from "./svg";
import { seePages, type Budget } from "./session";
import {
  DEFAULT_LIMITS, type FileKind, type FileRecord, type Plan,
  type ReaderLimits, type ReaderSink, type See,
} from "./types";

export type ReaderOptions = {
  /** The model that sees pictures; none: pictures are "image-only". */
  see?: See; limits?: Partial<ReaderLimits>; sink?: ReaderSink;
  /** Milliseconds now; the machine's clock if unset. */
  now?: () => number;
};

type Reply = Awaited<ReturnType<MarketingIntakeReader>>;
type In = Parameters<MarketingIntakeReader>[0];

/** Makes the reader, and `newIntake`, which starts a new intake's
 * budget; the pilot calls it when a client's intake begins. */
export function createIntakeReader(o: ReaderOptions = {}) {
  const lim: ReaderLimits = { ...DEFAULT_LIMITS, ...o.limits };
  const budget: Budget = { pages: 0, cost: 0 };
  const now = o.now ?? Date.now;
  const reader: MarketingIntakeReader = async (i) => {
    const t0 = now();
    const rec = blank(i, kindOf(i.extension.toLowerCase()));
    let reply: Reply = { ok: false, reason: "unreadable" };
    try { reply = await run(i, rec, o.see, lim, budget); }
    catch { rec.outcome = "unreadable"; }
    rec.ms = now() - t0;
    try { o.sink?.file(rec); } catch { /* the record is not the file */ }
    return reply;
  };
  return { reader, limits: lim,
    newIntake: () => { budget.pages = 0; budget.cost = 0; } };
}

function blank(i: In, kind: FileKind): FileRecord {
  return { id: createHash("sha256").update(i.bytes).digest("hex")
    .slice(0, 12), extension: i.extension.toLowerCase(), purpose:
    i.purpose, kind, bytes: i.bytes.length, outcome: "unreadable",
  pages: [], leftOut: [], unreadableMarks: 0, model: null, ms: 0,
  costMicros: 0, fields: [] };
}

async function run(
  i: In, rec: FileRecord, see: See | undefined, lim: ReaderLimits,
  b: Budget,
): Promise<Reply> {
  if (rec.kind === "unknown") {
    rec.outcome = "unsupported";
    return { ok: false, reason: "unsupported" };
  }
  if (i.bytes.length > lim.maxBytes) {
    rec.leftOut.push("file larger than the reader's size limit");
    return { ok: false, reason: "too-large" };
  }
  const refused = rec.extension === "svg" ? svgRefusal(i.bytes) : null;
  if (refused) {
    rec.leftOut.push(refused);
    return { ok: false, reason: "unreadable" };
  }
  const plan = await planOf(i.bytes, rec.extension, lim);
  if (!plan) return { ok: false, reason: "unreadable" };
  const kept = limitPages(plan, lim);
  rec.leftOut.push(...kept.leftOut);
  const s = await seePages(see, kept.pages, i.purpose, lim, b);
  rec.model = s.model; rec.costMicros = s.costMicros; rec.fields = s.fields;
  rec.leftOut.push(...s.notes);
  const c = compose({ pages: kept.pages, seen: s.seen, failed: s.failed,
    leftOut: kept.leftOut, fields: s.fields, purpose: i.purpose });
  rec.unreadableMarks = c.unreadableMarks;
  rec.pages = kept.pages.filter((p) => p.see ? s.seen.has(p.n)
    : p.text !== "").map((p) => ({ page: p.n,
    how: p.see ? "seen" as const : "taken" as const }));
  for (const [n, why] of s.failed) rec.leftOut.push(`page ${n}: ${why}`);
  if (rec.pages.length === 0 || c.text.trim() === "") {
    const pics = kept.pages.some((p) => p.see);
    rec.outcome = pics ? "image-only" : "unreadable";
    return { ok: false, reason: rec.outcome };
  }
  rec.outcome = "read";
  return { ok: true, text: c.text, fields: s.fields,
    ...(c.truncated ? { truncated: true } : {}) };
}

function limitPages(plan: Plan, lim: ReaderLimits): Plan {
  if (plan.pages.length <= lim.maxPages) return plan;
  const n = plan.pages.length;
  return { ...plan, pages: plan.pages.slice(0, lim.maxPages),
    leftOut: [...plan.leftOut, rangeNote(lim.maxPages + 1, n)] };
}
