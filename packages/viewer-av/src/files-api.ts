// The Files API steps, shared by every route that sends a film over
// the inline limit. Read on 2026-12-11 from Google's own pages
// (they now sit at aistudio.google.com/docs/files and
// aistudio.google.com/api-reference/files; the ai.google.dev
// addresses redirect there):
//   start:    POST {base}/upload/v1beta/files, headers
//             X-Goog-Upload-Protocol: resumable, -Command: start,
//             -Header-Content-Length, -Header-Content-Type; the
//             upload address comes back in x-goog-upload-url.
//   finalise: POST to that address with X-Goog-Upload-Offset: 0 and
//             X-Goog-Upload-Command: upload, finalize; the answer is
//             {file: {name, uri, state}}.
//   wait:     GET {base}/v1beta/{name} until state is ACTIVE
//             (PROCESSING cannot be used yet; FAILED has an error).
//   delete:   DELETE {base}/v1beta/{name}. Files are kept 48 hours.
// The page gives no polling interval or timeout; ours are below.
import type { Http } from "./http";
import { viaRelay } from "./relay";
import { API_BASE } from "./source";

const WAIT_MS = 5000;
const WAIT_TURNS = 60;
export type Sleep = (ms: number) => Promise<void>;
export const realSleep: Sleep = (ms) =>
  new Promise((r) => setTimeout(r, ms));
export type Held<T> = { ok: true; value: T } | { ok: false; why: string };

function json(t: string): unknown {
  try { return JSON.parse(t); } catch { return undefined; }
}

/** The seam with every address sent through the relay, when set. */
export const through = (h: Http, relay?: string): Http =>
  relay === undefined ? h : (r) => h({ ...r, url: viaRelay(relay, r.url) });

/** The Files steps over one seam and one key ("" with a relay). */
export function filesApi(h: Http, k: string, sleep: Sleep = realSleep) {
  const head = (): Record<string, string> =>
    k ? { "x-goog-api-key": k } : {};
  const sig = (s?: AbortSignal) => (s ? { signal: s } : {});

  async function upload(bytes: Uint8Array, mime: string,
    signal?: AbortSignal): Promise<{ uri: string; name: string } | string> {
    const n = bytes.length;
    const s = await h({ method: "POST",
      url: `${API_BASE}/upload/v1beta/files`,
      headers: { ...head(), "X-Goog-Upload-Protocol": "resumable",
        "X-Goog-Upload-Command": "start",
        "X-Goog-Upload-Header-Content-Length": String(n),
        "X-Goog-Upload-Header-Content-Type": mime,
        "Content-Type": "application/json" },
      body: JSON.stringify({ file: { display_name: "film" } }),
      ...sig(signal) });
    const to = s.headers["x-goog-upload-url"];
    if (s.status !== 200 || !to) return `upload refused (${s.status})`;
    const u = await h({ method: "POST", url: to, headers: {
      "Content-Length": String(n), "X-Goog-Upload-Offset": "0",
      "X-Goog-Upload-Command": "upload, finalize" }, body: bytes,
    ...sig(signal) });
    const file = (json(u.text) as { file?: { uri?: unknown;
      name?: unknown } })?.file;
    if (u.status !== 200 || typeof file?.uri !== "string"
      || typeof file.name !== "string") return "upload gave no file";
    return { uri: file.uri, name: file.name };
  }

  async function ready(name: string, signal?: AbortSignal):
  Promise<string | null> {
    for (let i = 0; i < WAIT_TURNS; i++) {
      const r = await h({ method: "GET", url: `${API_BASE}/v1beta/${name}`,
        headers: head(), ...sig(signal) });
      const st = (json(r.text) as { state?: unknown })?.state;
      if (st === "ACTIVE") return null;
      if (st === "FAILED") return "the provider could not process the file";
      await sleep(WAIT_MS);
    }
    return "the provider did not finish processing the file in time";
  }

  /** Upload, wait until active, run `use` with the file's address,
   * and delete the file whatever happens. */
  async function withFile<T>(bytes: Uint8Array, mime: string,
    signal: AbortSignal | undefined, use: (uri: string) => Promise<T>):
  Promise<Held<T>> {
    const up = await upload(bytes, mime, signal);
    if (typeof up === "string") return { ok: false, why: up };
    try {
      const bad = await ready(up.name, signal);
      if (bad) return { ok: false, why: bad };
      return { ok: true, value: await use(up.uri) };
    } finally {
      await h({ method: "DELETE", url: `${API_BASE}/v1beta/${up.name}`,
        headers: head() }).catch(() => undefined);
    }
  }
  return { withFile };
}
