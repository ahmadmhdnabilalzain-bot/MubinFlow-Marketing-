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
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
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
  body?: object): Promise<{ ok: true; j: any } | MatteFail> {
  let res;
  try {
    res = await d.http({ method, url, headers: {
      authorization: `Bearer ${d.key}`, "content-type":
        "application/json" }, ...(body ? { body: JSON.stringify(body) }
      : {}) });
  } catch {
    return fail("runpod: the call went out and no answer came; whether "
      + "money was taken is not known", { chargeUnknown: true });
  }
  if (res.status === 401 || res.status === 403) return { ok: false,
    code: "not-connected", message: "runpod did not accept the key" };
  // A 5xx to a submit does not say the job was not taken.
  if (res.status < 200 || res.status > 299) return fail(
    `runpod ${errorWords(res, d.key)}`, method === "POST"
      && res.status >= 500 ? { chargeUnknown: true } : {});
  try { return { ok: true, j: JSON.parse(new TextDecoder()
    .decode(res.body)) }; } catch { return fail("runpod: the answer "
    + "was not JSON"); }
}

async function wait(d: RunpodDeps, id: string): Promise<Status | MatteFail> {
  const until = (d.maxWaitMs ?? 1_800_000);
  let spent = 0, gap = 1000, misses = 0;
  for (;;) {
    const r = await call(d, "GET", `${BASE}/${d.endpointId}/status/${id}`);
    // The job is running and paid: a failed read is read again.
    if (!r.ok) {
      if (++misses >= 4 || r.code === "not-connected") {
        return { ...r, chargeUnknown: true };
      }
    } else if (END.includes(r.j.status)) return r.j as Status;
    else misses = 0;
    if (spent >= until) {
      await call(d, "POST", `${BASE}/${d.endpointId}/cancel/${id}`);
      return fail("runpod: the job did not finish in time and was "
        + "cancelled; the time it ran may be charged",
      { chargeUnknown: true });
    }
    await d.sleep(gap); spent += gap; gap = Math.min(gap * 2, 30_000);
  }
}

/** Removes what the job itself staged; a failure is only logged. */
async function discard(d: RunpodDeps, urls: string[]): Promise<void> {
  for (const u of urls) {
    try { await d.transfer.discard?.(u); } catch {
      console.error("runpod: a staged file could not be removed");
    }
  }
}

/** Cuts a film out on RunPod: one job, paid by execution seconds. */
export async function matteRunpod(d: RunpodDeps, j: MatteJob):
Promise<MatteDone | MatteFail> {
  if (j.mode !== "film") return { ok: false, code: "refused",
    message: "RunPod is used for a film; a still is cut on the CPU" };
  const est = estimateRunpod(j.frames, d.secondsPerFrame);
  if (!est.ok) return est;
  const bytes = await (d.read ?? readFile)(j.src);
  const slot = await d.transfer.slot("cut.mov");
  const shared = await d.transfer.share(bytes, "film");
  const both = [shared, slot.get];
  const input = { video_url: shared,
    result_put_url: slot.put, ...(j.fps ? { fps: j.fps } : {}),
    ...(j.longSide ? { long_side: j.longSide } : {}) };
  const sub = await call(d, "POST", `${BASE}/${d.endpointId}/run`, {
    input, policy: { executionTimeout: 1_200_000, ttl: 3_600_000 } });
  if (!sub.ok) {
    if (!sub.chargeUnknown) await discard(d, both);
    return sub;
  }
  const done = await wait(d, String(sub.j.id));
  // the job may still run, so it may still read and write
  if ("ok" in done) return done;
  const cost = typeof done.executionTime === "number"
    ? priceOf(RUNPOD_PRICES, ROW, done.executionTime / 1000) : undefined;
  if (done.status !== "COMPLETED" || !done.output?.ok) {
    await discard(d, both);
    return fail(`runpod: the job ended ${done.status}`,
      cost === undefined ? {} : { charged: cost });
  }
  const file = path.join(j.outDir, "cut.mov");
  try {
    await (d.write ?? writeFile)(file, await d.transfer.fetch(slot.get));
  } catch {
    await discard(d, [shared]);
    return fail("runpod: the film was cut but the result could not be "
      + "fetched or written", { charged: cost ?? est.estimate });
  }
  await discard(d, both);
  return { ok: true, where: "runpod", cut: file, video: file,
    frames: Number(done.output.frames ?? j.frames),
    seconds: (done.executionTime ?? 0) / 1000, cost: cost ?? est.estimate,
    modelSha256: String(done.output.model_sha256 ?? "") };
}
