// Describing a film that is not ours, for the study of rivals. It
// fetches nothing itself and judges no source's terms: the host
// hands it a file it holds lawfully, or a public address the
// provider's own page accepts. Nothing about how many saw it.
import { MarketingFileRef } from "@payroll/contract";
import { marketingRefuse } from "@payroll/marketing/marketing";
import { parseRecord, type FilmRecord } from "./describe";
import { DESCRIBE_PROMPT } from "./prompt";
import { probe, sniff } from "./probe";
import type { AvConfig, Code, Refusal, sender } from "./send";

/** The only address form the provider's page shows: a public film. */
const WATCH_URL = /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{6,20}$/;

export type Source = { file: string }
  | { url: string; lengthMs: number };
export type Study = { ok: true; record: FilmRecord; costMicros: number;
  model: string } | Refusal;

/** `describe(client, source)` over the shared sender. */
export function describer(c: AvConfig, s: ReturnType<typeof sender>) {
  async function film(client: string, src: Source) {
    if ("url" in src) {
      const ok = WATCH_URL.test(src.url) && src.lengthMs > 0;
      return ok ? { film: { kind: "youtube" as const, url: src.url },
        lengthMs: src.lengthMs, name: src.url } : null;
    }
    if (!MarketingFileRef.safeParse(src.file).success) return null;
    const f = await c.files.read(client, src.file);
    if (!f.ok) return f.code === "not-found" || f.code === "client-mismatch"
      ? marketingRefuse<Code>(f.code, f.message) : null;
    const mime = sniff(f.bytes);
    const p = mime ? await probe(f.bytes, c.ffprobe) : null;
    return mime && p ? { film: { kind: "bytes" as const, bytes: f.bytes,
      mime }, lengthMs: p.lengthMs, name: src.file } : null;
  }

  return async function describe(client: string, src: Source):
  Promise<Study> {
    const bad = await s.gates(client);
    if (bad) return bad;
    const f = await film(client, src);
    if (!f) return marketingRefuse("invalid-input",
      "not a film this study accepts: a stored film, or a public address");
    if ("ok" in f) return f;
    const r = await s.send(client, f.name, f.film, f.lengthMs,
      DESCRIBE_PROMPT, "describe");
    if ("ok" in r) return r;
    if ("failed" in r) return marketingRefuse("not-connected", r.failed);
    const record = parseRecord(r.text, r.lengthMs);
    return record ? { ok: true, record, costMicros: r.costMicros,
      model: r.model } : marketingRefuse("invalid-input",
      "the reply was not in the asked shape; no record");
  };
}
