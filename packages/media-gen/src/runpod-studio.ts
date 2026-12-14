// Z-Image-Turbo pictures from our own RunPod Serverless worker
// (`engines/gpu-studio`). Written from RunPod's pages, read on
// 2026-12-14: https://docs.runpod.io/serverless/endpoints/send-requests
// (POST https://api.runpod.ai/v2/{id}/run takes {"input", "policy"} and
// answers {"id","status"}; GET /status/{id} gives IN_QUEUE, IN_PROGRESS,
// COMPLETED, FAILED, CANCELLED or TIMED_OUT, and for a finished job
// "output" and "executionTime" in milliseconds; POST /cancel/{id};
// /run results are kept 30 minutes) and
// https://docs.runpod.io/serverless/workers/handler-functions ("Payload
// limits": 10 MB for /run, so the worker sends one picture as base64
// and falls back to JPEG when a PNG would not fit). The endpoint id is
// the host's (`runpodStudioEndpoint`, else RUNPOD_STUDIO_ENDPOINT_ID);
// the key comes through Secrets. The submit is made once and never
// repeated; only status reads are retried. The model card says
// apache-2.0 (huggingface.co/Tongyi-MAI/Z-Image-Turbo); it states no
// embedded mark.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import {
  charged, errorWords, keyRefused, providerWords, refuse, scrub,
  unknownCharge,
} from "./answer";
import { pictureKind } from "./byteplus-common";
import { readStatus, submitOnce } from "./job-join";
import { priceOf } from "./prices";
import { RUNPOD_STUDIO_PRICES as T } from "./prices-runpod-studio";
import type { Sheet } from "./sheet";
import type {
  CallContext, Failure, Made, MediaAdapter,
} from "./types";

const BASE = "https://api.runpod.ai/v2";
const ROW = "serverless:gpu-24gb-pro-second";
const MODEL = "z-image-turbo";
const END = ["COMPLETED", "FAILED", "CANCELLED", "TIMED_OUT"];
const NO_RATE = "not found: no measured GPU seconds per picture is set, "
  + "so a studio picture is not estimated or started";

/** The worker's input for one picture, or a refusal. */
export function studioInput(r: MarketingMediaRequest, sheet: Sheet,
  seed: number): { kind: "image"; prompt: string; width: number;
    height: number; seed: number } | Failure {
  const { width: w, height: h, format } = r.asked;
  if (!w || !h) return refuse(
    "a picture is asked for with its width and height");
  if (format !== "png" && format !== "jpg") return refuse(
    "studio pictures come as png or jpeg");
  if (Math.min(w, h) < 256 || Math.max(w, h) > 2048) return refuse(
    "the studio makes pictures from 256 to 2048 pixels a side");
  return { kind: "image", prompt: sheet.prompt, width: w, height: h,
    seed };
}

const endpointOf = (c: CallContext) => c.runpodStudioEndpoint
  ?? process.env.RUNPOD_STUDIO_ENDPOINT_ID;

type Status = { id?: string; status?: string; output?: any;
  executionTime?: number; error?: unknown };
const json = (b: Uint8Array): any => {
  try { return JSON.parse(new TextDecoder().decode(b)); } catch {
    return null;
  }
};
const usage = (ms: unknown) => typeof ms === "number" && ms >= 0
  ? priceOf(T, ROW, ms / 1000) : undefined;
const auth = (c: CallContext) => ({ authorization: `Bearer ${c.key}`,
  "content-type": "application/json" });

async function poll(c: CallContext, base: string, id: string):
Promise<Status | Failure> {
  const tries = Math.ceil(c.timeoutMs / 2000);
  const pending = `runpod studio: ${id} accepted, charge not known`;
  for (let i = 0; i < tries; i++) {
    const rd = await readStatus(c, "runpod", { method: "GET",
      url: `${base}/status/${id}`, headers: auth(c) }, c.join);
    if (!rd.ok) return unknownCharge(
      `${pending} (${scrub(rd.fault.message, c.key)})`);
    const j = json(rd.response.body);
    if (rd.response.status >= 400 || !j) return unknownCharge(
      `${pending} (${errorWords(rd.response, c.key)})`);
    if (END.includes(j.status)) return j as Status;
    await c.sleep(Math.min(1000 * 2 ** Math.min(i, 3), 8000));
  }
  try { await c.http({ method: "POST", url: `${base}/cancel/${id}`,
    headers: auth(c) }); } catch { /* the cancel is best effort */ }
  return unknownCharge(`${pending}; not ready in time, a cancel was sent`);
}

