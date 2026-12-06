import { z } from "zod";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why an Arabic comparison or readiness answer was refused. */
export const MARKETING_ARABIC_CODES = [
  "invalid-input", "empty-script", "empty-transcript", "bad-thresholds",
  "bad-protected-term", "too-long",
] as const;
export type MarketingArabicCode = (typeof MARKETING_ARABIC_CODES)[number];
type Refused = MarketingRefusal<MarketingArabicCode>;

const ARABIC_LETTER = /(?=\p{Script=Arabic})\p{L}/u;
const MAX_TEXT = 200_000;
const MAX_WORDS = 2000;

/** True when the text holds an Arabic letter in any Arabic block,
 * presentation forms included. Digits, punctuation, marks and spaces
 * alone do not count; anything that is not text is false. */
export function marketingCarriesArabic(text: unknown): boolean {
  return typeof text === "string" && ARABIC_LETTER.test(text);
}

const re = (source: string, flags = "g") => new RegExp(source, flags);
const INVISIBLE = re("[\\u00AD\\u061C\\u200B-\\u200F\\u202A-\\u202E" +
  "\\u2060-\\u2069\\uFEFF]");
const MARKS = re("[\\u0610-\\u061A\\u064B-\\u065F\\u0670" +
  "\\u06D6-\\u06DC\\u06DF-\\u06E4\\u06E7\\u06E8\\u06EA-\\u06ED" +
  "\\u08D3-\\u08E1\\u08E3-\\u08FF\\u0640]");
const INDIC_DIGITS = re("[\\u0660-\\u0669\\u06F0-\\u06F9]");
const ALIFS = re("[\\u0622\\u0623\\u0625\\u0671-\\u0673\\u0675]");
const YAS = re("[\\u0649\\u06CC]");
const HAS = re("[\\u0629\\u06C1\\u06BE]");
const APOSTROPHES = re("['\\u2018\\u2019\\u02BC`]");
const THOUSANDS = re("(?<=\\d)[,\\u066C\\u060C](?=\\d)");
const DIGIT = (c: string) => String.fromCharCode(
  c.charCodeAt(0) - (c < "۰" ? 0x660 : 0x6F0) + 48);
const ALIF = "ا"; // bare alif
const YA = "ي"; // ya
const HA = "ه"; // ha
const KAF = "ك"; // Arabic kaf

function oneRound(input: string): string {
  return input.normalize("NFKC").replace(INVISIBLE, "").replace(MARKS, "")
    .replace(INDIC_DIGITS, DIGIT).replace(ALIFS, ALIF).replace(YAS, YA)
    .replace(HAS, HA).replace(re("\\u06A9"), KAF)
    .replace(APOSTROPHES, "").replace(THOUSANDS, "")
    .replace(/\p{P}/gu, (m, i: number, s: string) =>
      (m === "." || m === "٫") && /\d/.test(s[i - 1] ?? "")
        && /\d/.test(s[i + 1] ?? "") ? "." : " ")
    .replace(/\p{Cc}/gu, " ").toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Text made comparable, for COMPARISON only, never for display. Steps,
 * repeated until nothing changes: (1) Unicode compatibility form, which
 * turns presentation forms and full-width letters into base letters;
 * (2) remove directional marks, zero-width characters and soft hyphens;
 * (3) remove diacritics, Quranic marks and the tatweel; (4) Arabic-Indic
 * and Persian digits to Western; (5) alif with hamza or madda, alif wasla
 * to bare alif; (6) alif maqsura and Persian ya to ya; (7) ta marbuta
 * and the Persian ha forms to ha; (8) Persian kaf to kaf; (9) remove
 * apostrophes; (10) remove thousands separators between digits and keep
 * a decimal point between digits; (11) every other punctuation mark of
 * either script, and control characters, to a space; (12) Latin letters
 * to lower case; (13) collapse spaces and trim. Anything that is not
 * text becomes the empty string.
 */
export function marketingArabicNormalise(text: unknown): string {
  if (typeof text !== "string") return "";
  let out = text;
  for (let i = 0; i < 4; i++) {
    const next = oneRound(out);
    if (next === out) break;
    out = next;
  }
  return out;
}

const Thresholds = z.object({ passAt: z.number().min(0).max(1),
  failAt: z.number().min(0).max(1) });
const CompareInput = z.object({
  script: z.string().max(MAX_TEXT), transcript: z.string().max(MAX_TEXT),
  protectedTerms: z.array(z.string().max(300)).max(500),
  passAt: z.unknown(), failAt: z.unknown() });

type Op = { t: "match" | "sub" | "del" | "ins"; si: number; ti: number };

function align(a: string[], b: string[]): Op[] {
  const d = Array.from({ length: a.length + 1 }, () =>
    new Uint16Array(b.length + 1));
  for (let i = 0; i <= a.length; i++) d[i]![0] = i;
  for (let j = 0; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i]![j] = Math.min(d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
        d[i - 1]![j]! + 1, d[i]![j - 1]! + 1);
    }
  }
  const ops: Op[] = [];
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    const same = i > 0 && j > 0 && a[i - 1] === b[j - 1];
    if (i > 0 && j > 0 && d[i]![j] === d[i - 1]![j - 1]! + (same ? 0 : 1)) {
      ops.push({ t: same ? "match" : "sub", si: i - 1, ti: j - 1 });
      i--; j--;
    } else if (i > 0 && d[i]![j] === d[i - 1]![j]! + 1) {
      ops.push({ t: "del", si: i - 1, ti: j });
      i--;
    } else {
      ops.push({ t: "ins", si: i, ti: j - 1 });
      j--;
    }
  }
  return ops.reverse();
}

