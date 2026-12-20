// Revisions (LEDGER 4ez, step 12). Each piece has one minor revision.
// A full rework is allowed once per piece, for at most a quarter of
// the package's pieces (rounded down, at least one). More is a change
// order. A request is sorted by rules first; a doubtful one goes back
// to the client with the two choices, never guessed.

export type RevisionKind = "minor" | "full";

/** One revision already used, as the period counts it. */
export type RevisionUsed = { piece: string; kind: RevisionKind };

export type RevisionState = {
  /** The pieces in the period's package. */
  pieces: number;
  used: readonly RevisionUsed[];
};

/** Full reworks a package allows: a quarter, rounded down, at least 1. */
export function reworkAllowance(pieces: number): number {
  return Math.max(1, Math.floor(Math.max(0, pieces) / 4));
}

/** What is left, for the client's buttons. */
export function revisionsLeft(s: RevisionState, piece: string):
  { minor: number; full: number; fullForPeriod: number } {
  const mine = s.used.filter((u) => u.piece === piece);
  const minor = mine.some((u) => u.kind === "minor") ? 0 : 1;
  const fullUsed = s.used.filter((u) => u.kind === "full");
  const fullForPeriod = Math.max(0,
    reworkAllowance(s.pieces) - fullUsed.length);
  const full = mine.some((u) => u.kind === "full") ? 0 : fullForPeriod;
  return { minor, full, fullForPeriod };
}

export type RuleAnswer = RevisionKind | "unclear";

const FULL = [/\bnew (idea|concept|angle|script|story)\b/i,
  /\bstart (again|over)\b/i, /\bre-?shoot\b/i, /\bnew footage\b/i,
  /\bfrom scratch\b/i, /\bscrap (it|this)\b/i, /\bredo (it|everything)\b/i,
  /\bdifferent (idea|concept|video|story)\b/i,
  /فكرة جديدة|من جديد|من الصفر/];
const MINOR = [
  /\b(female|male|woman|man|different) voice\b/i,
  /\b(voice|music|song|track|colou?r|font|logo|caption|word|text)\b/i,
  /\b(cut|trim|shorten|lengthen|subtitle|louder|quieter)\b/i,
  /\b(change|replace|swap|fix|move|remove)\b.{0,40}\b(word|line|clip)\b/i,
  /صوت|موسيقى|لون|كلمة/];

/** Rules first. Both kinds named, or neither, is unclear. */
export function classifyByRules(request: string): RuleAnswer {
  const full = FULL.some((r) => r.test(request));
  const minor = MINOR.some((r) => r.test(request));
  if (full && !minor) return "full";
  if (minor && !full) return "minor";
  return "unclear";
}

/** Judges what the rules could not. Recorded in tests; live off. */
export interface Classifier {
  classify(request: string): Promise<RuleAnswer>;
}

export type Classified = { kind: RevisionKind }
  | { kind: "ask-client"; choices: [RevisionKind, RevisionKind];
    question: string };

/** Rules, then the classifier; still unclear goes back to the client. */
export async function classifyRequest(request: string,
  classifier?: Classifier): Promise<Classified> {
  let a = classifyByRules(request);
  if (a === "unclear" && classifier) a = await classifier.classify(request);
  if (a !== "unclear") return { kind: a };
  return { kind: "ask-client", choices: ["minor", "full"],
    question: "Is this a change to part of the piece (a minor "
      + "revision), or a new idea or new footage (a full rework)?" };
}

export type RevisionDecision =
  | { ok: true; kind: RevisionKind }
  | { ok: false; reason: "revision-used" | "minor-used" | "rework-used"
    | "rework-quota"; message: string; requestRouting: true;
    offer?: "new-piece" };

/** May this request be granted free, or is it a new order? */
export function decideRevision(s: RevisionState, piece: string,
  kind: RevisionKind): RevisionDecision {
  // LEDGER 4ry: one free revision per piece, of either kind; a second
  // request is declined politely and a new piece is offered
  if (s.used.some((u) => u.piece === piece)) {
    return { ok: false, reason: "revision-used", requestRouting: true,
      offer: "new-piece", message: "This piece has had its one free "
        + "revision. We would be glad to make you a new piece instead." };
  }
  const left = revisionsLeft(s, piece);
  if (kind === "minor") return left.minor > 0 ? { ok: true, kind }
    : { ok: false, reason: "minor-used", requestRouting: true,
      message: "the piece's minor revision is used; a further change "
        + "needs a new order" };
  if (s.used.some((u) => u.piece === piece && u.kind === "full")) {
    return { ok: false, reason: "rework-used", requestRouting: true,
      message: "this piece has had its full rework; a further one "
        + "needs a new order" };
  }
  return left.fullForPeriod > 0 ? { ok: true, kind }
    : { ok: false, reason: "rework-quota", requestRouting: true,
      message: `full reworks are used up for the period (${
        reworkAllowance(s.pieces)} of ${s.pieces} pieces); a further `
        + "one needs a new order" };
}
