// Two pieces side by side, blind, on one named quality: the live
// route of a judge (LEDGER 4na, 4nb). The stills and the frames of the
// films of each piece go to the model's structured route. Off unless
// the caller passes the seam.
import { VIEWER_MODEL, type Part, type PriceRecord } from "./claude";
import { isFilmFile, isStillFile, partsOf } from "./frames";
import { structured, type Seams } from "./schema-call";
import type { Schema } from "./schema-check";

export type Side = { files: string[]; stills: string[] };
export type Winner = "A" | "B" | "tie";
export type CompareAnswer = { ok: true; winner: Winner; reason: string;
  prices: PriceRecord[] } | { ok: false; why: string };
export interface CompareOptions { model?: string; maxOut?: number }

export const COMPARE_SCHEMA: Schema = { type: "object",
  required: ["winner", "reason"], additionalProperties: false,
  properties: { winner: { type: "string", enum: ["A", "B", "tie"] },
    reason: { type: "string", maxLength: 400 } } };

export const COMPARE_SYSTEM = "You judge two pieces of social media "
  + "content, A and B, on one quality only. You see stills and frames "
  + "of films, not sound. You do not know whose either is. Judge what "
  + "you see, not what you assume. Answer 'tie' when you cannot tell "
  + "them apart on that quality.";

const promptOf = (focus: string) => `Compare A and B on this quality `
  + `only: ${focus}\nA is shown first, then B. Say which is better on `
  + "it, or tie, with a short reason.";

/** The parts of a side: its stills, then the frames of its films. */
async function sideParts(label: string, side: Side):
Promise<Part[] | string> {
  const parts: Part[] = [];
  for (const f of side.stills) {
    if (!isStillFile(f)) return `a still is not an image: ${f}`;
    const p = await partsOf(`${label} still`, f);
    if (!p) return `a still could not be read: ${f}`;
    parts.push(...p);
  }
  for (const f of side.files.filter(isFilmFile)) {
    const p = await partsOf(`${label} film`, f, 6);
    if (!p) return `a film could not be read: ${f}`;
    parts.push(...p);
  }
  return parts;
}

/** Asks which of two sides is better on `focus`, blind. */
export async function askCompare(a: Side, b: Side, focus: string,
  s: Seams, o: CompareOptions = {}): Promise<CompareAnswer> {
  const pa = await sideParts("A", a);
  const pb = await sideParts("B", b);
  if (typeof pa === "string") return { ok: false, why: pa };
  if (typeof pb === "string") return { ok: false, why: pb };
  const q = await structured({ model: o.model ?? VIEWER_MODEL,
    parts: [...pa, ...pb], prompt: promptOf(focus),
    system: COMPARE_SYSTEM, schema: COMPARE_SCHEMA,
    maxOut: o.maxOut ?? 2048 }, s);
  if (!q.ok) return { ok: false, why: q.why };
  const v = q.value as { winner: Winner; reason: string };
  return { ok: true, winner: v.winner, reason: v.reason,
    prices: [q.price] };
}