const spans = (words: string[], term: string[]): number[] => {
  const out: number[] = [];
  for (let i = 0; i + term.length <= words.length; i++) {
    if (term.every((w, k) => words[i + k] === w)) out.push(i);
  }
  return out;
};

type Side = "script" | "transcript";

/** Whether an op breaks the term at words [at, at + len) of one side:
 * it changes a word of the term, or adds a word between its words. */
function disturbs(o: Op, side: Side, at: number, len: number): boolean {
  const pos = side === "script" ? o.si : o.ti;
  const adds = side === "script" ? "ins" : "del";
  if (o.t === adds) return pos > at && pos < at + len;
  return o.t !== "match" && pos >= at && pos < at + len;
}

/** The protected terms whose words are not matched one for one. */
function termDifferences(a: string[], b: string[], ops: Op[],
  terms: string[][]) {
  const found: { term: string; side: Side; index: number }[] = [];
  for (const term of terms) {
    for (const [side, words] of [["script", a], ["transcript", b]] as const) {
      for (const at of spans(words, term)) {
        if (ops.some((o) => disturbs(o, side, at, term.length))) {
          found.push({ term: term.join(" "), side, index: at });
        }
      }
    }
  }
  return found;
}

function regions(a: string[], b: string[], ops: Op[]) {
  const out: { script: string[]; transcript: string[] }[] = [];
  let open = false;
  for (const o of ops) {
    if (o.t === "match") { open = false; continue; }
    if (!open) out.push({ script: [], transcript: [] });
    open = true;
    const r = out[out.length - 1]!;
    if (o.t !== "ins") r.script.push(a[o.si]!);
    if (o.t !== "del") r.transcript.push(b[o.ti]!);
  }
  return out;
}

function numbers(a: string[], b: string[], ops: Op[]) {
  let differs = false;
  let form = false;
  for (const r of regions(a, b, ops)) {
    const s = r.script.some((w) => /\d/.test(w));
    const t = r.transcript.some((w) => /\d/.test(w));
    if (s && t) differs = true;
    else if (s || t) {
      if ((s ? r.transcript : r.script).length === 0) differs = true;
      else form = true;
    }
  }
  return { differs, form };
}

type Compared = { ok: true; result: "passed" | "failed" | "unsure";
  share: number; reasons: string[]; evidence: {
    scriptWords: number; transcriptWords: number;
    missing: { index: number; word: string }[];
    added: { index: number; word: string }[];
    substituted: { index: number; script: string; transcript: string;
      transcriptIndex: number }[];
    protectedTerms: ReturnType<typeof termDifferences> } };

function decide(share: number, t: z.infer<typeof Thresholds>,
  flags: { terms: number; differs: boolean; form: boolean }) {
  const reasons: string[] = [];
  if (flags.terms > 0) reasons.push("A protected term differs.");
  if (flags.differs) reasons.push("A number differs or is missing.");
  if (reasons.length > 0) return { result: "failed" as const, reasons };
  if (share >= t.failAt) {
    return { result: "failed" as const,
      reasons: ["Too many words differ."] };
  }
  if (flags.form) {
    return { result: "unsure" as const, reasons: [
      "A number is in digits on one side and in words on the other."] };
  }
  if (share <= t.passAt) return { result: "passed" as const, reasons };
  return { result: "unsure" as const,
    reasons: ["The words that differ are between the two thresholds."] };
}

