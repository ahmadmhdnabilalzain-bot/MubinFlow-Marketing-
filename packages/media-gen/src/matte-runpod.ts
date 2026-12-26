// Film cut-out on our RunPod account, for a film the CPU is too slow
// for. Written from RunPod's serverless pages, read on 2026-12-10:
// https://docs.runpod.io/serverless/endpoints/send-requests (queue
// endpoint at https://api.runpod.ai/v2/{id}; POST /run takes
// {"input":{...},"policy":{"executionTimeout","ttl"}} and answers
// {"id","status"}; GET /status/{id} answers the status, and for a
// finished job "output", "executionTime" and "delayTime" in
// milliseconds; the end states are COMPLETED, FAILED, CANCELLED and
// TIMED_OUT; POST /cancel/{id} stops one; /run results stay 30
// minutes; the key goes in "Authorization: Bearer"). Nothing here
// starts a job unless a caller passes a key, an endpoint id and an
// Http: the tests pass stand-ins. The worker is
// `scripts/matte/matte_runpod.py`. A film is not sent inside the job:
// the worker is given a URL to read it from and one to write to.
import { limited } from "./ask-limit";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  claim, heldUnknown, inProgress, jobKey, mayHaveBeenTaken, paidJobsDir,
  scope, unknownWords, type Claim,
} from "../../../tools/lib/paid-jobs.mjs";
import { bookEnd } from "../../../tools/lib/usage.mjs";
import { within } from "../../../tools/lib/within.mjs";
import { fetchHttp, withTimeout } from "./http";
import { errorWords } from "./answer";
import type { Http } from "./types";
import { priceOf } from "./prices";
import { RUNPOD_PRICES } from "./matte-prices";
import type { MatteDone, MatteFail, MatteJob } from "./matte-types";

const BASE = "https://api.runpod.ai/v2";
const ROW = "serverless:gpu-24gb-second";
const END = ["COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT"];

/** How a film gets to the worker and the result comes back. */
export type Transfer = {
  /** A URL the worker may read the film from. */
  share(bytes: Uint8Array, name: string): Promise<string>;
  /** A URL the worker may write its result to, and one to read it. */
  slot(name: string): Promise<{ put: string; get: string }>;
  fetch(url: string): Promise<Uint8Array>;
  /** Removes what stands behind an address this transfer gave. */
  discard?(url: string): Promise<void>;
};

export type RunpodDeps = {
  http: Http; key: string; endpointId: string; transfer: Transfer;
  sleep: (ms: number) => Promise<void>;
  /** Measured GPU seconds per frame; without it nothing is estimated
   * or started. */
  secondsPerFrame?: number;
  /** Most milliseconds to wait for a job; 1,800,000 if unset. */
  maxWaitMs?: number;
  /** Most milliseconds for one call to RunPod; 60,000 if unset. */
  requestMs?: number;
  /** Most milliseconds to move a film; 600,000 if unset. */
  moveMs?: number;
  /** Where open jobs are recorded; the home folder if unset and `http`
   * is the real one. */
  jobs?: string;
  /** Whose film it is: one client never collects another's. */
  client?: string;
  read?: (p: string) => Promise<Uint8Array>;
  write?: (p: string, b: Uint8Array) => Promise<void>;
};

const fail = (message: string, more: Partial<MatteFail> = {}):
MatteFail => ({ ok: false, code: "failed", message, ...more });
const NO_RATE = "not found: no measured GPU seconds per frame is set, "
  + "so a RunPod film cut-out is not estimated or started";

/** What a film of `frames` frames is expected to cost, in micros. */
export function estimateRunpod(frames: number, per?: number):
{ ok: true; estimate: number } | MatteFail {
  if (!per) return { ok: false, code: "refused", message: NO_RATE };
  return { ok: true, estimate: priceOf(RUNPOD_PRICES, ROW, frames * per) };
}

type Status = { status?: string; output?: any; executionTime?: number;
  error?: unknown };

async function call(d: RunpodDeps, method: "GET" | "POST", url: string,
  body?: object):
