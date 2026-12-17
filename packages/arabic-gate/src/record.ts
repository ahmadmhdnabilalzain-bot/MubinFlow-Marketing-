// The record of an Arabic review (LEDGER 4me), filed beside the text.
// A fixed Arabic text is served only when its record passes: it names
// this exact text (by hash), the checkers that ran, both reviewers
// (one Claude, one Gemini), and their verdicts. Pure: no tool runs
// here, so a server can read a record without any checker installed.
import { createHash } from "node:crypto";
import { z } from "zod";
import type { MarketingArabicLine } from "./types";

export const MARKETING_ARABIC_FAMILIES = ["claude", "gemini"] as const;
const Family = z.enum(MARKETING_ARABIC_FAMILIES);
const Finding = z.strictObject({
  ref: z.string().min(1).max(20),
  source: z.string().min(1).max(40),
  line: z.string().min(1).max(80),
  excerpt: z.string().max(5000), message: z.string().max(2000),
  fix: z.string().max(5000).optional(),
});
const Clear = z.strictObject({ ref: z.string().min(1).max(20),
  because: z.string().min(3).max(2000) });
const Fault = z.strictObject({ line: z.string().min(1).max(80),
  fault: z.string().min(1).max(2000), fix: z.string().max(5000).optional() });
const Review = z.strictObject({
  role: z.enum(["editor", "second"]), seat: z.string().min(1).max(80),
  family: Family, model: z.string().min(1).max(120),
  verdict: z.enum(["pass", "faults"]),
  faults: z.array(Fault).max(200), clears: z.array(Clear).max(500),
  at: z.string().min(10).max(40),
});
const Round = z.strictObject({
  n: z.number().int().min(0).max(2),
  textHash: z.string().regex(/^[0-9a-f]{64}$/),
  engineFaults: z.array(Finding).max(500),
  tools: z.array(z.strictObject({ tool: z.string().max(40),
    ran: z.boolean(), why: z.string().max(500).optional(),
    findings: z.array(Finding).max(500) })).max(10),
  reviews: z.array(Review).max(2),
  /** The writer's note on the round that followed, if any. */
  rewrittenBy: z.strictObject({ seat: z.string().max(80),
    family: Family, model: z.string().max(120) }).optional(),
});
export const MarketingArabicRecord = z.strictObject({
  version: z.literal(1),
  subject: z.string().min(1).max(200),
  textHash: z.string().regex(/^[0-9a-f]{64}$/),
  lines: z.array(z.strictObject({ id: z.string(), ar: z.string(),
    en: z.string().optional() })).min(1).max(2000),
  /** Words the checkers were told not to judge, joined by `|` (a
  * list of strings would be joined by the file's own wrapping). */
  known: z.string().max(2000).optional(),
  date: z.string().min(10).max(40),
  verdict: z.enum(["approved", "held"]),
  heldBecause: z.string().max(2000).optional(),
  rounds: z.array(Round).min(1).max(3),
});
export type MarketingArabicRecord = z.infer<typeof MarketingArabicRecord>;
export type MarketingArabicReview = z.infer<typeof Review>;

/** The tools a record must show as run, on a passing record. */
export const MARKETING_ARABIC_REQUIRED_TOOLS =
  ["languagetool", "camel"] as const;

/** The hash of a text: its lines, in order, as id, Arabic, English. */
export function marketingArabicTextHash(
  lines: readonly MarketingArabicLine[],
): string {
  const canon = JSON.stringify(lines.map((l) => [l.id, l.ar, l.en ?? null]));
  return createHash("sha256").update(canon, "utf8").digest("hex");
}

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
export const marketingArabicRecordJson = (r: MarketingArabicRecord):
string => `${JSON.stringify(wrap(r), null, 1)}\n`;

/** Why a record does not pass for this text; [] when it passes. */
export function marketingArabicRecordProblems(
  raw: unknown, lines: readonly MarketingArabicLine[],
): string[] {
  const p = MarketingArabicRecord.safeParse(unwrap(raw));
  if (!p.success) return ["the record is not readable"];
  const r = p.data;
  const out: string[] = [];
  const hash = marketingArabicTextHash(lines);
  if (r.textHash !== hash || marketingArabicTextHash(r.lines) !== hash) {
    out.push("the record is for another text");
  }
  if (r.verdict !== "approved") out.push("the record is held");
  const last = r.rounds[r.rounds.length - 1]!;
  if (last.textHash !== hash) out.push("the last round is of another text");
  const by = Object.fromEntries(last.reviews.map((v) => [v.role, v]));
  for (const role of ["editor", "second"] as const) {
    const v = by[role];
    if (!v) out.push(`no ${role} review`);
    else if (v.verdict !== "pass" || v.faults.length > 0) {
      out.push(`the ${role} review failed`);
    }
  }
  if (by.editor && by.second && by.editor.family === by.second.family) {
    out.push("both reviews are from one model family");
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
export type { MarketingArabicLine } from "./types";