/**
 * Compares a script with a transcript made by a recogniser that was not
 * given the script, on normalised words (word edit distance). The share
 * is the words that differ over the longer of the two. A protected term
 * that is not matched one for one, on either side, or a number that
 * differs in digits, fails. A number in digits on one side and words on
 * the other is unsure. Otherwise the share at or below `passAt` passes,
 * at or above `failAt` fails, between is unsure. Thresholds come from
 * the operator's settings and must satisfy 0 <= passAt < failAt <= 1.
 */
export function marketingCompareTranscript(input: unknown):
  Compared | Refused {
  try {
    return compare(input);
  } catch {
    return marketingRefuse("invalid-input", "The input could not be read.");
  }
}

function compare(input: unknown): Compared | Refused {
  const p = CompareInput.safeParse(input);
  if (!p.success) {
    return marketingRefuse("invalid-input", "The input is not valid.");
  }
  const th = Thresholds.safeParse(p.data);
  if (!th.success || th.data.passAt >= th.data.failAt) {
    return marketingRefuse("bad-thresholds",
      "passAt must be below failAt, both from 0 to 1.");
  }
  const split = (s: string) => marketingArabicNormalise(s)
    .split(" ").filter((w) => w !== "");
  const [a, b] = [split(p.data.script), split(p.data.transcript)];
  if (a.length === 0) {
    return marketingRefuse("empty-script", "The script has no words.");
  }
  if (b.length === 0) {
    return marketingRefuse("empty-transcript", "The transcript has no words.");
  }
  if (a.length > MAX_WORDS || b.length > MAX_WORDS) {
    return marketingRefuse("too-long", "The text is too long to compare.");
  }
  const terms = p.data.protectedTerms.map(split);
  if (terms.some((t) => t.length === 0)) {
    return marketingRefuse("bad-protected-term",
      "A protected term has no words once normalised.");
  }
  return summarise(a, b, terms, th.data);
}

function summarise(a: string[], b: string[], terms: string[][],
  th: z.infer<typeof Thresholds>): Compared {
  const ops = align(a, b);
  const diff = ops.filter((o) => o.t !== "match").length;
  const share = diff / Math.max(a.length, b.length);
  const protectedTerms = termDifferences(a, b, ops, terms);
  const n = numbers(a, b, ops);
  const { result, reasons } = decide(share, th,
    { terms: protectedTerms.length, ...n });
  const pick = (t: Op["t"]) => ops.filter((o) => o.t === t);
  return { ok: true, result, share, reasons, evidence: {
    scriptWords: a.length, transcriptWords: b.length,
    missing: pick("del").map((o) => ({ index: o.si, word: a[o.si]! })),
    added: pick("ins").map((o) => ({ index: o.ti, word: b[o.ti]! })),
    substituted: pick("sub").map((o) => ({ index: o.si, script: a[o.si]!,
      transcript: b[o.ti]!, transcriptIndex: o.ti })),
    protectedTerms } };
}

const Verdict = z.enum(["passed", "failed", "unsure"]);
const Who = ["arabic-editor", "maker", "client", "operator"] as const;
const Review = z.discriminatedUnion("present", [
  z.strictObject({ present: z.literal(false) }),
  z.strictObject({ present: z.literal(true), by: z.string().min(1).max(80),
    verdict: Verdict })]);
const Viewer = z.discriminatedUnion("present", [
  z.strictObject({ present: z.literal(false) }),
  z.strictObject({ present: z.literal(true),
    result: z.enum(["answered", "not-applicable"]),
    confidence: z.number().min(0).max(1), problemFound: z.boolean() })]);
const Speech = z.strictObject({
  comparison: z.enum(["passed", "failed", "unsure", "missing"]),
  viewerMinConfidence: z.number().min(0).max(1), viewer: Viewer });
const ReadyInput = z.union([
  z.strictObject({ carriesArabic: z.literal(false) }),
  z.strictObject({ carriesArabic: z.literal(true),
    brandSheetConfirmed: z.boolean(), author: z.string().min(1).max(80),
    review: Review, speech: Speech.nullable(),
    onScreen: z.strictObject({ setByRenderer: z.boolean(),
      confirmedOnFrames: z.boolean() }).nullable(),
    arabicCheck: z.boolean(), clientHasLooked: z.boolean() })]);
