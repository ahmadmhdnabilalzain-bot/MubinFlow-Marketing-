// `marketingArabicApproved` (LEDGER 4me): a fixed Arabic text, with its
// English source, is approved only when the engine's checks and the
// local checkers leave nothing open, the Arabic editor passes it, and a
// second reviewer from the other model family passes it. A review that
// finds faults sends them to the writer; after two rewrites a text that
// still fails is held. Every round, every verdict and every model is
// kept in the record.
import {
  marketingEngineFaults, marketingRewriteDrift,
} from "./engine-checks";
import {
  parseReview, parseRewrite, reviewTask, rewriteTask,
  type RefFinding, type ReviewAnswer,
} from "./protocol";
import {
  marketingArabicTextHash, MARKETING_ARABIC_REQUIRED_TOOLS,
  type MarketingArabicRecord, type MarketingArabicReview,
} from "./record";
import { marketingRunDefaultTools } from "./tools";
import type {
  MarketingArabicFinding, MarketingArabicLine, MarketingToolRun,
} from "./types";

type Family = MarketingArabicReview["family"];
/** A seat: who answers, on which model, and how a task reaches it. */
export type MarketingSeat = { seat: string; family: Family;
  model: string; ask: (task: string) => Promise<string> };
export type MarketingApprovalDeps = {
  editor: MarketingSeat; second: MarketingSeat; writer: MarketingSeat;
  runTools?: (l: readonly MarketingArabicLine[]) =>
    Promise<MarketingToolRun[]>;
  now?: () => string;
};
export type MarketingApprovalResult = {
  approved: boolean; lines: MarketingArabicLine[];
  record: MarketingArabicRecord };
type Round = MarketingArabicRecord["rounds"][number];
type Fault = ReviewAnswer["faults"][number];

export const MARKETING_ARABIC_MAX_REWRITES = 2;
const tag = (f: MarketingArabicFinding, ref: string): RefFinding =>
  ({ ...f, ref });

async function review(role: "editor" | "second", s: MarketingSeat,
  lines: readonly MarketingArabicLine[], found: RefFinding[],
  now: () => string): Promise<MarketingArabicReview | null> {
  const task = reviewTask(role, lines, found);
  const a = parseReview(await s.ask(task))
    ?? parseReview(await s.ask(task));
  if (!a) return null;
  const cleared = new Set(a.clears.map((c) => c.ref));
  const open: Fault[] = found.filter((f) => !cleared.has(f.ref)
    && !a.faults.some((x) => x.line === f.line)).map((f) => ({ line: f.line,
    fault: `${f.ref} was neither cleared nor put right: ${f.message}`,
    ...(f.fix ? { fix: f.fix } : {}) }));
  const faults = [...a.faults, ...open];
  return { role, seat: s.seat, family: s.family, model: s.model,
    verdict: a.verdict === "pass" && faults.length === 0 ? "pass"
      : "faults", faults, clears: a.clears, at: now() };
}

const hasArabic = (l: MarketingArabicLine) =>
  /[\u0621-\u064A]/u.test(l.ar);

async function evaluate(n: number, all: readonly MarketingArabicLine[],
  drift: MarketingArabicFinding[], d: MarketingApprovalDeps,
  now: () => string): Promise<{ round: Round; faults: Fault[];
  unreadable?: string }> {
  // A line with no Arabic letter (an "@") is in the hash, not in review.
  const lines = all.filter(hasArabic);
  const runs = await (d.runTools ?? marketingRunDefaultTools)(lines);
  let k = 0;
  const ref = () => `F${++k}`;
  const engine = [...marketingEngineFaults(lines), ...drift]
    .map((f) => tag(f, ref()));
  const tools = runs.map((r) => ({ tool: r.tool, ran: r.ran,
    ...(r.ran ? {} : { why: r.why }),
    findings: r.ran ? r.findings.map((f) => tag(f, ref())) : [] }));
  const round: Round = { n, textHash: marketingArabicTextHash(all),
    engineFaults: engine, tools, reviews: [] };
  const down = MARKETING_ARABIC_REQUIRED_TOOLS.filter((t) =>
    !runs.some((r) => r.tool === t && r.ran));
  if (down.length > 0) return { round, faults: [],
    unreadable: `the ${down.join(" and ")} checker did not run` };
  if (engine.length > 0) return { round, faults: engine.map((f) => ({
    line: f.line, fault: `"${f.excerpt}": ${f.message}`,
    ...(f.fix ? { fix: f.fix } : {}) })) };
  const found = tools.flatMap((t) => t.findings);
  for (const [role, seat] of [["editor", d.editor],
    ["second", d.second]] as const) {
    const v = await review(role, seat, lines, found, now);
    if (!v) return { round, faults: [],
      unreadable: `the ${role} answered in no readable form` };
    round.reviews.push(v);
    if (v.verdict === "faults") return { round, faults: v.faults };
  }
  return { round, faults: [] };
}

/** Runs the whole gate on one text and returns the record. */
export async function marketingArabicApproved(
  input: { subject: string; lines: readonly MarketingArabicLine[] },
  d: MarketingApprovalDeps,
): Promise<MarketingApprovalResult> {
  if (d.editor.family === d.second.family) {
    throw new Error("the second reviewer must be of the other model family");
  }
  const now = d.now ?? (() => new Date().toISOString());
  let lines = input.lines.map((l) => ({ ...l }));
  let drift: MarketingArabicFinding[] = [];
  const rounds: Round[] = [];
  let held: string | undefined;
  for (let n = 0; n <= MARKETING_ARABIC_MAX_REWRITES; n++) {
    const r = await evaluate(n, lines, drift, d, now);
    rounds.push(r.round);
    if (r.unreadable) { held = r.unreadable; break; }
    if (r.faults.length === 0) break;
    if (n === MARKETING_ARABIC_MAX_REWRITES) {
      held = `${r.faults.length} fault(s) stand after ${n} rewrites`;
      break;
    }
    const next = parseRewrite(await d.writer.ask(rewriteTask(lines,
      r.faults)), lines);
    if (!next) { held = "the writer answered in no readable form"; break; }
    r.round.rewrittenBy = { seat: d.writer.seat, family: d.writer.family,
      model: d.writer.model };
    drift = next.flatMap((l, i) => marketingRewriteDrift(
      input.lines[i]!, l));
    lines = next;
  }
  const approved = held === undefined;
  const record: MarketingArabicRecord = { version: 1,
    subject: input.subject, textHash: marketingArabicTextHash(lines),
    lines, date: now(), verdict: approved ? "approved" : "held",
    ...(held ? { heldBecause: held } : {}), rounds };
  return { approved, lines, record };
}
