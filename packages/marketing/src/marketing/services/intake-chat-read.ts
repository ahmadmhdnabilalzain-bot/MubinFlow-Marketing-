// The closing read before payment: each line with what it must hold, the
// client's own words whole and what was saved, judged whole or not by
// the reviewer. A line not whole opens again; a line already read whole
// is not read again until it changes.
import { createHash } from "node:crypto";
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingNamesRefusal } from "./intake-canon";
import { marketingListed } from "./intake-guards";
import { marketingIntakeLine } from "./intake-lines";
import { marketingRulingStands } from "./intake-ruled";
import { marketingProofFile, marketingProve, marketingProven,
  marketingOutruled, marketingNoPermit, marketingUnproven }
  from "./intake-prove";
import { marketingVerdictStands } from "./intake-verdict";
import { marketingSaidBare } from "./intake-words";

type State = MarketingIntakeChatState;

/** One line as the reader gets it. */
export type MarketingClosingAnswer = { field: string; whole: boolean;
  missing?: string | undefined;
  /** The answer to a line's `prove`; only yes closes it. */
  proven?: "yes" | "no" | "unclear" | undefined;
  /** The answer the reply gives in place of the saved one. */
  value?: string | undefined };
export type MarketingClosingLine = { field: string; holds: string;
  said: string[]; saved: string;
  /** What must also be answered, and the file it is answered of. */
  prove?: string; file?: { ref: string; name: string; kind: string };
  /** The file itself, where the reader's seat can look at it. */
  picture?: { bytes: Uint8Array; mediaType: string };
  /** Our question and their reply, where no plain yes followed. */
  asked?: string; reply?: string };

type Held = State["floor"][string];
/** One reading of one line as it is: a line to prove is read again where
 * it was read before it had to be. */
export const marketingReadMark = (st: State, field: string,
  at: Held = st.floor[field]!) => `${field}:${createHash("sha256")
  .update(JSON.stringify([at.value, at.said ?? "",
    ...(at.toRead ? [at.toRead.reply] : []),
    ...(marketingProve(st, field) ? [at.file ?? "", "proven"] : [])]))
  .digest("hex")}`;

/** The client's messages a line was taken from, in full. */
const words = (st: State, said: string | undefined) => (said ?? "")
  .split(",").filter(Boolean).map((n) => st.turns[Number(n)])
  .filter((t) => t?.from === "client").map((t) => t!.text);

/** Our "is this your logo?", where this line holds that very file. */
const askedLogo = (st: State, field: string) => field === "logoFiles"
  && st.floor[field]?.file !== undefined
  && st.floor[field].file === st.askedLogo?.ref ? st.askedLogo : undefined;

const readBoth = (st: State, field: string) => askedLogo(st, field)
  ? " Whole only if their reply says that this very file is their logo."
  : " Say which stands, the saved answer or what they said after, in "
    + "`value`; not whole where you cannot tell.";

/** A held line the reader did not find whole. An answer that had passed
 * stays; other held words are dropped, and where the line opens with
 * nothing new to ask, our team holds it. Says what the seat is to do. */
function undecided(st: State, next: State, field: string): string {
  const at = st.floor[field]!;
  const { question, reply, kept } = at.toRead!;
  if (kept) {
    return `; ask one question naming both "${at.value}" and what they `
      + `said since, "${reply}"`;
  }
  delete next.floor[field];
  const logo = askedLogo(st, field);
  if (logo && !logo.again) {
    next.askedLogo = { ref: logo.ref, turn: st.turns.length, again: true };
    return "; ask once more, in other words, whether that file is their "
      + "logo";
  }
  const q = marketingIntakeLine(st.service, field)!;
  if (!logo
    && !marketingListed(q, marketingSaidBare(at.value), at.value)) return "";
  const was = next.musts?.[field];
  if (!was || was.closed) {
    next.musts = { ...next.musts, [field]: { words: reply, question,
      said: at.said ?? "",
      ...(was ? { opening: (was.opening ?? 0) + 1 } : {}) } };
  }
  return "; tell the client, once, that we look at it with them";
}

/** A line nothing but a verdict over all may keep: a needed licence, the
 * logo file, a consent, and any line with a must. */
const legal = (st: State, field: string) =>
  marketingProve(st, field) !== undefined
  || st.musts?.[field] !== undefined
  || marketingIntakeLine(st.service, field)?.answer === "consent";

/** The lines still to be read: in hand and changed since a whole one; a
 * legal line again whenever anything it rests on changed. */
