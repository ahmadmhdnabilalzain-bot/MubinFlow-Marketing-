// What a paid call is: which provider and model a request is for,
// what it will cost (before it is sent) and what it did cost (from the
// answer). Pure: no file and no network. Prices come from
// usage-prices.json, which `tools/gen-usage-prices.mjs` writes from
// the price tables of packages/media-gen (the one place they are kept).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GOOGLE_HOSTS } from "./gemini-door.mjs";
import {
  VENDOR_HOSTS, vendorActual, vendorEstimate, vendorRow,
} from "./usage-vendors.mjs";
import {
  anthropicActual, anthropicBatchActual, anthropicBatchSubmitted,
  anthropicEstimate, BATCH_CREATE, BATCH_RESULTS,
} from "./usage-anthropic.mjs";
import {
  interactionAnswer, interactionImage, interactionIn, interactionModel,
  isInteractionsCreate, tableModel,
} from "./usage-interactions.mjs";
import { nb3Tokens }
  from "../../packages/media-gen/src/nb3-rule.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PRICE_FILE = "tools/lib/usage-prices.json";
const PRICES = JSON.parse(fs.readFileSync(
  path.join(HERE, "usage-prices.json"), "utf8")).rows;

/** The paid hosts, by provider. Anything else is not metered. */
export const PAID_HOSTS = {
  ...Object.fromEntries(GOOGLE_HOSTS.map((h) => [h, "google"])),
  "api.elevenlabs.io": "elevenlabs",
  "queue.fal.run": "fal", "queue.falrun.com": "fal", "fal.run": "fal",
  "api.higgsfield.ai": "higgsfield",
  "api.runpod.ai": "runpod", "api.runpod.io": "runpod",
  "rest.runpod.io": "runpod",
  "api.anthropic.com": "anthropic",
  ...VENDOR_HOSTS,
};
/** What a call with no price row is estimated at, in micros. */
export const FALLBACK_MICROS = {
  google: 50_000, elevenlabs: 500_000, fal: 1_000_000,
  higgsfield: 500_000, runpod: 10_000, anthropic: 400_000 };
const VENDOR_HOSTS_BY_NAME = { mailgun: 1, x: 1, scrapecreators: 1 };
const GOOGLE_PAID = new RegExp(":(generateContent|streamGenerateContent"
  + "|predict|predictLongRunning|embedContent|batchEmbedContents)$");
const ELEVEN_PAID = new RegExp("/(text-to-speech|text-to-dialogue|"
  + "sound-generation|music|speech-to-text|speech-to-speech|"
  + "audio-isolation|dubbing|text-to-voice|forced-alignment)");
const RUNPOD_FREE = /\/(cancel|status|health|stream|purge-queue)\b/;

export const IMAGE_TOKENS = { "1K": 1120, "2K": 1680, "4K": 3780,
  "8K": 11340 };
const DEFAULT_OUT_TOKENS = 2000;
/** The most a Gemini text call may write when the request sets no
 * `maxOutputTokens`: thinking counts in it. The cap is held against
 * this, never against the 2000 a typical answer is guessed at. */
export const MAX_OUT_TOKENS = 65_536;
const IMAGE_PART_TOKENS = 1120;

export const priceRow = (key) => PRICES[key] ?? null;
const hasRows = (m) => Object.keys(PRICES).some((k) =>
  k.startsWith(`google/${m}:`));
/** The model's name in the price table (an alias maps to its row). */
export const rowModel = (m) => tableModel(m, hasRows);
const usd = (micros) => Math.ceil(micros - 1e-9) / 1e6;
export { usd };

/** The request as the meter reads it: the host's provider, the path,
 * and the body as text and as JSON (null when it is not JSON). */
export function readRequest(url, method, body, meter) {
  const u = new URL(url);
  const provider = PAID_HOSTS[u.hostname];
  if (!provider) return null;
  const bytes = body == null ? 0 : typeof body === "string"
    ? Buffer.byteLength(body) : (body.byteLength ?? 0);
  let json = null;
  if (typeof body === "string") {
    try { json = JSON.parse(body); } catch { json = null; }
  }
  return { provider, method: method.toUpperCase(), path: u.pathname,
    json, bytes, ...(meter ? { meter } : {}) };
}

