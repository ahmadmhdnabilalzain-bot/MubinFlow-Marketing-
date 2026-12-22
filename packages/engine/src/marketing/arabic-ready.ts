import {
  MARKETING_ARABIC_REVIEWERS,
  MarketingAgentId,
  MarketingHash,
  Timestamp,
  MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import { z } from "zod";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingCompareTranscript } from "./arabic-compare";
import type { MarketingArabicDifference } from "./arabic-compare";
import {
  marketingCarriesArabic,
  marketingNameKey,
} from "./arabic-normalise";

/** Why a readiness answer was refused. */
export const MARKETING_ARABIC_READY_CODES = ["invalid-input"] as const;
export type MarketingArabicReadyCode =
  (typeof MARKETING_ARABIC_READY_CODES)[number];
type Refused = MarketingRefusal<MarketingArabicReadyCode>;

const Who = ["arabic-editor", "gulf-reader", "maker", "client",
  "operator"] as const;
// bound: guard: one text checked in memory
const Text = z.string().max(200_000);
const unit = z.number().min(0).max(1);
/** The fields of the contract's MarketingArabicReview the gate reads;
 * the ids are checked against the contract's agent ids below, after
 * normalising, so that two spellings of one id are one person. */
const Review = z.looseObject({
  // bound: id: each entry is a name
  author: z.string().max(80), reviewer: z.string().max(MARKETING_RUNAWAY_ITEMS),
  verdict: z.enum(["passed", "failed", "unsure"]),
  findings: z.array(z.string()).max(MARKETING_RUNAWAY_ITEMS),
  textsVersion: z.number().int().min(1).optional() });
/** The viewer's answer on the speech, as the contract's report gives it. */
const Viewer = z.discriminatedUnion("result", [
  z.looseObject({ question: z.literal("names-and-prices-said"),
    result: z.literal("answered"), problemFound: z.boolean(),
    confidence: unit }),
  z.looseObject({ question: z.literal("names-and-prices-said"),
    result: z.literal("not-applicable") }),
  z.looseObject({ question: z.literal("names-and-prices-said"),
    result: z.literal("not-answered") })]);
const Compare = z.strictObject({
  transcriptThresholds: z.strictObject({ fail: z.number() }),
  // bound: guard: compared word by word
  protectedTerms: z.array(z.string().max(300)).min(1).max(500),
  // bound: guard: compared word by word
  neverDiffer: z.array(z.string().max(100)).max(2000).optional() });
const Speech = z.strictObject({
  transcript: Text.optional(), compare: Compare,
  minViewerConfidence: unit, viewer: Viewer.optional(),
  fileHash: MarketingHash,
  clientConfirmed: z.strictObject({ fileHash: MarketingHash,
    at: Timestamp }).optional() });
const ReadyInput = z.strictObject({
  carriesArabic: z.boolean().optional(),
  texts: z.strictObject({ caption: Text.optional(),
    speechScript: Text.optional(),
    onScreen: z.array(Text).max(MARKETING_RUNAWAY_ITEMS).optional() }),
  brandSheetConfirmed: z.boolean().optional(),
  textsVersion: z.number().int().min(1).optional(),
  review: Review.optional(),
  speech: Speech.optional(),
  lettering: z.strictObject({ setByRenderer: z.boolean(),
    confirmedOnFrames: z.boolean() }).optional(),
  arabicCheck: z.boolean().optional(), clientHasLooked: z.boolean().optional(),
});
type Input = z.infer<typeof ReadyInput>;

/** One thing missing or failed, and who must act. */
export type MarketingArabicProblem = {
  what: string; who: (typeof Who)[number]; message: string;
  differences?: MarketingArabicDifference[] };
type Add = (what: string, who: MarketingArabicProblem["who"], m: string,
  differences?: MarketingArabicDifference[]) => void;

/** An agent id as the contract gives it, after trim, Unicode
 * compatibility form, lower case and removal of Arabic marks. */
