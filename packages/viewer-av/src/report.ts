// Turns what the model said into the contract's answers. A reply out
// of shape is a failed viewing: every question "not answered" with
// the reason, never a guess. A question answered badly is "not
// answered", never filled in.
import type { MarketingViewerReport } from "@payroll/contract";
import { QUESTIONS } from "@payroll/marketing-viewer-frames";
import { timeMs, within } from "./times";
import { aloneOf } from "../../../tools/lib/strict-answer.mjs";

export type Answer = MarketingViewerReport["answers"][number];
// eslint-disable-next-line no-control-regex
const BAD = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f‪-‮⁦-⁩]/g;

/** Text fitted to a data field: control characters out, cut. */
export function fit(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.replace(BAD, " ").trim().slice(0, max).trim();
  return t.length > 0 ? t : null;
}

/** The JSON object in a reply, or undefined. */
export function objectIn(text: string): unknown {
  const a = text.indexOf("{"); const b = text.lastIndexOf("}");
  if (a < 0 || b <= a) return undefined;
  try { return JSON.parse(text.slice(a, b + 1)); } catch {
    return undefined;
  }
}

function none(id: Answer["question"], why: string): Answer {
  return { question: id, result: "not-answered", reasonData: why };
}

function one(id: Answer["question"], raw: unknown, len: number): Answer {
  const r = (raw ?? {}) as Record<string, unknown>;
  if (r["result"] === "not-applicable" || r["result"] === "not-answered") {
    const why = fit(r["reason"], 300);
    return why ? { question: id, result: r["result"], reasonData: why }
      : none(id, "the model gave no reason");
  }
  const text = fit(r["answer"], 1000); const c = r["confidence"];
  const a = timeMs(r["from"], len); const b = timeMs(r["to"], len);
  if (r["result"] !== "answered" || !text || typeof c !== "number"
    || !(c >= 0 && c <= 1) || typeof r["problemFound"] !== "boolean"
    || a === null || b === null || b < a) {
    return none(id, "the model's answer was not usable");
  }
  return { question: id, result: "answered", problemFound: r["problemFound"],
    answerData: text, confidence: c,
    range: { startMs: within(a, len), endMs: within(b, len) } };
}

/** Every question not answered, for one reason. */
export function allNone(why: string): Answer[] {
  return QUESTIONS.map((q) => none(q.id, why));
}

/** Every answer, in the contract's order. */
export function buildAnswers(said: string, lengthMs: number): Answer[] {
  const o = aloneOf(said) as { answers?: unknown } | null;
  const list = Array.isArray(o?.answers)
    ? (o.answers as Record<string, unknown>[]) : null;
  if (!list) return allNone("the model's reply was not in the asked shape");
  return QUESTIONS.map((q) => {
    const mine = list.filter((x) => x?.["question"] === q.id);
    if (mine.length !== 1) return none(q.id, mine.length === 0
      ? "the model gave no answer to this question"
      : "the model answered this question more than once");
    return one(q.id, mine[0], lengthMs);
  });
}
