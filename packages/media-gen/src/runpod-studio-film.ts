// Scroll films from our own RunPod Serverless worker
// (`engines/gpu-studio`, job kind "site-film"). Same endpoint, key and
// polling rules as the picture client (`runpod-studio.ts`): POST
// /run once and never again, GET /status/{id} with a growing wait,
// POST /cancel/{id} when the wait runs out. RunPod's docs
// (serverless/endpoints/send-requests, serverless/workers/
// handler-functions "Payload limits"): 10 MB for /run, so the worker
// keeps its answer under 9 MB of base64 and refuses in words past it.
// The endpoint id and the key are the host's; nothing here reads the
// environment. Costs are not computed here: the host's money check
// runs before this is called.
import { limited } from "./ask-limit";
import { teamRow, watched, type FilmRow } from "./runpod-film-row";
import {
  claim, inProgress, jobKey, mayHaveBeenTaken, paidJobsDir,
  PAID_KEEP_MS, savedPaid, savePaid,
  scope, unknownWords, type Claim,
} from "../../../tools/lib/paid-jobs.mjs";
import { bookEnd } from "../../../tools/lib/usage.mjs";
import { fetchHttp, withTimeout } from "./http";
import type { Http } from "./types";

const BASE = "https://api.runpod.ai/v2";
const END = ["COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT"];
const MAX_SITE = 8_000_000;
const RANGE = { width: [320, 2560], height: [480, 1600],
  seconds: [4, 20], frames: [4, 12] } as const;

export type FilmAsk = { site?: Uint8Array | undefined;
  url?: string | undefined; width: number;
  height: number; seconds: number; frames: number };
export type FilmCode = "not-configured" | "too-big" | "refused"
  | "failed";
export type FilmAnswer =
  | { ok: true; video: Uint8Array; frames: Uint8Array[];
    renderer: string; gpu: boolean; seconds: number;
    /** Call once the film is stored: the job's record is then let go. */
    stored?: () => void }
  | { ok: false; code: FilmCode; message: string };
export type FilmDeps = {
  endpointId?: string | undefined; key?: string | undefined; http: Http;
  sleep?: (ms: number) => Promise<void>;
  /** Most milliseconds to wait for the film; 600,000 if unset. */
  maxWaitMs?: number;
  /** Most milliseconds for one call; 120,000 if unset. */
  requestMs?: number;
  /** Where open jobs are recorded; the home folder if unset and `http`
   * is the real one. */
  jobs?: string | undefined;
  /** Whose film it is: one client never collects another's. */
  client?: string;
  /** Where the team's row goes for a send with no job id. */
  row?: FilmRow | undefined;
};

/** RunPod keeps a finished job's answer for a short time only. */
const KEPT_MS = 2 * 3_600_000;

const no = (code: FilmCode, message: string): FilmAnswer =>
  ({ ok: false, code, message });
const text = (b: Uint8Array) => new TextDecoder().decode(b);
const json = (b: Uint8Array): any => {
  try { return JSON.parse(text(b)); } catch { return null; }
};

/** The words that say why an ask is refused before anything is sent. */
export function askProblem(a: FilmAsk): FilmAnswer | undefined {
  if ((a.site === undefined) === (a.url === undefined)) return no(
    "refused", "give exactly one of a built site or a page address");
  if (a.site && (a.site.length === 0 || a.site.length > MAX_SITE)) {
    return no(a.site.length ? "too-big" : "refused", a.site.length
      ? "the built site is over 8 MB" : "the built site is empty");
  }
  if (a.url !== undefined && !/^https:\/\/[^\s]{1,2000}$/.test(a.url)) {
    return no("refused", "the page address must be https");
  }
  for (const k of ["width", "height", "seconds", "frames"] as const) {
    const [lo, hi] = RANGE[k];
    if (!Number.isInteger(a[k]) || a[k] < lo || a[k] > hi) {
      return no("refused", `${k} must be a whole number from ${lo} `
        + `to ${hi}`);
    }
  }
  return undefined;
}