/** Whether the request spends money, by the provider's own routes. */
const ENDS_ONLY =
  /^\s*mutation\b[^{]*\{\s*podTerminate\s*\([^()]*\)\s*\}\s*$/;

export function isPaid(r) {
  if (r.provider in { mailgun: 1, x: 1, scrapecreators: 1 }) {
    return vendorRow(r) !== null;
  }
  if (r.provider === "anthropic") {
    return r.method === "POST" ? r.path === "/v1/messages"
      || BATCH_CREATE.test(r.path)
      : r.method === "GET" && BATCH_RESULTS.test(r.path);
  }
  if (r.method !== "POST") return false;
  switch (r.provider) {
    case "google": return isInteractionsCreate(r)
      || (GOOGLE_PAID.test(r.path) && !/\/upload\//.test(r.path));
    case "elevenlabs": return ELEVEN_PAID.test(r.path);
    case "higgsfield": return !/\/(cancel|estimate)\b/.test(r.path);
    case "runpod": return r.path.includes("graphql")
      // ending a machine costs nothing and must never be refused
      ? JSON.stringify(r.json ?? "").includes("mutation")
        && !ENDS_ONLY.test(r.json?.query ?? "")
      : !RUNPOD_FREE.test(r.path);
    default: return true;
  }
}

/** The model a request names. */
export function modelOf(r) {
  if (r.provider === "anthropic") {
    if (BATCH_CREATE.test(r.path)) {
      return r.json?.requests?.[0]?.params?.model ?? "unknown";
    }
    return BATCH_RESULTS.test(r.path) ? "batch" : r.json?.model ?? "unknown";
  }
  if (r.provider === "google") {
    if (isInteractionsCreate(r)) return interactionModel(r);
    return /\/models\/([^/:]+)/.exec(r.path)?.[1] ?? "unknown";
  }
  if (r.provider === "elevenlabs") {
    if (/speech-to-text/.test(r.path)) return "scribe_v3";
    if (isDub(r)) return r.meter?.model ?? "dubbing_v2";
    return r.json?.model_id ?? r.path.split("/").filter(Boolean)[1]
      ?? "unknown";
  }
  if (r.provider in VENDOR_HOSTS_BY_NAME) return r.provider;
  const parts = r.path.split("/").filter(Boolean);
  if (r.provider === "runpod") return parts.slice(-2, -1)[0] ?? "runpod";
  return parts.join("/").replace(/\/requests\/.*$/, "") || "unknown";
}

function parts(r) {
  return (r.json?.contents ?? []).flatMap((c) => c.parts ?? [])
    .concat(r.json?.system_instruction?.parts ?? []);
}

function googleInTokens(r) {
  if (isInteractionsCreate(r)) return interactionIn(r.json);
  let n = 0;
  for (const p of parts(r)) {
    if (typeof p.text === "string") n += Math.ceil(p.text.length / 4);
    const d = p.inline_data ?? p.inlineData;
    if (d) {
      const mime = d.mime_type ?? d.mimeType ?? "";
      n += mime.startsWith("image/") ? IMAGE_PART_TOKENS
        : Math.ceil((d.data?.length ?? 0) * 0.75 / 250);
    }
  }
  return n;
}

function googleOut(r, model) {
  const cfg = r.json?.generationConfig ?? {};
  if (model.includes("nano-banana") || model.includes("image")) {
    const { size, images } = isInteractionsCreate(r)
      ? interactionImage(r.json) : { size: cfg.imageConfig?.imageSize
        ?? "1K", images: cfg.candidateCount ?? 1 };
    return { image: (IMAGE_TOKENS[size] ?? IMAGE_TOKENS["1K"]) * images,
      text: 500, worst: 500, images };
  }
  return { image: 0, text: cfg.maxOutputTokens ?? DEFAULT_OUT_TOKENS,
    worst: cfg.maxOutputTokens ?? MAX_OUT_TOKENS, images: 0 };
}

function googleEstimate(r, name) {
  const model = rowModel(name);
  const rows = [`google/${model}:in`];
  const t = googleInTokens(r);
  const o = googleOut(r, model);
  const outText = priceRow(`google/${model}:out`)
    ? `google/${model}:out` : `google/${model}:out-text`;
  rows.push(outText);
  if (o.image) rows.push(`google/${model}:out-image`);
  const known = rows.every((k) => priceRow(k));
  if (!known) return { micros: null, units: { tokensIn: t,
    tokensOut: o.text + o.image }, rows: [], basis: "no-row" };
  const micros = t * priceRow(rows[0]).micros
    + o.text * priceRow(outText).micros
    + (o.image ? o.image * priceRow(`google/${model}:out-image`).micros
      : 0);
  // the worst case: the whole prompt, then the output limit, thinking
  // included (Google goes on writing after the relay gives up)
  const worstMicros = t * priceRow(rows[0]).micros
    + o.worst * priceRow(outText).micros
    + (o.image ? o.image * priceRow(`google/${model}:out-image`).micros
      : 0);
  return { micros, worstMicros, units: { tokensIn: t,
    tokensOut: o.text + o.image, images: o.images }, rows,
  basis: "estimate" };
}

const minutes = (ms) => Math.max(ms / 60000, 1);

/** Scribe speech-to-text (LEDGER 4ou): priced by the second of audio.
 * The file's length is not in the request, so it is held at the worst
 * case (a 32 kbps file); the answer's own `audio_duration_secs` gives
 * the price paid. */
function scribeEstimate(r) {
  const row = "elevenlabs/scribe_v3";
  const p = priceRow(row);
  if (!p) return { micros: null, units: {}, rows: [], basis: "no-row" };
  const secs = r.bytes / 16000;
  return { micros: p.micros * secs, worstMicros: p.micros * r.bytes / 4000,
    units: { seconds: secs }, rows: [row], basis: "estimate" };
}

const isDub = (r) => /\/dubbing\//.test(r.path);

/** Dubbing is by the minute of the film and the language. The request
 * holds neither, so the caller says them: `languages` is what this call
 * buys (the first one is in the project's charge). */
function dubEstimate(r, model) {
  const row = `elevenlabs/${model}`;
  const p = priceRow(row);
  if (!p) return { micros: null, units: {}, rows: [], basis: "no-row" };
  const seconds = r.meter?.seconds ?? 60;
  const languages = r.meter?.languages ?? 1;
  return { micros: p.micros * Math.ceil(seconds / 60) * languages,
    units: { seconds, languages }, rows: [row], basis: "estimate" };
}

function elevenEstimate(r, model) {
  if (/speech-to-text/.test(r.path)) return scribeEstimate(r);
  if (isDub(r)) return dubEstimate(r, model);
  const j = r.json ?? {};
  if (typeof j.text === "string") {
    const row = `elevenlabs/${model}`;
    const rate = priceRow(row)?.micros;
    return { micros: (rate ?? priceRow("elevenlabs/eleven_v4").micros)
      * j.text.length, units: { characters: j.text.length },
    rows: rate === undefined ? [] : [row],
    basis: rate === undefined ? "no-row" : "estimate" };
  }
  const music = /music/.test(r.path);
  const row = music ? "elevenlabs/music"
    : "elevenlabs/eleven_text_to_sound_v3";
  const secs = music ? (j.music_length_ms ?? 60000) / 1000
    : (j.duration_seconds ?? 60);
  return { micros: priceRow(row).micros * minutes(secs * 1000),
    units: { seconds: secs }, rows: [row], basis: "estimate" };
}

const secondsOf = (j, dflt) => {
  const d = parseFloat(String(j?.duration ?? j?.duration_seconds ?? ""));
  return Number.isFinite(d) && d > 0 ? d : dflt;
};

function perUnitEstimate(r, row, dflt) {
  const p = priceRow(row);
  if (!p) return { micros: null, units: {}, rows: [], basis: "no-row" };
  // the number asked is priced, not one
  const asked = Number(r.json?.num_images ?? r.json?.batch_size) || 1;
  const n = p.unit === "second" ? secondsOf(r.json, dflt) : asked;
  return { micros: p.micros * n, units: p.unit === "second"
    ? { seconds: n } : { images: n }, rows: [row],
  basis: p.floor ? "floor" : "estimate" };
}

/** Scribe v2 on fal (tools/lib/fal-scribe.mjs): priced by the second of
 * audio; the sound goes in as a data URI of a 32 kbps mp3 (4000 bytes a
 * second), so its length gives the seconds. Keyterms add 30%. */
function falScribeEstimate(r, row) {
  const p = priceRow(row);
  if (!p) return { micros: null, units: {}, rows: [], basis: "no-row" };
  const uri = String(r.json?.audio_url ?? "");
  const secs = uri.startsWith("data:")
    ? Math.ceil(uri.length * 0.75 / 4000) : 300;
  const more = r.json?.keyterms?.length ? 1.3 : 1;
  return { micros: p.micros * secs * more, units: { seconds: secs },
    rows: [row], basis: "estimate" };
}

/** Speech and dubbing on fal (packages/media-gen fal-speech.ts): speech
 * by the character of the body's text; a dub by the second of film. The
 * body holds the film as a data address, so its seconds are not known
 * here: the caller says them, else the 30 s the media path takes is filed
 * (a figure, never "unknown"). */
function falVoiceEstimate(r, model) {
  const row = `fal/${model}`;
  const p = priceRow(row);
  if (!p) return { micros: null, units: {}, rows: [], basis: "no-row" };
  if (/dubbing/.test(model)) {
    const secs = r.meter?.seconds ?? 30;
    return { micros: p.micros * secs, units: { seconds: secs },
      rows: [row], basis: "estimate" };
  }
  const n = String(r.json?.text ?? "").length;
  return { micros: p.micros * n, units: { characters: n },
    rows: [row], basis: "estimate" };
}

/** Nano Banana 3 by the planner's own rule (media-gen nb3-rule): image
 * tokens by size, the text allowance, the prompt and pictures sent in. */
function nb3Estimate(j, model) {
  const t = nb3Tokens(model, j);
  const rows = ["out-image", "out-text", "in"].map((k) =>
    `fal/google/nano-banana-3:${k}`);
  if (!t || rows.some((r) => !priceRow(r))) return { micros: null,
    units: {}, rows: [], basis: "no-row" };
  const micros = [t.out, t.text, t.input].reduce((sum, n, i) =>
    sum + n * priceRow(rows[i]).micros, 0);
  return { micros, units: { images: t.out, tokensIn: t.input,
    tokensOut: t.text }, rows, basis: "estimate" };
}

/** A fal call: the endpoint names the model; film is by the second
 * (Happy Wan at the body's tier, 1080p if none), a picture by the
 * image tokens of the size asked and the number asked. */
function falEstimate(r, model) {
  const j = r.json ?? {};
  if (/speech-to-text/.test(model)) {
    return falScribeEstimate(r, `fal/${model}`);
  }
  if (/^fal-ai\/elevenlabs\/(tts|dubbing)/.test(model)) {
    return falVoiceEstimate(r, model);
  }
  if (/^meta\/muse-video-2\//.test(model)) {
    return perUnitEstimate(r, "fal/muse-video-2:second", 5);
  }
  if (/^alibaba\/happy-wan\//.test(model)) {
    return perUnitEstimate(r, `fal/alibaba/happy-wan:${
      j.resolution ?? "1080p"}`, 5);
  }
  // only 3.1 has rows; another Flux, or a size with none, is "no-row"
  if (model.startsWith("blackforestlabs/flux-3.1/")) {
    return perUnitEstimate(r, `fal/blackforestlabs/flux-3.1:${
      j.resolution ?? "1k"}`, 1);
  }
  if (/^meta\/muse-image-2/.test(model)) {
    const row = "fal/meta/muse-image-2:image";
    const n = Number(j.num_images) || 1;
    if (!priceRow(row)) return perUnitEstimate(r, row, 1);
    return { micros: priceRow(row).micros * n, units: { images: n },
      rows: [row], basis: "estimate" };
  }
  if (/^google\/nano-banana-3/.test(model)) return nb3Estimate(j, model);
  return perUnitEstimate(r, `fal/${model}`, 5);
}

function runpodEstimate(r) {
  const row = "runpod/serverless:gpu-24gb-pro-second";
  const ms = r.json?.policy?.executionTimeout;
  const secs = typeof ms === "number" ? ms / 1000 : 120;
  if (r.path.includes("/run")) {
    return { micros: priceRow(row).micros * secs, units: { seconds: secs },
      rows: [row], basis: "estimate" };
  }
  return { micros: null, units: {}, rows: [], basis: "no-row" };
}

/** What a paid request will cost, before it is sent: { micros | null,
 * units, rows (the price rows used), basis, model }. */
export function estimateCall(r) {
  const model = modelOf(r);
  let e;
  if (r.provider === "google") e = googleEstimate(r, model);
  else if (r.provider === "elevenlabs") e = elevenEstimate(r, model);
  else if (r.provider === "fal") e = falEstimate(r, model);
  else if (r.provider === "anthropic") {
    e = anthropicEstimate(r, model, priceRow);
  } else if (r.provider in VENDOR_HOSTS_BY_NAME) {
    e = vendorEstimate(r, priceRow);
  }
  else if (r.provider === "higgsfield") {
    e = perUnitEstimate(r, `higgsfield/${model}`, 5);
  } else e = runpodEstimate(r);
  return { ...e, model };
}

/** The number to hold a cap against: the worst case (the whole
 * prompt and the output limit), else the estimate, else the provider's
 * fallback when no price row is known (a call is never held at 0). */
export function capMicros(e, provider) {
  return e.worstMicros ?? e.micros ?? FALLBACK_MICROS[provider];
}

function googleActual(r, e, j) {
  const u = j?.usageMetadata;
  if (!u) return null;
  const model = rowModel(e.model);
  const image = (u.candidatesTokensDetails ?? [])
    .filter((d) => d.modality === "IMAGE")
    .reduce((a, d) => a + (d.tokenCount ?? 0), 0);
  const outAll = (u.candidatesTokenCount ?? 0) + (u.thoughtsTokenCount ?? 0);
  // tool-use prompt tokens (search, fetch) are input tokens
  const promptAll = (u.promptTokenCount ?? 0)
    + (u.toolUsePromptTokenCount ?? 0);
  const inRow = priceRow(`google/${model}:in`);
  const outRow = priceRow(`google/${model}:out`)
    ?? priceRow(`google/${model}:out-text`);
  if (!inRow || !outRow) return { units: { tokensIn: promptAll,
    tokensOut: outAll }, micros: null };
  const imgRow = priceRow(`google/${model}:out-image`);
  // tokens read from the cache are priced at the cached row, when the
  // table holds one; the rest of the prompt at the input row
  const cacheRow = priceRow(`google/${model}:cached`);
  const seen = Math.min(u.cachedContentTokenCount ?? 0, promptAll);
  const cached = cacheRow ? seen : 0;
  const micros = (promptAll - cached) * inRow.micros
    + cached * (cacheRow?.micros ?? 0) + (outAll - image) * outRow.micros
    + (imgRow ? image * imgRow.micros : 0);
  return { micros, units: { tokensIn: promptAll, tokensOut: outAll,
    ...(seen ? { cachedTokens: seen } : {}),
    ...(image ? { imageTokens: image } : {}) },
  rows: [...e.rows, ...(cached ? [`google/${model}:cached`] : [])] };
}

function parseJson(buf) {
  try { return JSON.parse(Buffer.from(buf).toString("utf8")); } catch {
    return null;
  }
}

/** What an answered call did: { micros | null, units, requestId }.
 * `body` is the answer's bytes; `headers` is a lower-case map. */
export function readAnswer(r, e, status, headers, body) {
  const ok = status >= 200 && status < 300;
  const isJson = (headers["content-type"] ?? "").includes("json");
  const j = ok && isJson ? parseJson(body) : null;
  const requestId = headers["x-request-id"] ?? headers["request-id"]
    ?? j?.responseId ?? j?.request_id ?? j?.id ?? null;
  if (!ok) return { micros: null, units: e.units, requestId };
  const read = vendorActual(r, e, j);
  if (read) return { ...read, requestId };
  if (r.provider === "google") {
    const a = isInteractionsCreate(r)
      ? interactionAnswer(e, j, priceRow, rowModel)
      : googleActual(r, e, j);
    return { ...(a ?? { micros: null, units: e.units }), requestId };
  }
  if (r.provider === "anthropic") {
    const a = BATCH_RESULTS.test(r.path)
      ? anthropicBatchActual(Buffer.from(body).toString("utf8"), priceRow)
      : BATCH_CREATE.test(r.path) ? anthropicBatchSubmitted(j)
        : anthropicActual(e, j, priceRow);
    return { ...(a ?? { micros: null, units: e.units }), requestId };
  }
  if (r.provider === "elevenlabs") {
    const secs = j?.audio_duration_secs;
    const scribe = priceRow("elevenlabs/scribe_v3");
    if (/speech-to-text/.test(r.path) && typeof secs === "number"
      && scribe) {
      return { micros: scribe.micros * secs, units: { seconds: secs },
        requestId };
    }
    const c = Number(headers["character-cost"]);
    const rate = priceRow(`elevenlabs/${e.model}`)?.micros;
    if (Number.isFinite(c) && c > 0 && rate !== undefined) {
      return { micros: c * rate, units: { characters: c }, requestId };
    }
  }
  return { micros: e.basis === "no-row" ? null : e.micros,
    units: e.units, requestId };
}