type Ready = Extract<z.infer<typeof ReadyInput>, { carriesArabic: true }>;

/** One thing missing or failed, and who must act. */
export type MarketingArabicProblem = {
  what: string; who: (typeof Who)[number]; message: string };
type Add = (what: string, who: MarketingArabicProblem["who"], m: string)
  => void;

function checkWords(i: Ready, add: Add) {
  if (!i.brandSheetConfirmed) {
    add("brand-sheet-unconfirmed", "client",
      "The client has not confirmed the Arabic brand sheet.");
  }
  const r = i.review;
  if (!r.present) {
    add("review-missing", "arabic-editor",
      "The Arabic editor has not reviewed.");
  } else if (r.by === i.author) {
    add("review-by-author", "arabic-editor",
      "The words were reviewed by their own author.");
  } else if (r.verdict === "unsure") {
    add("review-unsure", "client", "The Arabic editor is unsure of the words.");
  } else if (r.verdict === "failed") {
    add("review-failed", "maker", "The Arabic editor found faults.");
  }
}

function checkSpeech(s: NonNullable<Ready["speech"]>, add: Add) {
  const c = s.comparison;
  if (c === "missing") {
    add("transcript-missing", "operator", "No transcript comparison exists.");
  } else if (c === "unsure") {
    add("transcript-unsure", "client", "The transcript comparison is unsure.");
  } else if (c === "failed") {
    add("transcript-failed", "maker",
      "The transcript differs from the script.");
  }
  const v = s.viewer;
  if (!v.present) {
    add("viewer-missing", "operator", "The viewer has not listened.");
  } else if (v.result === "not-applicable") {
    add("viewer-not-answered", "operator",
      "The viewer did not answer on the speech.");
  } else {
    if (v.confidence < s.viewerMinConfidence) {
      add("viewer-unsure", "client", "The viewer is not sure enough.");
    }
    if (v.problemFound) {
      add("viewer-found-problem", "maker", "The viewer found a problem.");
    }
  }
}

function checkScreen(o: NonNullable<Ready["onScreen"]>, add: Add) {
  if (!o.setByRenderer) {
    add("lettering-drawn-by-model", "maker",
      "Arabic lettering must be set by the renderer, not drawn by a model.");
  }
  if (!o.confirmedOnFrames) {
    add("lettering-unconfirmed", "client",
      "No person has confirmed the lettering on the rendered frames.");
  }
}

/**
 * Whether a piece that carries Arabic may go forward to release. Every
 * check must have passed: the brand sheet confirmed; the Arabic editor's
 * review present, by someone other than the author, and passed; for
 * Arabic speech, the transcript comparison passed and the viewer answered
 * with enough confidence and no problem; for Arabic on screen, lettering
 * set by the renderer and confirmed by a person on the frames; and, when
 * the client's `arabicCheck` is on, the client has looked. Anything
 * unsure, failed or missing is not ready. The answer lists every problem
 * with who must act. A piece with no Arabic is ready, and says so.
 */
export function marketingArabicReady(input: unknown):
  | { ok: true; ready: true; carriesArabic: boolean; says: string }
  | { ok: true; ready: false; problems: MarketingArabicProblem[] }
  | Refused {
  const p = ReadyInput.safeParse(input);
  if (!p.success) {
    return marketingRefuse("invalid-input",
      "The input is not valid, or contradicts itself.");
  }
  if (!p.data.carriesArabic) {
    return { ok: true, ready: true, carriesArabic: false,
      says: "The piece carries no Arabic, so this rule does not hold it." };
  }
  const i = p.data;
  const problems: MarketingArabicProblem[] = [];
  const add: Add = (what, who, message) =>
    problems.push({ what, who, message });
  checkWords(i, add);
  if (i.speech) checkSpeech(i.speech, add);
  if (i.onScreen) checkScreen(i.onScreen, add);
  if (i.arabicCheck && !i.clientHasLooked) {
    add("client-has-not-looked", "client",
      "The client has not looked at the Arabic piece.");
  }
  return problems.length === 0
    ? { ok: true, ready: true, carriesArabic: true,
      says: "Every Arabic check has passed." }
    : { ok: true, ready: false, problems };
}
