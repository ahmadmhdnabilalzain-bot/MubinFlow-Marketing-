// A film that is not ours, described for the study of rivals (LEDGER
// 4na, 4nb): frames go to the model, the reply is read as a record.
// It fetches nothing and judges no source's terms: the host hands it
// a file it holds lawfully.
import { readFile } from "node:fs/promises";
import { VIEWER_MODEL, type PriceRecord } from "./claude";
import { parseRecord, type FilmRecord } from "./describe";
import { filmNoteParts } from "./notes";
import { probe } from "./probe";
import { DESCRIBE_PROMPT } from "./prompt";
import { structured, type Seams } from "./schema-call";

export type Described = { ok: true; record: FilmRecord;
  price: PriceRecord } | { ok: false; why: string; price?: PriceRecord };

/** Describes one local film by its frames. Every failure is data. */
export async function describeFilm(file: string, s: Seams,
  o: { model?: string } = {}): Promise<Described> {
  const p = await probe(new Uint8Array(await readFile(file)));
  const parts = p ? await filmNoteParts("film", file) : null;
  if (!p || parts === null) return { ok: false, why: "not a film with a "
    + "length" };
  if (typeof parts === "string") return { ok: false, why: parts };
  const r = await structured({ model: o.model ?? VIEWER_MODEL, parts,
    prompt: DESCRIBE_PROMPT, maxOut: 8192 }, s);
  if (!r.ok) return { ok: false, why: r.why,
    ...(r.price ? { price: r.price } : {}) };
  const record = parseRecord(r.text, p.lengthMs);
  return record ? { ok: true, record, price: r.price }
    : { ok: false, why: "the reply was not in the asked shape",
      price: r.price };
}
