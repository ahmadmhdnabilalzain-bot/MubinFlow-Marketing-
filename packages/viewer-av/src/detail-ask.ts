// The live route for the detail record: frames of the whole local
// film go to the model's structured route (off unless the caller
// passes the seam, which is the host's door to Claude).
import {
  DETAIL_PROMPT, DETAIL_SCHEMA, DETAIL_SYSTEM, parseDetail, type PieceDetail,
} from "./detail";
import { VIEWER_MODEL, type PriceRecord } from "./claude";
import { isFilmFile, partsOf } from "./frames";
import { filmNoteParts } from "./notes";
import { structured, type Seams } from "./schema-call";

export type DetailAnswer = { ok: true; detail: PieceDetail;
  price: PriceRecord } | { ok: false; why: string; price?: PriceRecord };

export interface DetailOptions { model?: string; maxOut?: number }

/** Asks for the detail of one local film. Every failure is data. */
export async function askDetail(file: string, s: Seams,
  o: DetailOptions = {}): Promise<DetailAnswer> {
  const parts = isFilmFile(file) ? await filmNoteParts("film", file)
    : await partsOf("film", file);
  if (!parts) return { ok: false, why: "the file is not a film or a "
    + "picture" };
  if (typeof parts === "string") return { ok: false, why: parts };
  const r = await structured({ model: o.model ?? VIEWER_MODEL, parts,
    prompt: DETAIL_PROMPT, system: DETAIL_SYSTEM, schema: DETAIL_SCHEMA,
    maxOut: o.maxOut ?? 8192 }, s);
  if (!r.ok) return { ok: false, why: r.why,
    ...(r.price ? { price: r.price } : {}) };
  const d = parseDetail(r.text);
  return d.ok ? { ok: true, detail: d.value, price: r.price }
    : { ok: false, why: d.why, price: r.price };
}
