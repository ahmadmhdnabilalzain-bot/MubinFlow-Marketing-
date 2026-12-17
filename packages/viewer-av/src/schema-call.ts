// One structured call to the model (LEDGER 4na, 4nb): the frames and
// the question go in; the answer is read against the schema. Every
// failure is data; the price is recorded whenever the model answered.
import { priceRecord, type ClaudeAsk, type PriceRecord } from "./claude";
import { depth, questionOf, type AskOptions } from "./schema-ask";
import { readAs } from "./schema-check";

export const MAX_SCHEMA_DEPTH = 6;
export type StructuredOk = { ok: true; value: unknown; text: string;
  price: PriceRecord };
export type StructuredNo = { ok: false; why: string;
  price?: PriceRecord };
export type Structured = StructuredOk | StructuredNo;
/** The seam a host passes: the model's door. Nothing is sent but
 * through it. */
export type Seams = { ask: ClaudeAsk };

/** Asks once and reads the answer against the schema. */
export async function structured(o: AskOptions, s: Seams):
Promise<Structured> {
  if (o.schema && depth(o.schema) > MAX_SCHEMA_DEPTH) {
    return { ok: false, why: "the schema is nested too deeply" };
  }
  let a;
  try {
    a = await s.ask({ model: o.model, parts: o.parts, maxOut: o.maxOut,
      prompt: questionOf(o), ...(o.system ? { system: o.system } : {}) });
  } catch (e) {
    return { ok: false, why: e instanceof Error ? e.message : String(e) };
  }
  const price = priceRecord(a);
  if (!a.text) return { ok: false, why: "the answer had no text", price };
  if (!o.schema) return { ok: true, value: a.text, text: a.text, price };
  const v = readAs(a.text, o.schema);
  return v.ok ? { ok: true, value: v.value, text: a.text, price }
    : { ok: false, why: `the answer does not fit the schema: ${v.why}`,
      price };
}
