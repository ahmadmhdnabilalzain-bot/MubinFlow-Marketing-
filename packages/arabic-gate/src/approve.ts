// `marketingArabicApproved` (LEDGER 4me): a fixed Arabic text, with its
// English source, is approved only when the engine's checks and the
// local checkers leave nothing open, the Arabic editor passes it, and a
// second reviewer on a different model passes it. A review that
// finds faults sends them to the writer; after three rewrites a text that
// still fails is held and its talk goes up (talks.ts). Every round,
// every verdict, every model and every talk is kept in the record.
import {
  marketingEngineFaults, marketingRewriteDrift,
} from "./engine-checks";
import type { MarketingKeptBrand } from "./brand-kept";
import {
  parseReview, parseRewrite, reviewTask, rewriteTask, seatWords,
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
import { MARKETING_TALK_ROUNDS } from "@payroll/contract";
import type { MarketingTalkShelf } from "@payroll/engine/marketing";
import { ArabicTalks } from "./talks";

/** A seat: who answers, on which model, and how a task reaches it.
 * `pauseMs` is the wait before a second try (a gateway may time out). */
export type MarketingSeat = { seat: string; model: string;
  ask: (task: string) => Promise<string>; pauseMs?: number };
/** Words a checker may not judge (a brand's Arabic spelling). */
const norm = (w: string) => w.replace(/[\u064B-\u0652\u0640]/gu, "");

export type MarketingApprovalDeps = {
  editor: MarketingSeat; second: MarketingSeat; writer: MarketingSeat;
  /** Rules a talk that goes up; without it the talk stays open. */
  ruler?: MarketingSeat;
  /** Where the talks are kept; without it they end with the run. */
  talks?: MarketingTalkShelf;
  runTools?: (l: readonly MarketingArabicLine[]) =>
    Promise<MarketingToolRun[]>;
  now?: () => string;
};
export type MarketingApprovalResult = {
  approved: boolean; lines: MarketingArabicLine[];
  record: MarketingArabicRecord };
type Round = MarketingArabicRecord["rounds"][number];
type Fault = ReviewAnswer["faults"][number];

export const MARKETING_ARABIC_MAX_REWRITES = MARKETING_TALK_ROUNDS;
const tag = (f: MarketingArabicFinding, ref: string): RefFinding =>
  ({ ...f, ref });

class SeatDown extends Error { round?: Round; }

/** One ask, tried twice: a seat that errors twice is down, and the
 * text is held for it (never passed for it). */
async function ask(s: MarketingSeat, task: string): Promise<string> {
  let last = "";
  for (let i = 0; i < 3; i++) {
    try {
      return await s.ask(task);
    } catch (e) {
      last = e instanceof Error ? e.message : String(e);
      await new Promise((r) => setTimeout(r, i * (s.pauseMs ?? 4000)));
    }
  }
  throw new SeatDown(`the ${s.seat} seat did not answer: ${last}`);
}

const unanswered = (a: ReviewAnswer, found: readonly RefFinding[]) =>
  found.filter((f) => !a.clears.some((c) => c.ref === f.ref)
    && !a.faults.some((x) => x.line === f.line));

async function review(role: "editor" | "second", s: MarketingSeat,
  lines: readonly MarketingArabicLine[], found: RefFinding[],
  now: () => string, earlier: readonly string[],
): Promise<MarketingArabicReview | string> {
  const task = reviewTask(role, lines, found, earlier);
  // Only a clear of a finding, with a reason, counts.
  // and a review with no words of its own is no review
  const sane = (r: ReviewAnswer | null) => r?.words ? { ...r, clears:
    r.clears.filter((c) => c.because.length >= 3
      && found.some((f) => f.ref === c.ref)) } : null;
  let read = parseReview(await ask(s, task));
  if (!sane(read)) read = parseReview(await ask(s, task));
  let a = sane(read);
  if (!a) {
    return read ? `the ${role} passed no judgement in its own words`
      : `the ${role} answered in no readable form`;
  }
  const left = unanswered(a, found);
  if (left.length > 0) {
    const again = sane(parseReview(await ask(s, `${task}\n\nYour answer `
      + `left ${left.map((f) => f.ref).join(", ")} unanswered. Answer again`
      + " in full: each finding needs a CLEAR with a reason, or a FAULT.")));
    if (again) a = { verdict: again.verdict,
      faults: [...a.faults, ...again.faults],
      clears: [...a.clears, ...again.clears], words: again.words! };
  }
  const cleared = new Set(a.clears.map((c) => c.ref));
  const open: Fault[] = found.filter((f) => !cleared.has(f.ref)
    && !a.faults.some((x) => x.line === f.line)).map((f) => ({ line: f.line,
    fault: `${f.ref} was neither cleared nor put right: ${f.message}`,
    ...(f.fix ? { fix: f.fix } : {}) }));
  const faults = [...a.faults, ...open];
  return { role, seat: s.seat, model: s.model,
    verdict: a.verdict === "pass" && faults.length === 0 ? "pass"
      : "faults", words: a.words!, faults, clears: a.clears, at: now() };
}

const hasArabic = (l: MarketingArabicLine) =>
  /[\u0621-\u064A]/u.test(l.ar);

async function evaluate(n: number, all: readonly MarketingArabicLine[],
  drift: MarketingArabicFinding[], known0: readonly string[],
  kept: MarketingKeptBrand | undefined, earlier: readonly string[],
  d: MarketingApprovalDeps,
  now: () => string): Promise<{ round: Round; faults: Fault[];
  unreadable?: string }> {
  // A line with no Arabic letter (an "@") is in the hash, not in review.
  const lines = all.filter(hasArabic);
  const known = new Set(known0.map(norm));
  const runs = (await (d.runTools ?? marketingRunDefaultTools)(lines))
    .map((r) => r.ran ? { ...r, findings: r.findings.filter((f) =>
      !known.has(norm(f.excerpt))) } : r);
  let k = 0;
  const ref = () => `F${++k}`;
  const engine = [...marketingEngineFaults(lines, kept), ...drift]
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
  if (engine.length > 0) {
    // The writer gets the checkers' findings too, so one rewrite can
    // put right what they all found.
    const all = [...engine, ...tools.flatMap((t) => t.findings)];
    return { round, faults: all.map((f) => ({
      line: f.line, fault: `"${f.excerpt}": ${f.message}`,
      ...(f.fix ? { fix: f.fix } : {}) })) };
  }
  const found = tools.flatMap((t) => t.findings);
  for (const [role, seat] of [["editor", d.editor],
    ["second", d.second]] as const) {
    const v = await review(role, seat, lines, found, now, earlier)
      .catch((e: unknown) => {
        if (e instanceof SeatDown) e.round = round;
        throw e;
      });
    if (typeof v === "string") return { round, faults: [], unreadable: v };
    round.reviews.push(v);
    if (v.verdict === "faults") return { round, faults: v.faults };
  }
  return { round, faults: [] };
}

/** What a rewritten line is compared with. A line a reader faulted
 * against its English is meant to change, and both readers read it again,
 * so the corrected line stands for itself; with no English to read
 * against, it is the reader's own correction. Any other line is held to
 * the words it came with (22 December: the editor asked for a missing
 * clause and this check refused it, twice, so the text was lost). */
function comparedWith(was: MarketingArabicLine, now: MarketingArabicLine,
  asked: readonly Fault[]): MarketingArabicLine {
  const its = asked.filter((f) => f.line === was.id);
  if (its.length === 0) return was;
  if (was.en !== undefined) return now;
  const fix = its.find((f) => f.fix)?.fix;
  return fix ? { ...was, ar: fix } : was;
}

/** Arabic that opens with a Latin name is set right to left by a mark:
 * code puts it, no round is spent on asking the writer for it. */
const led = (l: MarketingArabicLine): MarketingArabicLine =>
  (/^\s*[A-Za-z]/u.test(l.ar) && hasArabic(l)
    ? { ...l, ar: `\u200F${l.ar.trimStart()}` } : l);

/** Runs the whole gate on one text and returns the record. */
export async function marketingArabicApproved(
  input: { subject: string; lines: readonly MarketingArabicLine[];
    /** Words the checkers may not judge, such as a brand's spelling. */
    known?: readonly string[];
    /** A brand kept in Latin letters (LEDGER 4pu): no Arabic spelling. */
    keptBrand?: MarketingKeptBrand },
  d: MarketingApprovalDeps,
): Promise<MarketingApprovalResult> {
  if (d.editor.model === d.second.model) {
    throw new Error("the second reviewer must be on a different model");
  }
  const now = d.now ?? (() => new Date().toISOString());
  let lines = input.lines.map((l) => ({ ...l }));
  let drift: MarketingArabicFinding[] = [];
  let base = input.lines;
  const rounds: Round[] = [];
  const talks = new ArabicTalks(input.subject, now, d.talks);
  let held: string | undefined;
  const earlier: string[] = [];
  for (let n = 0; n <= MARKETING_ARABIC_MAX_REWRITES; n++) {
    let r;
    try {
      r = await evaluate(n, lines, drift, input.known ?? [], input.keptBrand,
        earlier, d,
        now);
    } catch (e) {
      if (!(e instanceof SeatDown)) throw e;
      held = e.message;
      if (e.round) rounds.push(e.round);
      break;
    }
    rounds.push(r.round);
    for (const v of r.round.reviews) {
      await talks.verdict(v.role, v.verdict === "pass" ? null
        : v.faults.map((f) => `[${f.line}] ${f.fault}`).join("; "),
        v.words ?? "");
    }
    if (r.unreadable) { held = r.unreadable; break; }
    if (r.faults.length === 0) break;
    if (n === MARKETING_ARABIC_MAX_REWRITES) {
      held = `${r.faults.length} fault(s) stand after ${n} rewrites`;
      break;
    }
    let reply: string;
    try {
      const task = rewriteTask(lines, r.faults);
      reply = await ask(d.writer, task);
      // no words of its own while a talk waits for them: asked again
      if (seatWords(reply) === null && await talks.held() !== null) {
        reply = await ask(d.writer, `${task}\n\nYour answer had no SAID `
          + "line. Answer again in full.");
      }
    } catch (e) {
      if (!(e instanceof SeatDown)) throw e;
      held = e.message;
      break;
    }
    const said = parseRewrite(reply, lines,
      new Set(r.faults.map((f) => f.line)));
    const next = said?.map(led);
    if (!next) { held = "the writer answered in no readable form"; break; }
    const gone = lines.filter((l, i) => hasArabic(l) && !hasArabic(next[i]!));
    if (gone.length > 0) {
      held = `the writer left no Arabic in ${gone.map((l) => l.id).join(", ")}`;
      break;
    }
    const words = seatWords(reply);
    if (words === null && await talks.held() !== null) {
      held = "the writer did not say what it changed";
      break;
    }
    if (words !== null) await talks.answer(words);
    r.round.rewrittenBy = { seat: d.writer.seat,
      model: d.writer.model };
    const asked = r.round.reviews.flatMap((v) => v.faults);
    base = base.map((l, i) => comparedWith(l, next[i]!, asked));
    drift = next.flatMap((l, i) => marketingRewriteDrift(base[i]!, l));
    earlier.push(...r.faults.map((f) => `[${f.line}] ${f.fault}`));
    lines = next;
  }
  // an open talk nobody answered goes up: no word is made for anyone
  if (held !== undefined || await talks.held() !== null) {
    await talks.finish(d);
  }
  const open = await talks.held();
  if (held === undefined && open !== null) held = open;
  const approved = held === undefined;
  const all = await talks.all();
  const record: MarketingArabicRecord = { version: 1,
    subject: input.subject, textHash: marketingArabicTextHash(lines),
    lines, ...(input.known?.length ? { known: input.known.join("|") } : {}),
    date: now(), verdict: approved ? "approved" : "held",
    ...(held ? { heldBecause: held } : {}), rounds,
    ...(all.length ? { talks: all } : {}) };
  return { approved, lines, record };
}