/** The worker's job input for an ask. */
export function filmInput(a: FilmAsk): object {
  return { kind: "site-film",
    ...(a.site ? { site_b64: Buffer.from(a.site).toString("base64") }
      : { url: a.url }),
    width: a.width, height: a.height, seconds: a.seconds,
    frames: a.frames };
}

const head = (k: string) => ({ authorization: `Bearer ${k}`,
  "content-type": "application/json" });
const scrub = (s: string, key: string) => key ? s.split(key)
  .join("[key]") : s;

/** The worker's refusal words mapped to a code. */
export function codeOf(words: string): FilmCode {
  if (/answer limit|over 8 MB|too big/i.test(words)) return "too-big";
  return /^refused: /.test(words) ? "refused" : "failed";
}

async function get(d: FilmDeps, key: string, url: string) {
  let last = "";
  for (let i = 0; i < 3; i++) {
    try {
      const r = await d.http({ method: "GET", url, headers: head(key) });
      if (r.status < 500) return r;
      last = `HTTP ${r.status}`;
    } catch (e) { last = String((e as Error)?.message ?? e); }
    await (d.sleep ?? ((ms) => new Promise((x) => setTimeout(x, ms))))(
      500 * 2 ** i);
  }
  throw new Error(last);
}

async function waitFor(d: FilmDeps, key: string, base: string,
  id: string): Promise<any | FilmAnswer> {
  const sleep = d.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  let spent = 0, gap = 1000;
  for (;;) {
    let r;
    try { r = await get(d, key, `${base}/status/${id}`); } catch (e) {
      return no("failed", scrub(`runpod film ${id}: status unreadable `
        + `(${(e as Error).message})`, key));
    }
    const j = json(r.body);
    // any other bad answer leaves the job to be looked up again
    if (r.status >= 400 && r.status !== 404) return no("failed",
      `runpod film ${id}: status unreadable (HTTP ${r.status})`);
    if (r.status === 404) return no("failed",
      `runpod film ${id}: status answered HTTP 404`);
    // an answer that cannot be read says nothing about the job
    if (!j) return no("failed",
      `runpod film ${id}: status unreadable (no answer in it)`);
    if (END.includes(j.status)) return j;
    if (spent >= (d.maxWaitMs ?? 600_000)) {
      const c = await d.http({ method: "POST", url: `${base}/cancel/${id}`,
        headers: head(key) }).catch(() => undefined);
      return no("failed", c && c.status < 300 ? `runpod film ${id} did not `
        + "finish in time and was cancelled; the time it ran may be charged"
        : `runpod film ${id}: status unreadable (not finished, and not `
          + "cancelled)");
    }
    await sleep(gap); spent += gap; gap = Math.min(gap * 2, 8000);
  }
}

function answerOf(s: any, id: string, key: string): FilmAnswer {
  const o = s.output;
  if (s.status === "COMPLETED" && o?.ok && typeof o.video_b64 === "string"
    && Array.isArray(o.frames_b64)) {
    return { ok: true,
      video: new Uint8Array(Buffer.from(o.video_b64, "base64")),
      frames: o.frames_b64.map((f: string) =>
        new Uint8Array(Buffer.from(f, "base64"))),
      renderer: String(o.renderer ?? ""), gpu: o.gpu === true,
      seconds: Number(o.seconds) };
  }
  const words = scrub(String(o?.error ?? s.error ?? s.status), key)
    .slice(0, 400);
  return no(codeOf(words), `runpod film ${id} ended ${s.status}: ${words}`);
}

/** Submits the film once; its job id, or why there is none. */
async function submit(deps: FilmDeps, key: string, base: string,
  input: object, open: Claim): Promise<{ id: string } | FilmAnswer> {
  let sub;
  // noted before it is sent: a run killed now does not buy it again
  open.put({ unknown: true });
  try {
    sub = await deps.http({ method: "POST", url: `${base}/run`,
      headers: head(key), body: JSON.stringify({ input,
        policy: { executionTimeout: 600_000, ttl: 1_800_000 } }) });
  } catch (e) {
    if (!mayHaveBeenTaken(e)) {
      open.drop();
      return no("failed", scrub("runpod film: nothing was sent ("
        + `${(e as Error)?.message ?? e})`, key));
    }
    return no("failed", scrub("runpod film: the submit went out and no "
      + `answer came; it may have been accepted (${
        (e as Error)?.message ?? e})`, key));
  }
  if (sub.status === 401 || sub.status === 403) {
    open.drop();
    return no("refused", "runpod did not accept the key");
  }
  const j = json(sub.body);
  if (sub.status > 299 || !j?.id) {
    if (sub.status >= 300 && sub.status < 500) open.drop();
    return no("failed",
      `runpod film: the submit answered HTTP ${sub.status}`);
  }
  open.put({ id: String(j.id), keepMs: KEPT_MS });
  return { id: String(j.id) };
}