Promise<{ ok: true; j: any } | (MatteFail & { http?: number })> {
  let res;
  try {
    res = await withTimeout(d.http, d.requestMs ?? 60_000)({ method, url,
    headers: {
      authorization: `Bearer ${d.key}`, "content-type":
        "application/json" }, ...(body ? { body: JSON.stringify(body) }
      : {}) });
  } catch (e) {
    if (method === "POST" && !mayHaveBeenTaken(e)) {
      return fail(`runpod: nothing was sent (${(e as Error).message})`);
    }
    return fail("runpod: the call went out and no answer came; whether "
      + "money was taken is not known", { chargeUnknown: true });
  }
  if (res.status === 401 || res.status === 403) return { ok: false,
    code: "not-connected", message: "runpod did not accept the key" };
  // A 5xx to a submit does not say the job was not taken.
  if (res.status < 200 || res.status > 299) return { ...fail(
    `runpod ${errorWords(res, d.key)}`, method === "POST"
      && res.status >= 500 ? { chargeUnknown: true } : {}),
  http: res.status };
  try { return { ok: true, j: JSON.parse(new TextDecoder()
    .decode(res.body)) }; } catch { return fail("runpod: the answer "
    + "was not JSON"); }
}

/** The job's end. `open` means it can still be collected. */
async function wait(d: RunpodDeps, id: string):
Promise<Status | (MatteFail & { open?: boolean; http?: number })> {
  const until = (d.maxWaitMs ?? 1_800_000);
  let spent = 0, gap = 1000, misses = 0;
  for (;;) {
    const r = await call(d, "GET", `${BASE}/${d.endpointId}/status/${id}`);
    // The job is running and paid: a failed read is read again.
    if (!r.ok) {
      if (r.http === 404) return fail("runpod: the job is no longer "
        + "there; the time it ran may be charged", { chargeUnknown: true });
      if (++misses >= 4 || r.code === "not-connected") {
        return { ...r, chargeUnknown: true, open: true };
      }
    } else if (END.includes(r.j.status)) return r.j as Status;
    else misses = 0;
    if (spent >= until) {
      const c = await call(d, "POST",
        `${BASE}/${d.endpointId}/cancel/${id}`);
      return { ...fail("runpod: the job did not finish in time and was "
        + "cancelled; the time it ran may be charged",
      { chargeUnknown: true }), open: !c.ok };
    }
    await d.sleep(gap); spent += gap; gap = Math.min(gap * 2, 30_000);
  }
}

const moving = <T>(d: RunpodDeps, what: string, run: () => Promise<T>) =>
  within(d.moveMs ?? 600_000, `runpod ${what}`, run);

/** Removes what the job itself staged; a failure is only logged. */
async function discard(d: RunpodDeps, urls: string[]): Promise<void> {
  for (const u of urls) {
    try {
      await moving(d, "removal", async () => d.transfer.discard?.(u));
    } catch {
      console.error("runpod: a staged file could not be removed");
    }
  }
}

type FilmJob = Extract<MatteJob, { mode: "film" }>;

/** A job sent and not yet collected: its id and its two addresses. */
type Sent = { id: string; get: string; shared: string };

/** Stages the film and submits it, recording what was bought. */
async function send(d: RunpodDeps, j: FilmJob, bytes: Uint8Array,
  open: Claim, ask: { jobs?: string | undefined; key: string }):
