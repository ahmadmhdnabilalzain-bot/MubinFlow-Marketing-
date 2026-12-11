// Two pieces side by side, blind, on one named quality: the live
// route of a judge. The stills and the film files of each piece go
// to the provider's structured route (a film over the inline limit
// through the Files API). Off unless the caller passes the seams.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { filesApi, realSleep, through } from "./files-api";
import type { PriceRecord } from "./retry-price";
import { structured, type Seams } from "./schema-call";
import type { Schema } from "./schema-check";
import { DEFAULT_MODEL, FILE_MAX_BYTES, INLINE_MAX_BYTES } from "./source";

export type Side = { files: string[]; stills: string[] };
export type Winner = "A" | "B" | "tie";
export type CompareAnswer = { ok: true; winner: Winner; reason: string;
  prices: PriceRecord[] } | { ok: false; why: string };
export interface CompareOptions {
  model?: string; thinking?: string; maxOut?: number;
}

export const COMPARE_SCHEMA: Schema = { type: "object",
  required: ["winner", "reason"], additionalProperties: false,
  properties: { winner: { type: "string", enum: ["A", "B", "tie"] },
    reason: { type: "string", maxLength: 400 } } };

const MIMES: Record<string, [string, "image" | "video"]> = {
  ".jpg": ["image/jpeg", "image"], ".jpeg": ["image/jpeg", "image"],
  ".png": ["image/png", "image"], ".webp": ["image/webp", "image"],
  ".mp4": ["video/mp4", "video"], ".mov": ["video/quicktime", "video"],
};
const kindOf = (f: string) => MIMES[path.extname(f).toLowerCase()];

export const COMPARE_SYSTEM = "You judge two pieces of social media "
  + "content, A and B, on one quality only. You do not know whose "
  + "either is. Judge what you see and hear, not what you assume. "
  + "Answer 'tie' when you cannot tell them apart on that quality.";

const promptOf = (focus: string) => `Compare A and B on this quality `
  + `only: ${focus}\nA is shown first, then B. Say which is better on `
  + "it, or tie, with a short reason.";

type Part = object;
type Held = { ok: true; parts: Part[] } | { ok: false; why: string };

/** The still images of a side, inline (they are small). */
async function stillParts(label: string, side: Side): Promise<Held> {
  const parts: Part[] = [{ type: "text", text: `${label}: stills` }];
  for (const f of side.stills) {
    const k = kindOf(f);
    if (!k || k[1] !== "image") return { ok: false,
      why: `a still is not an image: ${path.basename(f)}` };
    parts.push({ type: "image", mime_type: k[0],
      data: (await readFile(f)).toString("base64") });
  }
  return { ok: true, parts };
}

/** Runs `use` with the parts of a side's films, uploading the big. */
async function withFilms<T>(label: string, files: string[], s: Seams,
  use: (parts: Part[]) => Promise<T>): Promise<T | { why: string }> {
  const parts: Part[] = [{ type: "text", text: `${label}: film` }];
  const go = async (i: number): Promise<T | { why: string }> => {
    const f = files[i];
    if (f === undefined) return use(parts);
    const k = kindOf(f);
    if (!k || k[1] !== "video") return go(i + 1);
    const bytes = await readFile(f);
    if (bytes.length === 0 || bytes.length > FILE_MAX_BYTES) {
      return { why: `a film is empty or over the file limit` };
    }
    if (bytes.length <= INLINE_MAX_BYTES) {
      parts.push({ type: "video", mime_type: k[0],
        data: bytes.toString("base64") });
      return go(i + 1);
    }
    const key = s.relay === undefined ? await s.key() : "";
    if (key === null) return { why: "no key for the provider" };
    const held = await filesApi(through(s.http, s.relay), key,
      s.sleep ?? realSleep).withFile(bytes, k[0], s.signal, (uri) => {
      parts.push({ type: "video", mime_type: k[0], uri });
      return go(i + 1);
    });
    return held.ok ? held.value : { why: held.why };
  };
  return go(0);
}

/** Asks which of two sides is better on `focus`, blind. */
export async function askCompare(a: Side, b: Side, focus: string,
  s: Seams, o: CompareOptions = {}): Promise<CompareAnswer> {
  const sa = await stillParts("A", a), sb = await stillParts("B", b);
  if (!sa.ok) return sa;
  if (!sb.ok) return sb;
  const r = await withFilms("A", a.files, s, (pa) =>
    withFilms("B", b.files, s, (pb) => structured({
      model: o.model ?? DEFAULT_MODEL,
      parts: [...sa.parts, ...pa, ...sb.parts, ...pb],
      prompt: promptOf(focus), system: COMPARE_SYSTEM,
      schema: COMPARE_SCHEMA, thinking: o.thinking ?? "medium",
      maxOut: o.maxOut ?? 2048 }, s)));
  if ("why" in r && !("ok" in r)) return { ok: false, why: r.why };
  const q = r as Awaited<ReturnType<typeof structured>>;
  if ("why" in q && !q.ok) return { ok: false, why: q.why };
  if (!q.ok) return { ok: false, why: "no answer" };
  const v = q.value as { winner: Winner; reason: string };
  return { ok: true, winner: v.winner, reason: v.reason,
    prices: [q.price] };
}