/** A built page's film once stored: the same bytes of page asked again
 * are answered from it, since nothing else could come back. A public
 * address is filmed anew: its page may have changed. */
function keepStored(record: string, open: Claim,
  out: FilmAnswer & { ok: true }) {
  savePaid(record, [out.video, ...out.frames]);
  open.put({ film: { n: out.frames.length + 1, renderer: out.renderer,
    gpu: out.gpu, seconds: out.seconds }, keepMs: PAID_KEEP_MS });
}

function storedFilm(record: string, rec: any): FilmAnswer | undefined {
  const film = rec?.film;
  const files = film ? savedPaid(record, film.n) : null;
  if (!files) return undefined;
  const [video, ...frames] = files.map((f) => new Uint8Array(f));
  return { ok: true, video: video!, frames, renderer: film.renderer,
    gpu: film.gpu, seconds: film.seconds };
}

/** The sent job, waited for and read. */
async function made(d: Parameters<typeof waitFor>[0], key: string,
  base: string, sent: { id: string }, open: Claim, record: string):
  Promise<FilmAnswer> {
  const done = await waitFor(d, key, base, sent.id);
  // unreadable is left open; an end or a cancel closes the record
  if ("ok" in done) {
    if (done.ok || !/status unreadable/.test(done.message)) open.drop();
    return done;
  }
  const out = answerOf(done, sent.id, key);
  bookEnd(sent.id, { ok: out.ok,
    ...(out.ok ? {} : { reason: out.message }) });
  if (out.ok) {
    return { ...out, stored: () => record ? keepStored(record, open, out)
      : open.drop() };
  }
  open.drop();
  return out;
}

/** Films a built site or a public page on the GPU studio. A film
 * already sent for this ask is collected, not bought again. */
export async function filmSite(ask: FilmAsk, deps: FilmDeps):
Promise<FilmAnswer> {
  if (!deps.endpointId || !deps.key) return no("not-configured",
    "the GPU studio endpoint or key is not set");
  const problem = askProblem(ask);
  if (problem) return problem;
  const d = { ...deps,
    http: withTimeout(deps.http, deps.requestMs ?? 120_000) };
  // never without a folder: the piece is this film's own input
  const jobs = deps.jobs ?? paidJobsDir();
  const base = `${BASE}/${deps.endpointId}`;
  const secret = deps.key;
  const input = filmInput(ask);
  const key = jobKey("film", scope(deps.client), deps.endpointId, input);
  const taken = claim(jobs, key);
  if (taken.busy) return no("failed", inProgress("runpod film: this film"));
  const { open, lost } = watched(taken);
  // only a built page is known by its bytes (`record`: where it is kept)
  const record = ask.site && jobs ? `${jobs}/${key}` : "";
  try {
    const had = record ? storedFilm(record, open.rec) : undefined;
    if (had) return had;
    // held until a person's release, however long: never sent by itself
    if (lost()) {
      return no("failed", `runpod film: ${unknownWords(jobs!, key)}`);
    }
    // a new film is asked twice at most for the order (ask-limit.ts)
    if (open.rec?.id) return await made(d, secret, base,
      { id: open.rec.id }, open, record);
    return await limited({ jobs, client: deps.client, url: base,
      body: input, released: !!open.rec?.released }, async () => {
      const sent = await submit(d, secret, base, input, open);
      return "ok" in sent ? sent
        : made(d, secret, base, sent, open, record);
    }, (why) => no("refused", `runpod film: ${why}`));
  } finally {
    if (lost()) teamRow(key, ask.width, d.row);
    open.done();
  }
}
