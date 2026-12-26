// The record of an Arabic review (LEDGER 4me), filed beside the text.
// A fixed Arabic text is served only when its record passes: it names
// this exact text (by hash), the checkers that ran, both reviewers
// (two Claude models), and their verdicts. Pure: no tool runs
// here, so a server can read a record without any checker installed.
import { z } from "zod";
import {
  MARKETING_RUNAWAY_CHARS, MarketingConsult } from "@payroll/contract";
import { marketingToolsRecordProblems } from "./tools-record";
import type { MarketingToolsRecord } from "./tools-record";
import { judgedProblems } from "./judged-lines";
import { Retired, retiredProblems } from "./retired";
import { marketingArabicTextHash } from "./text-hash";
import type { MarketingArabicLine } from "./types";

export { marketingArabicTextHash };

const Finding = z.strictObject({
  ref: z.string().min(1).max(20),
  source: z.string().min(1).max(40),
  line: z.string().min(1).max(80),
  excerpt: z.string().max(5000), message: z.string().max(
    MARKETING_RUNAWAY_CHARS),
  fix: z.string().max(MARKETING_RUNAWAY_CHARS).optional(),
});
const Clear = z.strictObject({ ref: z.string().min(1).max(20),
  because: z.string().min(3).max(MARKETING_RUNAWAY_CHARS) });
const Fault = z.strictObject({ line: z.string().min(1).max(80),
  fault: z.string().min(1).max(MARKETING_RUNAWAY_CHARS), fix: z.string().max(
    MARKETING_RUNAWAY_CHARS).optional() });
const Review = z.strictObject({
  role: z.enum(["editor", "second"]), seat: z.string().min(1).max(80),
  model: z.string().min(1).max(120),
  verdict: z.enum(["pass", "faults"]),
  faults: z.array(Fault).max(200), clears: z.array(Clear).max(500),
  words: z.string().min(1).max(MARKETING_RUNAWAY_CHARS).optional(),
  at: z.string().min(10).max(40),
});
const Round = z.strictObject({
  n: z.number().int().min(0).max(4),
  textHash: z.string().regex(/^[0-9a-f]{64}$/),
  engineFaults: z.array(Finding).max(500),
  tools: z.array(z.strictObject({ tool: z.string().max(40),
    ran: z.boolean(), why: z.string().max(MARKETING_RUNAWAY_CHARS).optional(),
    findings: z.array(Finding).max(500) })).max(10),
  reviews: z.array(Review).max(2),
  /** The writer's note on the round that followed, if any. */
  rewrittenBy: z.strictObject({ seat: z.string().max(80),
    model: z.string().max(120) }).optional(),
});
export const MarketingArabicRecord = z.strictObject({
  version: z.literal(1),
  subject: z.string().min(1).max(200),
  textHash: z.string().regex(/^[0-9a-f]{64}$/),
  lines: z.array(z.strictObject({ id: z.string(), ar: z.string(),
    en: z.string().optional() })).min(1).max(2000),
  /** Words the checkers were told not to judge, joined by `|` (a
  * list of strings would be joined by the file's own wrapping). */
  known: z.string().max(MARKETING_RUNAWAY_CHARS).optional(),
  date: z.string().min(10).max(40),
  verdict: z.enum(["approved", "held"]),
  heldBecause: z.string().max(MARKETING_RUNAWAY_CHARS).optional(),
  // the first reading, three rewrites, and the one a ruling sends back
  rounds: z.array(Round).min(1).max(5),
  retired: Retired.optional(),
  /** The readers' talks with the writer (channel `arabic-approve`). */
  // per reader the last ruled talk and the one after it
  talks: z.array(MarketingConsult).max(4).optional(),
});
export type MarketingArabicRecord = z.infer<typeof MarketingArabicRecord>;
export type MarketingArabicReview = z.infer<typeof Review>;

/** The tools a record must show as run, on a passing record. */
export const MARKETING_ARABIC_REQUIRED_TOOLS =
  ["languagetool", "camel"] as const;

const WIDTH = 52;

/** A string longer than the width, as pieces that join back to it,
 * cut at a space where there is one: a record is kept in files whose
 * lines are at most 80 characters, and a JSON string cannot wrap. */
function pieces(s: string): string | string[] {
  const chars = [...s];
  if (chars.length <= WIDTH) return s;
  const out: string[] = [];
  let at = 0;
  while (chars.length - at > WIDTH) {
    const room = chars.slice(at, at + WIDTH);
    const sp = room.lastIndexOf(" ");
    const n = sp > WIDTH / 2 ? sp + 1 : WIDTH;
    out.push(chars.slice(at, at + n).join(""));
    at += n;
  }
  out.push(chars.slice(at).join(""));
  return out;
}