function agentKey(name: string | undefined): string | null {
  const p = MarketingAgentId.safeParse(marketingNameKey(name));
  return p.success ? p.data : null;
}

function checkWords(i: Input, add: Add): boolean {
  if (!i.brandSheetConfirmed) {
    add("brand-sheet-unconfirmed", "client",
      "The client has not confirmed the Arabic brand sheet.");
  }
  const r = i.review;
  if (i.textsVersion === undefined) {
    add("texts-version-missing", "operator",
      "The version of the piece's texts is not given.");
  }
  if (!r) {
    add("review-missing", "arabic-editor",
      "The Arabic editor has not reviewed.");
    return true;
  }
  const [author, reviewer] = [agentKey(r.author), agentKey(r.reviewer)];
  if (author === null || reviewer === null) return false;
  if (r.verdict === "failed" && r.findings.length === 0) return false;
  if (i.textsVersion !== undefined && r.textsVersion !== i.textsVersion) {
    add("review-stale", "arabic-editor",
      "The review does not name the current version of the texts.");
    return true;
  }
  if (author === reviewer) {
    add("review-by-author", "arabic-editor",
      "The words were reviewed by their own author.");
  } else if (!(MARKETING_ARABIC_REVIEWERS as readonly string[])
      .includes(reviewer)) {
    add("review-not-by-arabic-editor", "arabic-editor",
      "The review was not made by the Arabic language editor "
      + "or the Gulf Arabic reader.");
  } else {
    const name = reviewer === "gulf-reader" ? "The Gulf Arabic reader"
      : "The Arabic editor";
    if (r.verdict === "unsure") {
      add("review-unsure", "client", `${name} is unsure of the words.`);
    } else if (r.verdict === "failed") {
      add("review-failed", "maker", `${name} found faults.`);
    }
  }
  return true;
}

function checkTranscript(script: string, s: NonNullable<Input["speech"]>,
  add: Add) {
  if (s.transcript === undefined) {
    add("transcript-missing", "operator", "No transcript exists.");
    return;
  }
  const { transcriptThresholds: t, ...rest } = s.compare;
  const r = marketingCompareTranscript({ script, transcript: s.transcript,
    failAt: t.fail, ...rest });
  if (!r.ok) {
    const none = r.code === "empty-transcript";
    add(none ? "transcript-missing" : "transcript-not-compared", "operator",
      none ? "The transcript has no words." : r.message);
  } else if (r.result === "unsure") {
    const c = s.clientConfirmed;
    if (c && c.fileHash === s.fileHash) return;
    add("transcript-unsure", "client",
      "The transcript differs from the script; the client must confirm " +
      "this file.", r.differences);
  } else if (r.result === "failed") {
    add("transcript-failed", "maker",
      "The transcript differs from the script.", r.differences);
  }
}

function checkViewer(s: NonNullable<Input["speech"]>, add: Add) {
  const v = s.viewer;
  if (!v) {
    add("viewer-missing", "operator", "The viewer has not listened.");
  } else if (v.result === "not-applicable" || v.result === "not-answered") {
    add("viewer-not-answered", "operator",
      "The viewer did not answer on the speech.");
  } else {
    if (v.confidence < s.minViewerConfidence) {
      add("viewer-unsure", "client", "The viewer is not sure enough.");
    }
    if (v.problemFound) {
      add("viewer-found-problem", "maker", "The viewer found a problem.");
    }
  }
}

function checkScreen(o: Input["lettering"], add: Add) {
  if (!o) {
    add("lettering-origin-missing", "maker",
      "It is not stated how the on-screen Arabic was set.");
    add("lettering-unconfirmed", "client",
      "No person has confirmed the lettering on the rendered frames.");
    return;
  }
  if (!o.setByRenderer) {
    add("lettering-drawn-by-model", "maker",
      "Arabic lettering must be set by the renderer, not drawn by a model.");
  }
  if (!o.confirmedOnFrames) {
    add("lettering-unconfirmed", "client",
      "No person has confirmed the lettering on the rendered frames.");
  }
}

