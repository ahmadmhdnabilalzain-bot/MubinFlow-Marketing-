// The live route for the detail record: the whole local file goes to
// the provider's structured route (off unless the caller passes the
// seams, which carry the key or relay). Up to the inline limit the
// film goes inline; over it, through the Files API (files-api.ts).
import { readFile } from "node:fs/promises";
import {
  DETAIL_PROMPT, DETAIL_SCHEMA, DETAIL_SYSTEM, parseDetail, type PieceDetail,
} from "./detail";
import { structured, type Seams } from "./schema-call";
import type { PriceRecord } from "./retry-price";
import { filesApi, realSleep, through } from "./files-api";
import {
  DEFAULT_MODEL, FILE_MAX_BYTES, INLINE_MAX_BYTES,
} from "./source";

export type DetailAnswer = { ok: true; detail: PieceDetail;
  price: PriceRecord } | { ok: false; why: string; price?: PriceRecord };

export interface DetailOptions {
  model?: string; mime?: string; thinking?: string; maxOut?: number;
}

/** Asks for the detail of one local file. Every failure is data. */
export async function askDetail(file: string, s: Seams,
  o: DetailOptions = {}): Promise<DetailAnswer> {
  const bytes = await readFile(file);
  if (bytes.length === 0 || bytes.length > FILE_MAX_BYTES) {
    return { ok: false, why: "the file is empty or over the file limit" };
  }
  const mime = o.mime ?? "video/mp4";
  const ask = (part: object) => structured({ model: o.model ?? DEFAULT_MODEL,
    parts: [part], prompt: DETAIL_PROMPT, system: DETAIL_SYSTEM,
    schema: DETAIL_SCHEMA, thinking: o.thinking ?? "medium",
    maxOut: o.maxOut ?? 8192 }, s);
  let r;
  if (bytes.length <= INLINE_MAX_BYTES) {
    r = await ask({ type: "video", data: bytes.toString("base64"),
      mime_type: mime });
  } else {
    const k = s.relay === undefined ? await s.key() : "";
    if (k === null) return { ok: false, why: "no key for the provider" };
    const held = await filesApi(through(s.http, s.relay), k,
      s.sleep ?? realSleep).withFile(bytes, mime, s.signal,
      (uri) => ask({ type: "video", uri, mime_type: mime }));
    if (!held.ok) return { ok: false, why: held.why };
    r = held.value;
  }
  if (!r.ok) return { ok: false, why: r.why,
    ...(r.price ? { price: r.price } : {}) };
  const d = parseDetail(r.text);
  return d.ok ? { ok: true, detail: d.value, price: r.price }
    : { ok: false, why: d.why, price: r.price };
}