const wrap = (v: unknown): unknown => typeof v === "string" ? pieces(v)
  : Array.isArray(v) ? v.map(wrap) : v && typeof v === "object"
    ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, wrap(x)]))
    : v;
const unwrap = (v: unknown): unknown => Array.isArray(v)
  ? (v.length > 0 && v.every((x) => typeof x === "string") ? v.join("")
    : v.map(unwrap))
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v)
    .map(([k, x]) => [k, unwrap(x)])) : v;

/** The record as the JSON a file keeps: long strings in pieces. */
export const marketingArabicRecordJson = (
  r: MarketingArabicRecord | MarketingToolsRecord,
): string => `${JSON.stringify(wrap(r), null, 1)}\n`;

/** The manager ruled, both sides confirmed, that the text stands
 * against this reader. The checkers' findings are still judged. */
const ruledStands = (r: MarketingArabicRecord, role: string) => {
  const base = `${r.subject.slice(0, 100)}:${role}`;
  const t = (r.talks ?? []).filter((x) => x.id === base
    || x.id.startsWith(`${base}:`)).at(-1);
  return t?.state === "confirmed" && t.ruler !== undefined
    && t.stands === true;
};

/** Why a record does not pass for this text; [] when it passes. */
export function marketingArabicRecordProblems(
  raw: unknown, lines: readonly MarketingArabicLine[],
): string[] {
  const un = unwrap(raw);
  // A record of the tools tier (LEDGER 4vq) is served like the seat tier.
  if ((un as { tier?: unknown } | null)?.tier === "tools") {
    return marketingToolsRecordProblems(un, lines);
  }
  const p = MarketingArabicRecord.safeParse(un);
  if (!p.success) return ["the record is not readable"];
  const r = p.data;
  const out = judgedProblems(r.lines, lines);
  // the hashes prove the judged lines are the record's own
  const hash = marketingArabicTextHash(r.lines);
  if (r.textHash !== hash) out.push("the record is for another text");
  if (r.verdict !== "approved") out.push("the record is held");
  const last = r.rounds[r.rounds.length - 1]!;
  // retired rows leave the rounds as judged
  if (last.textHash !== (r.retired?.judgedTextHash ?? hash)) {
    out.push("the last round is of another text");
  }
  out.push(...retiredProblems(r));
  const by = Object.fromEntries(last.reviews.map((v) => [v.role, v]));
  for (const role of ["editor", "second"] as const) {
    const v = by[role];
    if (!v) out.push(`no ${role} review`);
    else if ((v.verdict !== "pass" || v.faults.length > 0)
      && !ruledStands(r, role)) {
      out.push(`the ${role} review failed`);
    }
  }
  if (by.editor && by.second && by.editor.model === by.second.model) {
    out.push("both reviews are from one model");
  }
  if (last.engineFaults.length > 0) out.push("engine faults are open");
  for (const t of MARKETING_ARABIC_REQUIRED_TOOLS) {
    if (!last.tools.some((x) => x.tool === t && x.ran)) {
      out.push(`the ${t} checker did not run`);
    }
  }
  const refs = last.tools.flatMap((t) => t.findings.map((f) => f.ref));
  for (const v of last.reviews) {
    const cleared = new Set(v.clears.map((c) => c.ref));
    const open = refs.filter((f) => !cleared.has(f));
    if (open.length > 0) out.push(`the ${v.role} review leaves `
      + `${open.join(", ")} open`);
  }
  return out;
}

/** True when the record passes for this text. */

export const marketingArabicRecordPasses = (
  raw: unknown, lines: readonly MarketingArabicLine[],
): boolean => marketingArabicRecordProblems(raw, lines).length === 0;

/** Whether a record still covers the lines shown now: it passes for its
 * own lines and each shown line is one of them, unchanged. A line taken
 * out since the run unapproves nothing; an edit or an addition does. */
export function marketingArabicRecordCovers(
  raw: unknown, lines: readonly MarketingArabicLine[],
): boolean {
  const own = (unwrap(raw) as { lines?: MarketingArabicLine[] } | null
    | undefined)?.lines;
  if (!own || lines.length === 0) return false;
  const key = (l: MarketingArabicLine) =>
    JSON.stringify([l.id, l.ar, l.en ?? null]);
  const approved = new Set(own.map(key));
  return lines.every((l) => approved.has(key(l)))
    && marketingArabicRecordPasses(raw, own);
}
export type { MarketingArabicLine } from "./types";
