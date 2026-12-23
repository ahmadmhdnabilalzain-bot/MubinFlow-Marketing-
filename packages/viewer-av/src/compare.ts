// Two pieces side by side, blind, on one named quality: the live
// route of a judge (LEDGER 4na, 4nb). The stills of each piece and the
// notes of its films go to the model's structured route. Off unless
// the caller passes the seam.
import { EYE_QUESTION } from "../../../tools/lib/eye-question.mjs";
import { VIEWER_MODEL, type Part, type PriceRecord } from "./claude";
import { isFilmFile, isStillFile, partsOf } from "./frames";
import { filmNoteParts } from "./notes";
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

export const COMPARE_SYSTEM = `${EYE_QUESTION} `
  + "You judge two pieces of social media "
  + "content, A and B, on one quality only. You see stills, and for "
  + "each film written notes of it with figures measured by code. You "
  + "do not know whose either is. Judge what you see and read, not "
  + "what you assume. Answer 'tie' when you cannot tell "
  + "them apart on that quality.";

const promptOf = (focus: string) => `Compare A and B on this quality `
  + `only: ${focus}\nA is shown first, then B. Say which is better on `
  + "it, or tie, with a short reason.";

/** The parts of a side: the notes of its films, and its stills only
 * when it has no film (a piece with a film has stills cut from that
 * film, and a model is given no frame of a film: LEDGER 4ox). */
async function sideParts(label: string, side: Side):
Promise<Part[] | string> {
  const parts: Part[] = [];
  const films = side.files.filter(isFilmFile);
  for (const f of side.stills) {
    if (!isStillFile(f)) return `a still is not an image: ${f}`;
    if (films.length > 0) continue;
    const p = await partsOf(`${label} still`, f);
    if (!p) return `a still could not be read: ${f}`;
    parts.push(...p);
  }
  for (const f of films) {
    const p = await filmNoteParts(`${label} film`, f);
    if (typeof p === "string") return p;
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