export function marketingReadLines(st: State): MarketingClosingLine[] {
  const fresh = !marketingVerdictStands(st);
  const whole = new Set(st.review?.whole ?? []);
  return Object.entries(st.floor).flatMap(([field, at]) => {
    const q = marketingIntakeLine(st.service, field);
    if (!q) return [];
    // our team's ruling on another line is not the reader's to take back
    const done = legal(st, field) ? !fresh && !at.toRead
      : whole.has(marketingReadMark(st, field))
        || marketingRulingStands(st, field) && !at.toRead;
    if (done) return [];
    const names = q.oneOf?.join(", ") ?? (q.ruled
      ? marketingNamesRefusal(field, "?") : undefined);
    const prove = marketingProve(st, field);
    const file = marketingProofFile(st, field);
    return [{ field, ...(prove ? { prove, ...(file ? { file } : {}) } : {}),
      holds: `${q.what} In hand: ${q.inHand}${
      names ? `. Only: ${names}` : ""}${at.toRead ? readBoth(st, field) : ""}`,
      said: words(st, at.said), saved: at.value,
      ...(at.toRead ? { asked: at.toRead.question,
        reply: at.toRead.reply } : {}) }];
  });
}

/** An unclear permit: noted the first time, so it is asked again; still
 * unclear on a later answer, it is our team's and holds nothing (4gk). */
function marketingPermitUnclear(st: State, proven: string | undefined):
  State["permitUnclear"] {
  if (proven !== "unclear") return undefined;
  const said = st.floor["permits"]!.said ?? "";
  const was = st.permitUnclear;
  return was && (was.team || was.said !== said)
    ? { said: was.said, team: true } : { said };
}

/** The reader's answers laid on the record. Every line sent wants an
 * answer, and a line that is not whole says what it lacks. */
export function marketingReadApply(st: State,
  answers: readonly MarketingClosingAnswer[] = []):
  { error: string }
  | { state: State; short: string[]; whole: string[] } {
  const sent = marketingReadLines(st);
  const by = new Map(answers.map((a) => [a.field, a]));
  let unclear = st.permitUnclear;
  // a list's line is whole only with one of its names
  for (const l of sent) {
    const a = by.get(l.field);
    const q = marketingIntakeLine(st.service, l.field)!;
    const final = a?.value?.trim() || l.saved;
    const why = a?.whole
      ? marketingListed(q, marketingSaidBare(final), final) : undefined;
    if (why) by.set(l.field, { field: l.field, whole: false, missing: why });
    // a line to prove closes on a yes to that, and on nothing else
    // a permit closes on has it or has none: none is a true answer
    // (4gk); still unclear once asked again, it is our team's
    if (l.field === "permits" && a) {
      unclear = marketingPermitUnclear(st, a.proven);
    }
    const closes = a?.proven === "yes" || l.field === "permits"
      && (a?.proven === "no" || unclear?.team === true);
    if (a && closes && unclear?.team) {
      by.set(l.field, { field: l.field, whole: true, proven: a.proven });
    }
    if (l.prove && a && !closes) {
      by.set(l.field, { ...a, whole: false,
        missing: a.missing?.trim() || "their own word that they have it" });
    }
  }
  const bad = sent.filter((l) => {
    const a = by.get(l.field);
    return !a || (!a.whole && !a.missing?.trim());
  }).map((l) => l.field);
  if (bad.length > 0) {
    return { error: "the closing read did not answer every line: "
      + bad.join(", ") };
  }
  const floor = { ...st.floor };
  const whole = Object.keys(st.floor).map((f) => marketingReadMark(st, f))
    .filter((m) => st.review?.whole?.includes(m));
  const short: string[] = [];
  const { permitUnclear: _u, ...had } = st;
  let next: State = { ...had, floor,
    ...(unclear ? { permitUnclear: unclear } : {}) };
  for (const l of sent) {
    const a = by.get(l.field)!;
    if (a.whole) {
      const { toRead, ...was } = floor[l.field]!;
      // decided: the question and reply have served
      if (toRead) floor[l.field] = a.value?.trim()
        && a.value.trim().length <= 600
        ? { ...was, value: a.value.trim() } : was;
      whole.push(marketingReadMark(st, l.field, floor[l.field]!));
      // only here is a must closed
      next = marketingProven(next, l.field);
      if (l.field === "permits" && a.proven === "no") {
        next = marketingNoPermit(next);
        floor[l.field] = next.floor[l.field]!;
        whole[whole.length - 1] = marketingReadMark(st, l.field,
          floor[l.field]!);
      }
      continue;
    }
    // the licence goes to our team; the logo is asked for, as ever
    const must = l.prove && l.field !== "permits";
    if (must) {
      next = marketingUnproven(next, l.field, l.asked
        ?? String(marketingIntakeLine(st.service, l.field)!.what));
      if (l.field === "licence") delete next.floor[l.field];
    }
    if (!must) next = marketingOutruled(next, l.field);
    short.push(`${l.field}: missing ${a.missing!.trim()} (you had saved: ${
      l.saved})${st.floor[l.field]!.toRead
      ? undecided(st, next, l.field) : ""}`);
    if (!st.floor[l.field]!.toRead) delete floor[l.field];
  }
  return { state: next, short, whole };
}
