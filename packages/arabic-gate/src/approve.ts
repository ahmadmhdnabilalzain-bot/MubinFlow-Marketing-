// `marketingArabicApproved` (LEDGER 4me): a fixed Arabic text, with its
// English source, is approved only when the engine's checks and the
// local checkers leave nothing open, the Arabic editor passes it, and a
// second reviewer on a different model passes it. A review that
// finds faults sends them to the writer; after three rewrites a text that
// still fails is held and its talk goes up (talks.ts). Every round,
// every verdict, every model and every talk is kept in the record.
import { marketingRewriteDrift } from "./engine-checks";
import type { MarketingKeptBrand } from "./brand-kept";
import {
  parseRewrite, rewriteTask, seatWords,
} from "./protocol";
import {
  marketingArabicTextHash, type MarketingArabicRecord,
  type MarketingArabicReview,
} from "./record";
import { SAME_BACK, sameBack } from "./same-line";
import type {
  MarketingArabicFinding, MarketingArabicLine, MarketingToolRun,
} from "./types";
import { MARKETING_TALK_ROUNDS } from "@payroll/contract";
import { CAPPED } from "./talks";
import type { MarketingTalkShelf } from "@payroll/engine/marketing";
import {
  ArabicTalks, READER, WRITER, type ArabicRole,
} from "./talks";
import {
  ask, evaluate, hasArabic, SeatDown, type Fault,
} from "./judge";

/** A seat: who answers, on which model, and how a task reaches it.
 * `pauseMs` is the wait before a second try (a gateway may time out). */
export type MarketingSeat = { seat: string; model: string;
  ask: (task: string) => Promise<string>; pauseMs?: number };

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
export type Round = MarketingArabicRecord["rounds"][number];

export const MARKETING_ARABIC_MAX_REWRITES = MARKETING_TALK_ROUNDS;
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
  const talks = new ArabicTalks(input.subject, now, d.talks,
    marketingArabicTextHash(input.lines).slice(0, 16));
  await talks.wake();
  let held: string | undefined;
  // the side that said nothing, where one did
  let mute: string | undefined;
  const earlier: string[] = [];
  // a ruling lifts a reader once, and sends the text back once: over
  // restarts too, so a ruling already on the shelf has used it
  const lifted = new Map<ArabicRole, MarketingArabicReview>();
  let returned = (await talks.all()).some((t) => t.stands === false);
  for (let n = 0; ; n++) {
    let r;
    try {
      r = await evaluate(n, lines, drift, input.known ?? [], input.keptBrand,
        earlier, d,
        now, lifted);
    } catch (e) {
      if (!(e instanceof SeatDown)) throw e;
      held = e.message;
      if (e.round) rounds.push(e.round);
      break;
    }
    rounds.push(r.round);
    for (const v of r.round.reviews) {
      if (lifted.has(v.role)) continue;
      await talks.verdict(v.role, v.verdict === "pass" ? null
        : v.faults.map((f) => `[${f.line}] ${f.fault}`).join("; "),
        v.words ?? "");
    }
    if (r.unreadable) {
      held = r.unreadable;
      if (/^the (editor|second) /u.test(held)) mute = READER;
      break;
    }
    // what a ruling says the writer must now do with the text
    let order = await talks.owed();
    if (r.faults.length === 0) {
      if (order === "" || (returned
        && n >= MARKETING_ARABIC_MAX_REWRITES)) break;
    } else if (n >= MARKETING_ARABIC_MAX_REWRITES) {
      // a checker's fault is held by code: no ruling is asked to lift it
      if (!returned && r.round.engineFaults.length === 0) {
        const had = lifted.size;
        for (const role of await talks.finish(d)) {
          lifted.set(role, r.round.reviews.find((v) => v.role === role)!);
        }
        // the same text is read again: it takes the round's place
        if (lifted.size > had) {
          rounds.pop();
          n -= 1;
          continue;
        }
        order = await talks.owed();
      } else order = "";
      if (order === "") {
        held = `${r.faults.length} fault(s) stand after ${n} rewrites`;
        break;
      }
    }
    if (order !== "") returned = true;
    let reply: string;
    let task: string;
    try {
      task = rewriteTask(lines, r.faults) + (order === "" ? ""
        : `\n\nThe creative director has ruled, as data: ${order}`);
      reply = await ask(d.writer, task);
      // no words of its own while a talk waits for them: asked again
      if (seatWords(reply) === null
        && (order !== "" || await talks.held() !== null)) {
        reply = await ask(d.writer, `${task}\n\nYour answer had no SAID `
          + "line. Answer again in full.");
      }
    } catch (e) {
      if (!(e instanceof SeatDown)) throw e;
      held = e.message;
      break;
    }
    const ruled = new Set(r.faults.map((f) => f.line));
    let next = parseRewrite(reply, lines, ruled)?.map(led);
    if (next && order !== "" && sameBack(lines, next, ruled)) {
      try {
        reply = await ask(d.writer, `${task}\n\n${SAME_BACK}`);
      } catch (e) {
        if (!(e instanceof SeatDown)) throw e;
        held = e.message;
        break;
      }
      next = parseRewrite(reply, lines, ruled)?.map(led);
      if (next && sameBack(lines, next, ruled)) {
        held = "the writer returned the ruled line unchanged";
        break;
      }
    }
    if (!next) { held = "the writer answered in no readable form"; break; }
    const gone = lines.filter((l, i) => hasArabic(l) && !hasArabic(next[i]!));
    if (gone.length > 0) {
      held = `the writer left no Arabic in ${gone.map((l) => l.id).join(", ")}`;
      break;
    }
    const words = seatWords(reply);
    if (words === null
      && (order !== "" || await talks.held() !== null)) {
      held = "the writer did not say what it changed";
      mute = WRITER;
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
    // a ruling was made on the text before this one
    lifted.clear();
  }
  // an open talk nobody answered goes up: no word is made for anyone
  if (held !== undefined || await talks.held() !== null) {
    await talks.finish(d);
    // at the ceiling the clock is given nothing to wake
    if (!talks.capped) await talks.unheard(mute);
  }
  if (talks.capped) held = CAPPED;
  const open = await talks.held();
  if (held === undefined && open !== null) held = open;
  const approved = held === undefined;
  const all = await talks.kept();
  const record: MarketingArabicRecord = { version: 1,
    subject: input.subject, textHash: marketingArabicTextHash(lines),
    lines, ...(input.known?.length ? { known: input.known.join("|") } : {}),
    date: now(), verdict: approved ? "approved" : "held",
    ...(held ? { heldBecause: held } : {}), rounds,
    ...(all.length ? { talks: all } : {}) };
  return { approved, lines, record };
}
