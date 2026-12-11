// The narration gate, seen from the edit. The receipt comes from the
// media-gen gate (`gateNarration`); edit does not depend on that
// package, so the receipt is read through its own schema, which
// matches the shape. A cut with a missing or refused receipt is not
// assembled, and each narrated shot takes its length from the
// receipt's measured voice, never from an estimate.
import { z } from "zod";
import { layout } from "./layout";
import type { Refusal, Timeline } from "./timeline";

export const narrationReceipt = z.object({
  ok: z.boolean(),
  lines: z.array(z.object({
    id: z.string().min(1), accepted: z.boolean(),
    attempts: z.number().int().min(0),
    seconds: z.number().positive().nullable(), soft: z.boolean(),
  })),
  refusals: z.array(z.string()),
});
export type NarrationReceipt = z.infer<typeof narrationReceipt>;

/** What a narrated cut carries: the receipt and which line each clip
 * speaks (clip id to line id). */
export type NarrationJoin = { receipt?: unknown;
  lines: Record<string, string> };

export type NarrationTiming = { clip: string; line: string;
  voiceSec: number; shotSec: number };

export type NarrationChecked =
  | { ok: true; timing: NarrationTiming[] }
  | { ok: false; refusals: Refusal[] };

const no = (where: string, message: string): NarrationChecked =>
  ({ ok: false, refusals: [{ where, message }] });

/** Padding a shot keeps after its voice, in seconds (as the gate). */
export const VOICE_PADDING = 0.5;

/** Refuses a cut without an accepted receipt; else the timing rows. */
export function checkNarration(t: Timeline, n: NarrationJoin):
NarrationChecked {
  if (n.receipt === undefined || n.receipt === null) {
    return no("narration", "the cut has no narration receipt; run the "
      + "narration gate first");
  }
  const p = narrationReceipt.safeParse(n.receipt);
  if (!p.success) {
    return no("narration", "the narration receipt is not valid: "
      + p.error.issues.map((i) => `${i.path.join(".")} ${i.message}`)
        .join("; "));
  }
  if (!p.data.ok) {
    return no("narration", "the narration receipt is refused: "
      + (p.data.refusals.join("; ") || "no reason given"));
  }
  return timing(t, n, p.data);
}

function timing(t: Timeline, n: NarrationJoin, r: NarrationReceipt):
NarrationChecked {
  const fps = t.canvas.fps;
  const rows: NarrationTiming[] = [];
  const refusals: Refusal[] = [];
  const clips = new Set(layout(t).map((p) => p.clip.id));
  for (const id of Object.keys(n.lines)) {
    if (!clips.has(id)) refusals.push({ where: id,
      message: "narration names a shot that is not in the cut" });
  }
  for (const p of layout(t)) {
    const line = n.lines[p.clip.id];
    if (line === undefined) continue;
    const row = r.lines.find((l) => l.id === line);
    if (!row || !row.accepted || row.seconds === null) {
      refusals.push({ where: p.clip.id, message: `line "${line}" has no `
        + "accepted voice in the receipt" });
      continue;
    }
    const shot = p.frames / fps;
    if (shot + 1 / fps < row.seconds + VOICE_PADDING) {
      refusals.push({ where: p.clip.id, message: `${shot.toFixed(2)}s is `
        + `shorter than its measured voice (${row.seconds}s with `
        + `${VOICE_PADDING}s of room)` });
    }
    rows.push({ clip: p.clip.id, line, voiceSec: row.seconds,
      shotSec: shot });
  }
  return refusals.length ? { ok: false, refusals }
    : { ok: true, timing: rows };
}
