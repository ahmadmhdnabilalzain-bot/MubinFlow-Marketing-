// One reader's reading, retried once when the answer does not parse.
import { ask, type Ask } from "./ask";
import { norm } from "./risk";
import {
  compareMessage, COMPARE_SYSTEM, pieceMessage, systemFor,
} from "./prompts";
import {
  BackReading, Drift, Reading, type Finding, type Piece, type ReaderId,
  type ReadingRecord,
} from "./types";

export type Where = { round: number; now: () => Date };

/** Every finding must sit on a real line and quote it. */
export function placed(fs: Finding[], lines: string[]): string | null {
  for (const f of fs) {
    const line = lines[f.line - 1];
    if (line === undefined) return `line ${f.line} is not in the piece`;
    if (!norm(line).includes(norm(f.span))) {
      return `the span on line ${f.line} is not in that line`;
    }
  }
  return null;
}

async function once(a: Ask, id: ReaderId, system: string, p: Piece,
  w: Where, attempt: 1 | 2): Promise<ReadingRecord> {
  const shape = id === "back-translation" ? BackReading : Reading;
  const at = w.now().toISOString();
  const r = await ask(a, system, pieceMessage(p, id),
    "submit_reading", shape as unknown as typeof BackReading);
  const base = { reader: id, round: w.round, attempt, model: a.model,
    at, seconds: r.seconds, costMicros: r.costMicros };
  const v = r.value;
  if (!v) {
    return { ...base, ok: false, mute: true, error: r.error ?? "no answer",
      findings: [] };
  }
  const bad = placed(v.findings, p.lines)
    ?? (id === "back-translation"
      && (v.english ?? []).length !== p.lines.length
      ? "the English is not one entry per line" : null);
  if (bad) return { ...base, ok: false, error: bad, findings: [] };
  return { ...base, ok: true, verdict: v.verdict, findings: v.findings,
    words: v.words,
    ...(id === "back-translation" ? { english: v.english } : {}) };
}

/** An answer that does not parse is a failed reading, tried once more;
 * the second failure stands as a failed reading. Both are kept. */
export async function readOne(a: Ask, id: ReaderId, pack: string,
  p: Piece, w: Where): Promise<ReadingRecord[]> {
  const system = systemFor(id, pack);
  const first = await once(a, id, system, p, w, 1);
  if (first.ok) return [first];
  const second = await once(a, id, system, p, w, 2);
  return [first, second];
}

/** The fourth call: English against English, the Arabic never shown. */
export async function compare(a: Ask, intent: string, english: string[],
  w: Where): Promise<ReadingRecord[]> {
  const go = async (attempt: 1 | 2): Promise<ReadingRecord> => {
    const at = w.now().toISOString();
    const r = await ask(a, COMPARE_SYSTEM,
      compareMessage(intent, english), "submit_comparison", Drift);
    const base = { reader: "compare" as const, round: w.round, attempt,
      model: a.model, at, seconds: r.seconds, costMicros: r.costMicros,
      findings: [] };
    if (!r.value) {
      return { ...base, ok: false, mute: true,
        error: r.error ?? "no answer" };
    }
    return { ...base, ok: true, drift: r.value.drift,
      verdict: r.value.drift ? "failed" : "passed",
      findings: r.value.points.map((x, i) => ({ line: i + 1,
        span: x.english, problem: x.problem, fix: "", risk: "none" })) };
  };
  const first = await go(1);
  return first.ok ? [first] : [first, await go(2)];
}