const bad = (m: string): Refused => marketingRefuse("invalid-input", m);

function ready(input: unknown) {
  const p = ReadyInput.safeParse(input);
  if (!p.success) return bad("The input is not valid.");
  const i = p.data;
  const t = i.texts;
  const speech = marketingCarriesArabic(t.speechScript);
  const screen = (t.onScreen ?? []).some(marketingCarriesArabic);
  const carries = speech || screen || marketingCarriesArabic(t.caption);
  if (i.carriesArabic !== undefined && i.carriesArabic !== carries) {
    return bad("The claim about Arabic does not match the texts.");
  }
  if (!carries) {
    return { ok: true as const, ready: true as const, carriesArabic: false,
      says: "The piece carries no Arabic, so this rule does not hold it." };
  }
  const problems: MarketingArabicProblem[] = [];
  const add: Add = (what, who, message, differences) =>
    problems.push({ what, who, message,
      ...(differences ? { differences } : {}) });
  if (!checkWords(i, add)) return bad("The review is not valid.");
  if (speech) {
    if (i.speech) {
      checkTranscript(t.speechScript!, i.speech, add);
      checkViewer(i.speech, add);
    } else {
      add("transcript-missing", "operator", "No transcript exists.");
      add("viewer-missing", "operator", "The viewer has not listened.");
    }
  }
  if (screen) checkScreen(i.lettering, add);
  if (i.arabicCheck !== false && !i.clientHasLooked) {
    add("client-has-not-looked", "client",
      "The client has not looked at the Arabic piece.");
  }
  return problems.length === 0
    ? { ok: true as const, ready: true as const, carriesArabic: true,
      says: "Every Arabic check has passed." }
    : { ok: true as const, ready: false as const, problems };
}

/**
 * Whether a piece may go forward to release. It takes the piece's texts
 * by part (caption, speech script, on-screen lines) and decides itself,
 * with `marketingCarriesArabic`, whether the piece carries Arabic: a
 * claim that says otherwise is refused. A piece with Arabic needs the
 * brand sheet confirmed and the Arabic editor's review (the contract's
 * MarketingArabicReview: author and reviewer are agent ids, compared
 * after trim, Unicode compatibility form, lower case and removal of
 * Arabic marks, and must differ; the reviewer must be the Arabic
 * language editor or the Gulf Arabic reader (the reader is the reviewer
 * of record for what the editor wrote), one of
 * MARKETING_ARABIC_REVIEWERS, and must name the piece's
 * current `textsVersion`, or it does not count) passed. Arabic in the
 * speech script makes the speech check required: it runs the transcript
 * comparison itself (`failed` is never ready; `unsure` is ready only
 * with `clientConfirmed: {fileHash, at}` whose hash equals the `fileHash`
 * of the file; `transcriptThresholds` holds only `fail`: `pass` and
 * `maxDiffer` are not accepted),
 * with the operator's `transcriptThresholds` and `minViewerConfidence`
 * passed in, protected terms required, and needs the viewer's answer on
 * names-and-prices-said, enough confidence and no `problemFound`.
 * Arabic on screen makes the lettering check required:
 * lettering set by the renderer and read back off the frames by the
 * Arabic check.
 * Unless the client's `arabicCheck` is off, the client must have looked.
 * Anything unsure, failed or missing is not ready; the answer lists every
 * problem with who must act. It never throws.
 */
export function marketingArabicReady(input: unknown):
  | { ok: true; ready: true; carriesArabic: boolean; says: string }
  | { ok: true; ready: false; problems: MarketingArabicProblem[] }
  | Refused {
  try {
    return ready(input);
  } catch {
    return bad("The input could not be read.");
  }
}