function finish(s: Status, id: string, key: string):
{ ok: true; made: Made } | Failure {
  const cost = usage(s.executionTime);
  const out = s.output;
  const words = scrub(String(out?.error ?? s.error ?? s.status), key);
  const bytes = out?.ok && typeof out.data_b64 === "string"
    ? new Uint8Array(Buffer.from(out.data_b64, "base64")) : undefined;
  if (s.status !== "COMPLETED" || !bytes) {
    const m = `runpod studio: ${id} ended ${s.status}: ${words}`;
    return cost === undefined ? unknownCharge(m)
      : charged(m, cost, "usage");
  }
  const kind = pictureKind(bytes);
  if (!kind) return charged("runpod studio: the picture was neither png "
    + "nor jpeg", cost ?? 0, "usage");
  return { ok: true, made: { bytes, extension: kind, model: MODEL,
    cost: cost ?? 0, costBasis: "usage", providerRequestId: id,
    reportedModel: String(out.model ?? ""), licence: "apache-2.0",
    ...(typeof out.seed === "number" ? { seed: out.seed } : {}),
    billableUnits: `${(s.executionTime ?? 0) / 1000} s execution; cold `
      + "start is billed and not counted here" } };
}

async function run(c: CallContext, input: object): Promise<
{ ok: true; made: Made } | Failure> {
  const id = endpointOf(c);
  if (!id) return refuse("runpod studio: no endpoint is set for the host");
  const base = `${BASE}/${id}`;
  const put = await submitOnce(c, { method: "POST", url: `${base}/run`,
    headers: auth(c), body: JSON.stringify({ input, policy: {
      executionTimeout: 600_000, ttl: 1_800_000 } }) }, c.join);
  if (!put.ok) return put.fault.status === 401 || put.fault.status === 403
    ? keyRefused("runpod", "the runpod key")
    : put.fault.status === undefined || put.fault.outcomeUnknown
      ? unknownCharge("runpod studio: the submit went out and no answer "
        + "came; whether it was accepted is not known")
      : providerWords(`runpod studio ${scrub(put.fault.message, c.key)}`);
  const sub = put.response;
  if (sub.status === 401 || sub.status === 403) return keyRefused(
    "runpod", "the runpod key");
  const j = json(sub.body);
  if (sub.status > 299 || !j?.id) return providerWords(
    `runpod studio ${errorWords(sub, c.key)}`);
  const done = await poll(c, base, String(j.id));
  return "ok" in done ? done : finish(done, String(j.id), c.key);
}

/** The estimate in micros from the measured seconds, or a refusal. */
function estimateOf(seconds: number | undefined):
{ ok: true; estimate: number } | Failure {
  return seconds ? { ok: true, estimate: priceOf(T, ROW, seconds) }
    : refuse(NO_RATE);
}

export const runpodStudio: MediaAdapter = {
  provider: "runpod", table: T,
  makes: (r) => r.kind === "image" && r.model === MODEL,
  estimate(r, sheet, _refs, env) {
    const i = studioInput(r, sheet, 0);
    return "ok" in i ? i
      : estimateOf(env.ceilings.runpodStudioSecondsPerImage);
  },
  async generate(c, r, sheet) {
    if (sheet.references?.length) return refuse(
      "the studio makes a picture from words only: no reference "
      + "pictures");
    const i = studioInput(r, sheet, sheet.seed
      ?? Math.floor(Math.random() * 2 ** 32));
    if ("ok" in i) return i;
    const e = estimateOf(c.ceilings.runpodStudioSecondsPerImage);
    return e.ok ? run(c, i) : e;
  },
};
