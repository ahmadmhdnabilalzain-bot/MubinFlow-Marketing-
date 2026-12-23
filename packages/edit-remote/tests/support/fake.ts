// An in-memory R2 and the gateway Worker in front of it, as the one
// HTTP seam the client and the engine talk to; RunPod is scripted.
import worker from "../../../../engines/files-gateway/worker.mjs";

export const BASE = "https://gw.test";
export const TOKEN = "test-token";

export function fakeBucket() {
  const m = new Map<string, Uint8Array>();
  return { m, async get(k: string) {
    const v = m.get(k);
    return v ? { size: v.length, body: v } : null;
  }, async put(k: string, body: ReadableStream | Blob | Uint8Array) {
    const buf = body instanceof Uint8Array ? body
      : new Uint8Array(await new Response(body as BodyInit).arrayBuffer());
    m.set(k, buf);
  } };
}

export async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256",
    new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((x) => x.toString(16)
    .padStart(2, "0")).join("");
}

export async function fakeEnv() {
  return { BUCKET: fakeBucket(), SIGNING_KEY: "k".repeat(64),
    TOKEN_SHA256: await sha(TOKEN) };
}

export type Env = Awaited<ReturnType<typeof fakeEnv>>;

/** The gateway as `fetch`; `pods` handles api.runpod.io. */
export function seam(env: Env, pods: (r: Request) => Promise<Response>,
  now: () => number = Date.now): typeof fetch {
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const made = new Request(input, init);
    // on the wire fetch always states the length of a body it holds;
    // a Request object does not, and the gateway requires it
    if (made.body && !made.headers.has("content-length")) {
      made.headers.set("content-length", String(
        (await made.clone().arrayBuffer()).byteLength));
    }
    const r = made;
    if (r.url.startsWith(BASE)) return worker.fetch(r, env, undefined,
      now);
    return pods(r);
  }) as typeof fetch;
}
