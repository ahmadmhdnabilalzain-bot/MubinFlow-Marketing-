// The live route for the detail record: the whole local file goes to
// the provider's structured route (off unless the caller passes the
// seams, which carry the key or relay). Over the inline limit the
// film is refused here, as a fact, not sent in pieces.
import { readFile } from "node:fs/promises";
import {
  DETAIL_PROMPT, DETAIL_SCHEMA, DETAIL_SYSTEM, parseDetail, type PieceDetail,
} from "./detail";
import { structured, type Seams } from "./schema-call";
import type { PriceRecord } from "./retry-price";
import { DEFAULT_MODEL, INLINE_MAX_BYTES } from "./source";

export type DetailAnswer = { ok: true; detail: PieceDetail;
  price: PriceRecord } | { ok: false; why: string; price?: PriceRecord };

export interface DetailOptions {
  model?: string; mime?: string; thinking?: string; maxOut?: number;
}

/** Asks for the detail of one local file. Every failure is data. */
export async function askDetail(file: string, s: Seams,
  o: DetailOptions = {}): Promise<DetailAnswer> {
  const bytes = await readFile(file);
  if (bytes.length === 0 || bytes.length > INLINE_MAX_BYTES) {
    return { ok: false, why: "the file is empty or too large to send whole" };
  }
  const r = await structured({ model: o.model ?? DEFAULT_MODEL,
    parts: [{ type: "video", data: bytes.toString("base64"),
      mime_type: o.mime ?? "video/mp4" }],
    prompt: DETAIL_PROMPT, system: DETAIL_SYSTEM, schema: DETAIL_SCHEMA,
    thinking: o.thinking ?? "medium", maxOut: o.maxOut ?? 8192 }, s);
  if (!r.ok) return { ok: false, why: r.why,
    ...(r.price ? { price: r.price } : {}) };
  const d = parseDetail(r.text);
  return d.ok ? { ok: true, detail: d.value, price: r.price }
    : { ok: false, why: d.why, price: r.price };
}