Promise<Sent | MatteFail> {
  const slot = await moving(d, "upload slot",
    () => d.transfer.slot("cut.mov"));
  let shared: string;
  try {
    shared = await moving(d, "upload",
      () => d.transfer.share(bytes, "film"));
  } catch (e) {
    await discard(d, [slot.get]);
    return fail(`runpod: the film was not sent: ${(e as Error).message}`);
  }
  const input = { video_url: shared,
    result_put_url: slot.put, ...(j.fps ? { fps: j.fps } : {}),
    ...(j.longSide ? { long_side: j.longSide } : {}) };
  // noted before it is sent: a run killed now does not buy it again
  open.put({ unknown: true });
  // twice at most for one cut of an order, then held (ask-limit.ts)
  const sub = await limited({ jobs: ask.jobs, client: d.client,
    url: d.endpointId, body: ask.key },
  () => call(d, "POST", `${BASE}/${d.endpointId}/run`, {
    input, policy: { executionTimeout: 1_200_000, ttl: 3_600_000 } }),
  (why) => fail(`runpod: ${why}`));
  if (!sub.ok) {
    if (!sub.chargeUnknown) {
      open.drop();
      await discard(d, [shared, slot.get]);
    }
    return sub;
  }
  const sent = { id: String(sub.j.id), get: slot.get, shared };
  open.put({ ...sent, keepMs: 2 * 3_600_000 });
  return sent;
}

/** Waits for the job and fetches what it cut. */
async function collect(d: RunpodDeps, j: FilmJob, sent: Sent,
  estimate: number, open: Claim): Promise<MatteDone | MatteFail> {
  const both = [sent.shared, sent.get];
  const done = await wait(d, sent.id);
  if ("ok" in done) {
    // the job may still run, so it may still read and write
    if (!done.open) { await discard(d, both); open.drop(); }
    const { open: _o, http: _h, ...out } = done;
    return out;
  }
  const cost = typeof done.executionTime === "number"
    ? priceOf(RUNPOD_PRICES, ROW, done.executionTime / 1000) : undefined;
  const book = (ok: boolean, reason?: string) => bookEnd(sent.id, { ok,
    ...(cost === undefined ? {} : { costUsd: cost / 1e6 }),
    ...(reason ? { reason } : {}) });
  if (done.status !== "COMPLETED" || !done.output?.ok) {
    await discard(d, both);
    open.drop();
    const why = `runpod: the job ended ${done.status}`;
    book(false, `${why}: ${String(done.output?.error ?? done.error ?? "")}`);
    return fail(why, cost === undefined ? {} : { charged: cost });
  }
  const file = path.join(j.outDir, "cut.mov");
  try {
    await (d.write ?? writeFile)(file, await moving(d, "download",
      () => d.transfer.fetch(sent.get)));
  } catch {
    // the input is done with; the result stays for the next run
    await discard(d, [sent.shared]);
    return fail("runpod: the film was cut but the result could not be "
      + "fetched or written", { charged: cost ?? estimate });
  }
  await discard(d, both);
  open.drop();
  book(true);
  return { ok: true, where: "runpod", cut: file, video: file,
    frames: Number(done.output.frames ?? j.frames),
    seconds: (done.executionTime ?? 0) / 1000, cost: cost ?? estimate,
    modelSha256: String(done.output.model_sha256 ?? "") };
}

/** Cuts a film out on RunPod: one job, paid by execution seconds. A
 * job already sent for this film is collected, not bought again. */
export async function matteRunpod(d: RunpodDeps, j: MatteJob):
Promise<MatteDone | MatteFail> {
  if (j.mode !== "film") return { ok: false, code: "refused",
    message: "RunPod is used for a film; a still is cut on the CPU" };
  const est = estimateRunpod(j.frames, d.secondsPerFrame);
  if (!est.ok) return est;
  const bytes = await (d.read ?? readFile)(j.src);
  // never without a folder: the piece is this source, at this size
  const jobs = d.jobs ?? paidJobsDir();
  const key = jobKey("matte", scope(d.client), d.endpointId,
    createHash("sha256").update(bytes).digest("hex"), j.fps, j.longSide);
  const open = claim(jobs, key);
  if (open.busy) return fail(inProgress("runpod: this cut-out"));
  try {
    if (heldUnknown(open.rec)) return fail(
      `runpod: ${unknownWords(jobs!, key)}`, { chargeUnknown: true });
    const sent = open.rec?.id ? open.rec as unknown as Sent
      : await send(d, j, bytes, open, { jobs, key });
    return "ok" in sent ? sent
      : await collect(d, j, sent, est.estimate, open);
  } finally {
    open.done();
  }
}
