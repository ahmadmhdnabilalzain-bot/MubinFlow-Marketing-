// One structured call: system instruction, a JSON schema, retry with
// back-off, and a price record. The seam, the key opener, the sleep
// and the relay are passed in, as in gemini.ts; nothing is sent
// unless the caller has passed the gates of send.ts first.
import { textOf, usageOf, type Usage } from "./gemini";
import type { Http } from "./http";
import { viaRelay } from "./relay";
import { askBody, depth, type AskOptions } from "./schema-ask";
import { readAs } from "./schema-check";
import {
  DEFAULT_RETRY, tryHard, type RetryPolicy,
} from "./retry-policy";
import { priceRecord, rowFor, stale, type PriceRecord } from "./retry-price";
import { API_BASE } from "./source";

export const MAX_SCHEMA_DEPTH = 6;
export type StructuredOk = { ok: true; value: unknown; text: string;
  price: PriceRecord };
export type StructuredNo = { ok: false; why: string;
  price?: PriceRecord };
export type Structured = StructuredOk | StructuredNo;
export type Seams = { http: Http; key: () => Promise<string | null>;
  sleep?: (ms: number) => Promise<void>; relay?: string;
  retry?: RetryPolicy; today: string; maxPriceAgeDays?: number;
  random?: () => number; signal?: AbortSignal };

function refuse(o: AskOptions, s: Seams): string | null {
  const row = rowFor(o.model);
  if (!row) return "no price for this model";
  if (stale(row, s.today, s.maxPriceAgeDays)) return "the price is stale";
  if (o.schema && depth(o.schema) > MAX_SCHEMA_DEPTH) {
    return "the schema is nested too deeply for the provider";
  }
  return null;
}

/** Asks once (with retries) and reads the answer against the schema.
 * Every failure is data; the price is recorded whenever the provider
 * answered, since a refused schema or a bad answer was still billed
 * where tokens are reported. */
export async function structured(o: AskOptions, s: Seams):
Promise<Structured> {
  const no = refuse(o, s);
  if (no) return { ok: false, why: no };
  const k = s.relay === undefined ? await s.key() : "";
  if (k === null) return { ok: false, why: "no key for the provider" };
  const url = `${API_BASE}/v1beta/interactions`;
  const t = await tryHard(s.http, { method: "POST",
    url: s.relay === undefined ? url : viaRelay(s.relay, url),
    headers: { ...(k ? { "x-goog-api-key": k } : {}),
      "Content-Type": "application/json" },
    body: askBody(o), ...(s.signal ? { signal: s.signal } : {}) },
  s.retry ?? DEFAULT_RETRY, s.sleep, s.random)
    .catch((e: Error) => e);
  if (t instanceof Error) return { ok: false, why: t.message };
  return finish(o, t.reply, t.attempts, t.waitedMs);
}

function finish(o: AskOptions, r: { status: number; text: string },
  attempts: number, waited: number): Structured {
  const row = rowFor(o.model)!;
  if (r.status !== 200) return { ok: false,
    why: `the provider refused (${r.status}) after ${attempts} `
      + `${attempts === 1 ? "try" : "tries"}: ${r.text.slice(0, 200)}` };
  let body: unknown;
  try { body = JSON.parse(r.text); } catch { body = undefined; }
  const u: Usage | undefined = usageOf(body) ?? undefined;
  const price = priceRecord(o.model, row, u, attempts, waited);
  const text = textOf(body);
  if (!text) return { ok: false, why: "the answer had no text", price };
  if (!o.schema) return { ok: true, value: text, text, price };
  const v = readAs(text, o.schema);
  return v.ok ? { ok: true, value: v.value, text, price }
    : { ok: false, why: `the answer does not fit the schema: ${v.why}`,
      price };
}
