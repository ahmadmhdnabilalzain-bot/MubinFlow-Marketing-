// The gate before any shot is made: the voice is measured first, and
// a shot plan whose lengths do not fit it is refused, free. The
// receipt names every refusal and every soft-window take.
import { lineStatus } from "./narration-measure";
import {
  Line, Shot, Take, TAIL_SECONDS, type LineReceipt, type Receipt,
} from "./narration-types";

export type GateOptions = {
  /** Seconds a shot may run beyond its voice; default 2. */
  slack?: number;
  /** Seconds of room after the voice inside its shot; default 0.5. */
  padding?: number;
  /** The take the manager chose, by line, after the last paid one. */
  chosen?: Record<string, number>;
};

type Room = { slack: number; padding: number };

export type GateOut = { ok: true; receipt: Receipt }
  | { ok: false; message: string; receipt: Receipt };

function lineChecks(lines: Line[], takes: Take[],
  chosen: Record<string, number>):
{ rows: LineReceipt[]; voice: Map<string, number>; bad: string[] } {
  const rows: LineReceipt[] = []; const bad: string[] = [];
  const voice = new Map<string, number>();
  for (const l of lines) {
    const s = lineStatus(l, takes);
    const attempts = takes.filter((t) => t.line === l.id).length;
    const pick = s.state === "decide"
      ? s.takes.find((t) => t.attempt === chosen[l.id]) : undefined;
    if (pick) {
      voice.set(l.id, pick.measured);
      rows.push({ id: l.id, accepted: true, attempts,
        seconds: pick.measured, soft: true,
        chosenByManager: pick.attempt });
    } else if (s.state === "accepted") {
      voice.set(l.id, s.take.measured);
      rows.push({ id: l.id, accepted: true, attempts,
        seconds: s.take.measured, soft: s.soft });
    } else {
      bad.push(`line "${l.id}": ${s.why}`);
      rows.push({ id: l.id, accepted: false, attempts, seconds: null,
        soft: false });
    }
  }
  return { rows, voice, bad };
}

function lineShot(s: Shot, voice: Map<string, number>,
  o: Room): string[] {
  if (s.line === undefined) return [];
  const v = voice.get(s.line);
  if (v === undefined) {
    return [`shot "${s.id}": line "${s.line}" has no accepted voice`];
  }
  const need = v + o.padding;
  if (s.seconds < need) {
    return [`shot "${s.id}": ${s.seconds}s is shorter than its voice `
      + `(${need.toFixed(1)}s with padding)`];
  }
  if (s.seconds > need + o.slack) {
    return [`shot "${s.id}": ${s.seconds}s leaves more than `
      + `${o.slack}s of dead air after its voice`];
  }
  return [];
}

function shotChecks(shots: Shot[], voice: Map<string, number>,
  o: Room): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const [i, s] of shots.entries()) {
    if (seen.has(s.id)) out.push(`shot "${s.id}" appears twice`);
    seen.add(s.id);
    if (s.speed !== 1) {
      out.push(`shot "${s.id}": playback speed must stay 1`);
    }
    out.push(...lineShot(s, voice, o));
    const tail = i === shots.length - 1 && s.seconds <= TAIL_SECONDS;
    if (tail && (s.line !== undefined || !s.silent)) {
      out.push(`shot "${s.id}": a final tail of ${TAIL_SECONDS}s or `
        + "less is visual-only and silent");
    }
  }
  return out;
}

/** Refuse a plan whose shots do not fit the measured voice. */
export function gateNarration(linesIn: unknown, takesIn: unknown,
  shotsIn: unknown, opts: GateOptions = {}): GateOut {
  const l = Line.array().safeParse(linesIn);
  const t = Take.array().safeParse(takesIn);
  const s = Shot.array().safeParse(shotsIn);
  if (!l.success || !t.success || !s.success) {
    const message = "narration input is not valid: "
      + [l, t, s].flatMap((r) => r.success ? [] : r.error.issues
        .map((i) => i.path.join(".") + " " + i.message)).join("; ");
    return { ok: false, message, receipt: { ok: false, lines: [],
      refusals: [message] } };
  }
  const o = { slack: opts.slack ?? 2, padding: opts.padding ?? 0.5 };
  const lc = lineChecks(l.data, t.data, opts.chosen ?? {});
  const refusals = [...lc.bad, ...shotChecks(s.data, lc.voice, o)];
  const receipt = { ok: refusals.length === 0, lines: lc.rows, refusals };
  return receipt.ok ? { ok: true, receipt }
    : { ok: false, message: refusals.join("; "), receipt };
}
