// One round of the gate: the checkers, then the editor and the second
// reader, each asked of its own seat.
import { marketingEngineFaults } from "./engine-checks";
import type { MarketingKeptBrand } from "./brand-kept";
import {
  parseReview, reviewTask, type RefFinding, type ReviewAnswer,
} from "./protocol";
import {
  marketingArabicTextHash, MARKETING_ARABIC_REQUIRED_TOOLS,
  type MarketingArabicReview,
} from "./record";
import { marketingRunDefaultTools } from "./tools";
import type { MarketingArabicFinding, MarketingArabicLine } from "./types";
import type {
  MarketingApprovalDeps, MarketingSeat, Round,
} from "./approve";
import type { ArabicRole } from "./talks";

/** Words a checker may not judge (a brand's Arabic spelling). */
const norm = (w: string) => w.replace(/[\u064B-\u0652\u0640]/gu, "");
export type Fault = ReviewAnswer["faults"][number];

const tag = (f: MarketingArabicFinding, ref: string): RefFinding =>
  ({ ...f, ref });

export class SeatDown extends Error { round?: Round; }

/** One ask, tried twice: a seat that errors twice is down, and the
 * text is held for it (never passed for it). */
export async function ask(s: MarketingSeat, task: string): Promise<string> {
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

export const hasArabic = (l: MarketingArabicLine) =>
  /[\u0621-\u064A]/u.test(l.ar);

export async function evaluate(n: number, all: readonly MarketingArabicLine[],
  drift: MarketingArabicFinding[], known0: readonly string[],
  kept: MarketingKeptBrand | undefined, earlier: readonly string[],
  d: MarketingApprovalDeps, now: () => string,
  /** Readers whose refusal a ruling lifted: their reading is kept, not
   * asked again, and stops nothing unless it leaves a checker's finding
   * uncleared. */
  lifted: ReadonlyMap<ArabicRole, MarketingArabicReview> = new Map()):
  Promise<{ round: Round;
  faults: Fault[]; unreadable?: string }> {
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
    const v = lifted.get(role) ?? await review(role, seat, lines, found,
      now, earlier)
      .catch((e: unknown) => {
        if (e instanceof SeatDown) e.round = round;
        throw e;
      });
    if (typeof v === "string") return { round, faults: [], unreadable: v };
    round.reviews.push(v);
    const cleared = new Set(v.clears.map((c) => c.ref));
    if (v.verdict === "faults" && !(lifted.has(role)
      && found.every((f) => cleared.has(f.ref)))) {
      return { round, faults: v.faults };
    }
  }
  return { round, faults: [] };
}

