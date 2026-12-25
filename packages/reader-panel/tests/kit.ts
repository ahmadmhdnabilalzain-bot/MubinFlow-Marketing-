// Recorded answers: a session that answers each reader from a script.
import type {
  ModelSession, SessionRequest,
} from "@payroll/marketing-runner";

export type Answer = unknown | "none";
export type Script = (who: string, call: number, r: SessionRequest) =>
  Answer;

export const who = (r: SessionRequest) =>
  /^Reader: (\S+)/.exec(r.system)?.[1] ?? "?";

/** A model that answers by reader name and how often it was asked. */
export function recorded(script: Script): ModelSession & {
  seen: SessionRequest[]; } {
  const seen: SessionRequest[] = [];
  const calls = new Map<string, number>();
  return { seen, run: async (r) => {
    seen.push(r);
    const w = who(r);
    const n = (calls.get(w) ?? 0) + 1;
    calls.set(w, n);
    const a = script(w, n, r);
    if (a !== "none") {
      await r.dispatch(w === "compare" ? "submit_comparison"
        : "submit_reading", a);
    }
    return { reason: "finished", turns: 1, costMicros: 100,
      usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } };
}

export const PIECE = {
  lines: ["مرحباً بكم في مقهانا", "قهوة طازجة كل صباح"],
  audience: "Residents of Dubai, 25 to 45",
  channel: "Instagram caption",
  intent: "Welcome visitors; fresh coffee every morning.",
};

export const pass = { verdict: "passed", findings: [],
  words: "I find nothing to change." };
export const back = (english = ["Welcome to our cafe",
  "Fresh coffee every morning"], verdict = "passed") =>
  ({ verdict, findings: [], english,
    words: "I find nothing to change." });
export const same = { drift: false, points: [] };
export const finding = (risk = "none", line = 1, span = "مرحباً") =>
  ({ line, span, problem: "p", fix: "f", risk });
