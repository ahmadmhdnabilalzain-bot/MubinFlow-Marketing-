// The resumable upload of one film, from the resumable-upload guide
// (read 2026-12-07): start a session (the address comes back in the
// `Location` header), send the file, and if the connection breaks or a
// 500, 502, 503 or 504 comes back, ask how far it got (an empty PUT
// with `Content-Range: bytes */N`) and send the rest. A session that
// has expired (404) is started again from the beginning.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { send, isId, type Ans, type Got, type Json } from "./call";
import { HOST, PLATFORM, type YtCtx } from "./ctx";
import type { Steps } from "./ledger";

const RETRY = [500, 502, 503, 504];
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const who = (client: string) => ({ client, platform: PLATFORM });

/** What one upload is made of. */
export type Film = { client: string; token: string; bytes: Uint8Array;
  type: string; body: unknown; notify?: boolean; steps: Steps };

/** The session address, accepted only if it is the platform's upload
 * address (what a provider answers is data, not an instruction). */
function sessionOk(loc: string | undefined): string | undefined {
  try {
    const u = new URL(String(loc));
    return u.protocol === "https:" && ["www.googleapis.com",
      "youtube.googleapis.com"].includes(u.hostname)
      && u.pathname.startsWith("/upload/youtube/v3/videos")
      && !u.username && !u.password ? u.toString() : undefined;
  } catch { return undefined; }
}

async function start(ctx: YtCtx, f: Film): Ans<{ uri: string }> {
  const r = await send(ctx, who(f.client), f.token, { method: "POST",
    url: `${HOST.upload}/videos`, query: { uploadType: "resumable",
      part: "snippet,status", ...(f.notify === undefined ? {}
        : { notifySubscribers: f.notify }) }, json: f.body,
    headers: { "x-upload-content-length": String(f.bytes.length),
      "x-upload-content-type": f.type } });
  if (!r.ok) return r;
  const uri = sessionOk(r.headers.location);
  if (!uri) return marketingRefuse("platform-error", "YouTube gave no "
    + "upload address this connector will use");
  ctx.known.add(uri);
  return marketingOk({ uri });
}

const put = (ctx: YtCtx, f: Film, uri: string, bytes: Uint8Array,
  range?: string) => send(ctx, who(f.client), f.token, { method: "PUT",
  url: uri, bytes: { data: bytes, type: f.type },
  headers: range ? { "content-range": range } : {},
  also: [308, 404, ...RETRY] });

/** The next byte to send from a 308's `Range: bytes=0-N` header. */
const nextByte = (h: string | undefined): number => {
  const m = /^bytes=0-(\d+)$/.exec(h ?? "");
  return m ? Number(m[1]) + 1 : 0;
};

const finished = (r: Got): Ans<{ id: string }> => {
  const id = (r.json as Json).id;
  return Promise.resolve(isId(id) ? marketingOk({ id }) : marketingRefuse(
    "platform-error", "YouTube's answer carried no usable video id"));
};

/** Sends the film, resuming as the guide says; notes the session and
 * the video id in `steps`, so a repeat of the call goes on from there. */
export async function upload(ctx: YtCtx, f: Film): Ans<{ id: string }> {
  const have = f.steps.get("video");
  if (have) return marketingOk({ id: have });
  const tries = ctx.o.uploadTries ?? 3, n = f.bytes.length;
  let resume = Boolean(f.steps.get("session"));
  for (let k = 0; k <= tries; k++) {
    if (k > 0) await (ctx.o.sleep ?? sleep)(1000 * 2 ** (k - 1));
    let uri = f.steps.get("session");
    if (!uri) {
      const s = await start(ctx, f);
      if (!s.ok) return s;
      uri = s.uri; resume = false;
      await f.steps.set("session", uri);
    }
    let from = 0;
    if (resume) {
      const q = await put(ctx, f, uri, new Uint8Array(0), `bytes */${n}`);
      if (!q.ok) { if (isGap(q.message)) continue; return q; }
      if (q.status === 200 || q.status === 201) return seal(f, q);
      if (q.status === 404) { await f.steps.set("session", ""); continue; }
      if (RETRY.includes(q.status)) continue;
      from = nextByte(q.headers.range);
    }
    const r = await put(ctx, f, uri, f.bytes.subarray(from), from > 0
      ? `bytes ${from}-${n - 1}/${n}` : undefined);
    if (!r.ok) { if (isGap(r.message)) { resume = true; continue; }
      return r; }
    if (r.status === 200 || r.status === 201) return seal(f, r);
    if (r.status === 404) { await f.steps.set("session", "");
      resume = false; continue; }
    resume = true;
  }
  return marketingRefuse("platform-error", "the upload did not finish; "
    + "repeat the call with its key and it goes on from where it "
    + "stopped");
}

const isGap = (m: string) => m.startsWith("YouTube gave no answer");

async function seal(f: Film, r: Got): Ans<{ id: string }> {
  const id = await finished(r);
  if (id.ok) await f.steps.set("video", id.id);
  return id;
}
