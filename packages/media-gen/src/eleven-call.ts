// One ElevenLabs call of any method and body, with the same refusals
// as `eleven-common.ts` (a refused key named by secret, the provider's
// own words, a call that went out and got no answer, an answer that is
// not what was asked for), and a multipart body written by hand. Read
// on 2026-12-10 from https://elevenlabs.io/docs/api-reference/
// audio-isolation/convert.md (multipart/form-data, `audio` file),
// /speech-to-speech/convert.md and /dubbing/create-project.md. The key
// goes in the `xi-api-key` header, and only to api.elevenlabs.io.
import { limited } from "./ask-limit";
import {
  errorWords, keyRefused, providerWords, notSent, unknownCharge,
} from "./answer";
import { ELEVEN_BASE } from "./eleven-common";
import type { CallContext, Failure, HttpResponse, Meter } from "./types";

export type Answer = { ok: true; res: HttpResponse };
export type Part = { name: string; value: string }
  | { name: string; bytes: Uint8Array; filename: string; mime: string };

/** A multipart body and the content type that names its boundary. */
export function multipart(parts: Part[]):
{ bytes: Uint8Array; type: string } {
  const edge = `----mf${Math.random().toString(36).slice(2)}`;
  const enc = (s: string) => new TextEncoder().encode(s);
  const out: Uint8Array[] = [];
  for (const p of parts) {
    const file = "bytes" in p ? `; filename="${
      p.filename.replace(/["\r\n]/g, "_")}"` : "";
    const head = `--${edge}\r\nContent-Disposition: form-data; name="${
      p.name}"${file}\r\n${"bytes" in p ? `Content-Type: ${p.mime}\r\n`
      : ""}\r\n`;
    out.push(enc(head), "bytes" in p ? p.bytes : enc(p.value), enc("\r\n"));
  }
  out.push(enc(`--${edge}--\r\n`));
  const bytes = new Uint8Array(out.reduce((n, b) => n + b.length, 0));
  let at = 0;
  for (const b of out) { bytes.set(b, at); at += b.length; }
  return { bytes, type: `multipart/form-data; boundary=${edge}` };
}

export type Send = { method: "GET" | "POST"; path: string;
  json?: object; form?: Part[]; meter?: Meter };

/** Sends one call; the answer is any 2xx, else a refusal as data. */
export async function elevenSend(c: CallContext, s: Send):
Promise<Answer | Failure> {
  const headers: Record<string, string> = { "xi-api-key": c.key };
  let req: { body?: string; bytes?: Uint8Array } = {};
  if (s.json) {
    headers["content-type"] = "application/json";
    req = { body: JSON.stringify(s.json) };
  } else if (s.form) {
    const m = multipart(s.form);
    headers["content-type"] = m.type;
    req = { bytes: m.bytes };
  }
  const send = () => answered(c, s, headers, req);
  // a read buys nothing
  if (s.method !== "POST") return send();
  return limited({ jobs: c.jobs, client: c.client, work: c.work,
    url: s.path, body: s.json ?? s.form }, send, (why): Failure => ({
    ok: false, code: "render-refused", message: `elevenlabs: ${why}` }));
}

async function answered(c: CallContext, s: Send,
  headers: Record<string, string>,
  req: { body?: string; bytes?: Uint8Array }): Promise<Answer | Failure> {
  let res: HttpResponse;
  try {
    res = await c.http({ method: s.method, headers, ...req,
      ...(s.meter ? { meter: s.meter } : {}),
      url: `${ELEVEN_BASE}${s.path}` });
  } catch (e) {
    return notSent("elevenlabs", e)
      ?? unknownCharge("elevenlabs: the call went out and no answer "
      + "came; whether money was taken is not known");
  }
  if (res.status === 401 || res.status === 403) {
    return keyRefused("elevenlabs", "the elevenlabs key");
  }
  if (res.status < 200 || res.status > 299) {
    return providerWords(`elevenlabs ${errorWords(res, c.key)}`);
  }
  return { ok: true, res };
}

/** The answer must be audio. */
export function asAudio(res: HttpResponse): Failure | null {
  const type = res.headers["content-type"] ?? "";
  return type.startsWith("audio/") || type.startsWith("application/octet")
    ? null : providerWords("elevenlabs: the answer was not audio");
}

/** The JSON object of an answer, or a refusal. */
export function asJson(res: HttpResponse):
{ ok: true; json: Record<string, any> } | Failure {
  try {
    const j = JSON.parse(new TextDecoder().decode(res.body));
    if (j && typeof j === "object") return { ok: true, json: j };
  } catch { /* not JSON */ }
  return providerWords("elevenlabs: the answer was not JSON");
}
