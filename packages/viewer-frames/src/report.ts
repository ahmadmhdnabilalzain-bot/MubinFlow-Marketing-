// Turns what the model submitted into the contract's answers. A
// question the model did not answer usably is "not answered" with
// the reason, never filled in.
import type { MarketingViewerReport } from "@payroll/contract";
import {
  CANNOT_HEAR, QUESTIONS, SEEN, STILL_NO_MOTION, STILL_NO_SOUND,
  STILL_SEEN,
} from "./questions";

type Answer = MarketingViewerReport["answers"][number];
type Frame = { atMs: number };
// eslint-disable-next-line no-control-regex
const BAD = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f‪-‮⁦-⁩]/g;

/** Text fitted to the contract's data fields: control characters out,
 * cut to `max`. Null when nothing is left. */
export function fit(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.replace(BAD, " ").trim().slice(0, max).trim();
  return t.length > 0 ? t : null;
}

function none(id: Answer["question"], why: string): Answer {
  return { question: id, result: "not-answered", reasonData: why };
}

function one(id: Answer["question"], raw: unknown, f: Frame[]): Answer {
  const r = (raw ?? {}) as Record<string, unknown>;
  if (r["result"] === "not-applicable" || r["result"] === "not-answered") {
    const why = fit(r["reason"], 300);
    if (!why) return none(id, "the model gave no reason");
    return { question: id, result: r["result"], reasonData: why };
  }
  const text = fit(r["answer"], 1000);
  const c = r["confidence"];
  const a = Number(r["fromFrame"]); const b = Number(r["toFrame"]);
  const ok = (n: number) => Number.isInteger(n) && n >= 1 && n <= f.length;
  if (r["result"] !== "answered" || !text || typeof c !== "number"
    || !(c >= 0 && c <= 1) || typeof r["problemFound"] !== "boolean"
    || !ok(a) || !ok(b) || b < a) {
    return none(id, "the model's answer was not usable");
  }
  return { question: id, result: "answered", problemFound: r["problemFound"],
    answerData: text, confidence: c,
    range: { startMs: f[a - 1]!.atMs, endMs: f[b - 1]!.atMs } };
}

/** A question that does not apply to a still picture. */
function notApplicable(id: Answer["question"], why: string): Answer {
  return { question: id, result: "not-applicable", reasonData: why };
}

/** All the answers, in the contract's order. For a still picture the
 * questions of motion and of sound are "not applicable". */
export function buildAnswers(submitted: unknown, f: Frame[],
  still = false): Answer[] {
  const list = Array.isArray((submitted as { answers?: unknown })?.answers)
    ? (submitted as { answers: Record<string, unknown>[] }).answers : null;
  return QUESTIONS.map((q) => {
    if (still && q.needsSound) return notApplicable(q.id, STILL_NO_SOUND);
    if (still && q.id === "motion") {
      return notApplicable(q.id, STILL_NO_MOTION);
    }
    if (q.needsSound) return none(q.id, CANNOT_HEAR);
    if (!list) return none(q.id, "the model submitted no report");
    const mine = list.filter((x) => x?.["question"] === q.id);
    if (mine.length !== 1) return none(q.id, mine.length === 0
      ? "the model gave no answer to this question"
      : "the model answered this question more than once");
    return one(q.id, mine[0], f);
  });
}

/** Every question not answered for one reason; for a still picture
 * motion and sound are not applicable, as they always are. */
export function allNone(why: string, still = false): Answer[] {
  return QUESTIONS.map((q) => still && q.needsSound
    ? notApplicable(q.id, STILL_NO_SOUND) : still && q.id === "motion"
      ? notApplicable(q.id, STILL_NO_MOTION)
      : none(q.id, q.needsSound ? CANNOT_HEAR : why));
}

/** What the model submits, by what it was shown. */
export const submitSchema = (still: boolean) => ({ ...SUBMIT_SCHEMA,
  properties: { answers: { ...SUBMIT_SCHEMA.properties.answers,
    items: { ...SUBMIT_SCHEMA.properties.answers.items, properties: {
      ...SUBMIT_SCHEMA.properties.answers.items.properties,
      question: { type: "string", enum: (still ? STILL_SEEN : SEEN)
        .map((q) => q.id) } } } } } });

export const SUBMIT_SCHEMA = { type: "object", required: ["answers"],
  properties: { answers: { type: "array", items: { type: "object",
    required: ["question", "result"], properties: {
      question: { type: "string", enum: SEEN.map((q) => q.id) },
      result: { type: "string",
        enum: ["answered", "not-applicable", "not-answered"] },
      problemFound: { type: "boolean" }, answer: { type: "string" },
      confidence: { type: "number", minimum: 0, maximum: 1 },
      fromFrame: { type: "integer", minimum: 1 },
      toFrame: { type: "integer", minimum: 1 },
      reason: { type: "string" } } } } } } as const;
