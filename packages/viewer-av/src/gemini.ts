// The Gemini adapter: hands a film over (inline when small, else the
// Files API, deleted after), asks one question set, returns the text.
// Pages and date at the top of `source.ts`. Every failure is data.
import {
  API_BASE, FILE_MAX_BYTES, INLINE_MAX_BYTES,
} from "./source";
import type { Http } from "./http";
import { viaRelay } from "./relay";

export type Film =
  | { kind: "bytes"; bytes: Uint8Array; mime: string }
  | { kind: "youtube"; url: string };
export type Usage = { inTok: number; outTok: number };
export type Said = { ok: true; text: string; usage?: Usage }
  | { ok: false; why: string };
/** What the provider is asked to do besides answer: how long it may
 * think and the most it may write (thinking counts as output). */
export type Limits = { thinking: string; maxOut: number };
export const DEFAULT_LIMITS: Limits = { thinking: "medium", maxOut: 8192 };

const WAIT_MS = 5000;
const WAIT_TURNS = 60;

function json(t: string): unknown {
  try { return JSON.parse(t); } catch { return undefined; }
}

/** What the model said, from `steps[].content[].text`: the shape the
 * page shows. Anything else is no answer. */
export function textOf(body: unknown): string | null {
  const steps = (body as { steps?: unknown })?.steps;
  if (!Array.isArray(steps)) return null;
  const out: string[] = [];
  for (const s of steps) {
    const c = (s as { content?: unknown })?.content;
    if (!Array.isArray(c)) continue;
    for (const p of c) {
      const t = (p as { text?: unknown })?.text;
      if (typeof t === "string") out.push(t);
    }
  }
  return out.length ? out.join("\n") : null;
}

/** Tokens the answer reports (`usage`): input, and output with the
 * thinking tokens, which bill as output. Null when not reported. */
export function usageOf(body: unknown): Usage | null {
  const u = (body as { usage?: Record<string, unknown> })?.usage;
  const n = (k: string) => typeof u?.[k] === "number"
    ? u[k] as number : 0;
  if (!u || typeof u.total_input_tokens !== "number") return null;
  return { inTok: n("total_input_tokens"),
    outTok: n("total_output_tokens") + n("total_thought_tokens")
      + n("total_tool_use_tokens") };
}

export type Gemini = {
  say(film: Film, model: string, prompt: string, signal?: AbortSignal,
    limits?: Limits): Promise<Said>;
};

/** The adapter over an HTTP seam and a key opener (the key is read
 * for each call, never kept). */
export function gemini(h0: Http, key: () => Promise<string | null>,
  sleep: (ms: number) => Promise<void> =
  (ms) => new Promise((r) => setTimeout(r, ms)),
  inlineMax: number = INLINE_MAX_BYTES, relay?: string): Gemini {
  // With a relay every address goes to it, and no key is read or sent
  // here: the relay supplies the key header.
  const h: Http = relay === undefined ? h0
    : (r) => h0({ ...r, url: viaRelay(relay, r.url) });
  const head = (k: string) => (k ? { "x-goog-api-key": k } : {});

  async function upload(k: string, f: Film & { kind: "bytes" },
    signal?: AbortSignal): Promise<{ uri: string; name: string } | string> {
    const n = f.bytes.length;
    const s = await h({ method: "POST", url: `${API_BASE}/upload/v1beta/files`,
      headers: { ...head(k), "X-Goog-Upload-Protocol": "resumable",
        "X-Goog-Upload-Command": "start",
        "X-Goog-Upload-Header-Content-Length": String(n),
        "X-Goog-Upload-Header-Content-Type": f.mime,
        "Content-Type": "application/json" },
      body: JSON.stringify({ file: { display_name: "film" } }),
      ...(signal ? { signal } : {}) });
    const to = s.headers["x-goog-upload-url"];
    if (s.status !== 200 || !to) return `upload refused (${s.status})`;
    const u = await h({ method: "POST", url: to, headers: {
      "Content-Length": String(n), "X-Goog-Upload-Offset": "0",
      "X-Goog-Upload-Command": "upload, finalize" }, body: f.bytes,
    ...(signal ? { signal } : {}) });
    const file = (json(u.text) as { file?: { uri?: unknown;
      name?: unknown } })?.file;
    if (u.status !== 200 || typeof file?.uri !== "string"
      || typeof file.name !== "string") return "upload gave no file";
    return { uri: file.uri, name: file.name };
  }

  async function ready(k: string, name: string, signal?: AbortSignal):
  Promise<string | null> {
    for (let i = 0; i < WAIT_TURNS; i++) {
      const r = await h({ method: "GET", url: `${API_BASE}/v1beta/${name}`,
        headers: head(k), ...(signal ? { signal } : {}) });
      const st = (json(r.text) as { state?: unknown })?.state;
      if (st === "ACTIVE") return null;
      if (st === "FAILED") return "the provider could not process the file";
      await sleep(WAIT_MS);
    }
    return "the provider did not finish processing the file in time";
  }

  async function ask(k: string, part: object, model: string,
    prompt: string, signal?: AbortSignal, lim: Limits = DEFAULT_LIMITS):
  Promise<Said> {
    const r = await h({ method: "POST",
      url: `${API_BASE}/v1beta/interactions`,
      headers: { ...head(k), "Content-Type": "application/json" },
      body: JSON.stringify({ model, input: [part,
        { type: "text", text: prompt }],
      generation_config: { thinking_level: lim.thinking,
        max_output_tokens: lim.maxOut } }),
      ...(signal ? { signal } : {}) });
    if (r.status !== 200) return { ok: false,
      why: `the provider refused (${r.status}): ${r.text.slice(0, 200)}` };
    const body = json(r.text), t = textOf(body), u = usageOf(body);
    return t ? { ok: true, text: t, ...(u ? { usage: u } : {}) }
      : { ok: false, why: "the provider's answer had no text" };
  }

  async function say(film: Film, model: string, prompt: string,
    signal?: AbortSignal, lim?: Limits): Promise<Said> {
    const k = relay === undefined ? await key() : "";
    if (k === null) return { ok: false, why: "no key for the provider" };
    if (film.kind === "youtube") return ask(k,
      { type: "video", uri: film.url }, model, prompt, signal, lim);
    const n = film.bytes.length;
    if (n === 0 || n > FILE_MAX_BYTES) return { ok: false,
      why: "the file is empty or over the provider's file limit" };
    if (n <= Math.min(inlineMax, INLINE_MAX_BYTES)) {
      const data = Buffer.from(film.bytes).toString("base64");
      return ask(k, { type: "video", data, mime_type: film.mime },
        model, prompt, signal, lim);
    }
    const up = await upload(k, film, signal);
    if (typeof up === "string") return { ok: false, why: up };
    try {
      const bad = await ready(k, up.name, signal);
      if (bad) return { ok: false, why: bad };
      return await ask(k, { type: "video", uri: up.uri,
        mime_type: film.mime }, model, prompt, signal, lim);
    } finally {
      await h({ method: "DELETE", url: `${API_BASE}/v1beta/${up.name}`,
        headers: head(k) }).catch(() => undefined);
    }
  }
  return { say };
}
