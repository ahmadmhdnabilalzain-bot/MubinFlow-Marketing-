// A Sync lip-sync call: create (POST https://api.sync.so/v2/generate,
// key in the `x-api-key` header, an `Idempotency-Key` header so a
// retry of the same action returns the original), poll (GET /v2/
// generate/{id}?wait=true&timeout=10, which holds at most 10 s and
// answers `Retry-After: 2`), then fetch the output URL without the
// key. Statuses read on 2026-12-11: PENDING, PROCESSING, COMPLETED,
// NO_OP (lip-synced nothing), FAILED, REJECTED. Error bodies carry
// `errorCode` and `message`; 402 is payment, 429 is
// `concurrency_limit_reached` with `retryAfterSeconds`. Whether a
// NO_OP, FAILED or REJECTED generation is billed: not found. The
// price is checked first (`sync-cost.ts`); the cost returned is the
// table's, from the output seconds the answer states.
import { keyRefused, providerWords, refuse, unknownCharge, scrub }
  from "./answer";
import { syncEstimate } from "./sync-cost";
import { syncPriceOf } from "./prices-sync";
import type { SyncRequest } from "./sync-request";
import type { CallContext, Failure, HttpResponse } from "./types";

const API = "https://api.sync.so/v2/generate";
const TERMINAL = ["COMPLETED", "NO_OP", "FAILED", "REJECTED"];
const MAX_POLLS = 120;
const dec = (b: Uint8Array) => new TextDecoder().decode(b);

type Gen = { id?: string; status?: string; error?: string;
  errorCode?: string; outputUrl?: string; outputDuration?: number };

function parse(res: HttpResponse): Gen | null {
  try { return JSON.parse(dec(res.body)) as Gen; } catch { return null; }
}

/** The provider's words for a refused call, with the key removed. */
export function syncWords(res: HttpResponse, key: string): string {
  const j = (parse(res) ?? {}) as Record<string, unknown>;
  const bits = [j.errorCode, j.message, j.suggestion]
    .filter((x) => typeof x === "string");
  const retry = typeof j.retryAfterSeconds === "number"
    ? ` (try again in ${j.retryAfterSeconds} s)` : "";
  return scrub(`sync HTTP ${res.status}${bits.length ? ": " : ""}`
    + bits.join(" - ") + retry, key);
}

function refused(res: HttpResponse, c: CallContext): Failure {
  if (res.status === 401 || res.status === 403) {
    return keyRefused("sync", "");
  }
  const words = syncWords(res, c.key);
  return res.status === 402 ? providerWords(words
    + " (payment: open Sync's billing page)") : providerWords(words);
}

/** Starts one generation; the answer holds its id. */
export async function syncCreate(c: CallContext, r: SyncRequest):
Promise<{ ok: true; id: string } | Failure> {
  const o = r.occlusionDetection, ad = r.autoDetectSpeaker;
  const options = { ...(r.syncMode ? { sync_mode: r.syncMode } : {}),
    ...(r.temperature !== undefined ? { temperature: r.temperature }
      : {}),
    ...(o !== undefined ? { occlusion_detection_enabled: o } : {}),
    ...(r.reasoning !== undefined ? { reasoning_enabled: r.reasoning }
      : {}),
    ...(ad !== undefined ? { active_speaker_detection:
      { auto_detect: ad } } : {}) };
  const body = { model: r.model, input: [{ type: "video", ...r.video },
    { type: "audio", ...r.audio }], options,
  ...(r.outputFileName ? { outputFileName: r.outputFileName } : {}),
  ...(r.webhookUrl ? { webhookUrl: r.webhookUrl } : {}) };
  let res: HttpResponse;
  try {
    res = await c.http({ method: "POST", url: API, body:
      JSON.stringify(body), headers: { "x-api-key": c.key,
      "content-type": "application/json",
      "idempotency-key": r.idempotencyKey } });
  } catch {
    return unknownCharge("sync: the call went out and no answer came; "
      + "whether money was taken is not known; the same idempotency "
      + `key "${r.idempotencyKey}" with the same request returns the `
      + "original generation");
  }
  const g = res.status === 200 || res.status === 201 ? parse(res) : null;
  if (!g) return res.status === 200 || res.status === 201
    ? providerWords("sync: the answer was not JSON") : refused(res, c);
  return g.id ? { ok: true, id: g.id }
    : providerWords("sync: the answer named no generation");
}

/** Reads one generation until it ends, or gives up after the polls. */
export async function syncPoll(c: CallContext, id: string,
  polls = MAX_POLLS): Promise<Gen | Failure> {
  for (let i = 0; i < polls; i++) {
    let res: HttpResponse;
    try {
      res = await c.http({ method: "GET", headers: { "x-api-key": c.key },
        url: `${API}/${encodeURIComponent(id)}?wait=true&timeout=10` });
    } catch {
      return unknownCharge(`sync: reading generation ${id} got no `
        + "answer; it may still be running and billed");
    }
    if (res.status < 200 || res.status > 299) return refused(res, c);
    const g = parse(res);
    if (!g) return providerWords("sync: the answer was not JSON");
    if (g.status && TERMINAL.includes(g.status)) return g;
    await c.sleep(2000);
  }
  return unknownCharge(`sync: generation ${id} did not end in time`);
}

/** The whole run: price check, create, poll, fetch the file. */
export async function syncLipsync(c: CallContext, input: unknown,
  o: { today: string; maxMicros: number }): Promise<Done | Failure> {
  const q = syncEstimate(input, o);
  if (!("quote" in q)) return q;
  const made = await syncCreate(c, q.request);
  if (!made.ok) return made;
  const g = await syncPoll(c, made.id);
  if ("ok" in g) return g;
  return finish(c, g, q.request, made.id);
}

type Done = { ok: true; bytes: Uint8Array; cost: number; id: string;
  outputSeconds: number };

async function finish(c: CallContext, g: Gen, r: SyncRequest,
  id: string): Promise<Done | Failure> {
  const why = g.error ? `${g.errorCode ?? ""} ${g.error}`.trim() : "";
  if (g.status !== "COMPLETED" || !g.outputUrl) return providerWords(
    `sync: generation ${id} ended ${g.status}${why ? `: ${why}` : ""}; `
    + "whether it was billed is not found");
  if (!g.outputUrl.startsWith("https://")) return refuse(
    "sync: the output address is not https, refused");
  const secs = g.outputDuration ?? 0;
  const cost = secs > 0 ? syncPriceOf(`frame:${r.model}`,
    Math.ceil(secs * r.fps - 1e-9)) : 0;
  try {
    const f = await c.http({ method: "GET", url: g.outputUrl,
      headers: {} });
    if (f.status !== 200) return { ok: false as const,
      code: "render-refused" as const,
      message: `sync: the finished file could not be fetched (HTTP `
        + `${f.status}); the generation ${id} was made`,
      charged: { cost, costBasis: "by table" } };
    return { ok: true, bytes: f.body, cost, id,
      outputSeconds: secs };
  } catch {
    return { ok: false, code: "render-refused", message: "sync: the "
      + `finished file could not be fetched; generation ${id} was made`,
    charged: { cost, costBasis: "by table" } };
  }
}
