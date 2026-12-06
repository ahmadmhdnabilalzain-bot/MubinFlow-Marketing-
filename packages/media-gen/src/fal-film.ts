// Film through fal.ai's queue, for the models its pages price. Written
// from https://fal.ai/docs/api-reference/inference-api/ (index, queue
// submit, status, result and the queue OpenAPI), the platform pricing
// page and the Seedance 2.0 text-to-video page, read on 2026-12-06.
// The pages say: submit to queue.fal.run with `Authorization: Key`;
// poll status until COMPLETED (a failure is COMPLETED too); a result
// lives 1 hour; the queue retries a temporary runner error unless
// `X-Fal-No-Retry: 1`; `X-Fal-Store-IO: 0` keeps payloads unstored;
// the result may carry `X-Fal-Billable-Units`. Seedance 2.0: duration
// "4" to "15", 480p or 720p, ratios listed, audio on by default.
// They do not say: how often to poll (5 s is chosen here), a billed
// price in any answer (the cost is by table), a model version, a mark
// in the film, the 480p price, or what a failed request bills.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { refuse } from "./answer";
import { priceOf } from "./prices";
import { FAL_PRICES } from "./prices-fal";
import { runQueued, type QueueSpec } from "./queue-film";
import type { Failure, MediaAdapter } from "./types";

const HOSTS = ["queue.fal.run", "queue.falrun.com"];
const RATIOS: [string, number][] = [["21:9", 21 / 9], ["16:9", 16 / 9],
  ["4:3", 4 / 3], ["1:1", 1], ["3:4", 3 / 4], ["9:16", 9 / 16]];

function plan(r: MarketingMediaRequest) {
  const { width: w, height: h, lengthSeconds: len, format } = r.asked;
  if (!w || !h || !len) return refuse(
    "a film is asked for with width, height and length in seconds");
  if (format !== "mp4") return refuse("the film comes as mp4");
  const ratio = RATIOS.find(([, v]) => Math.abs(w / h - v) < 0.01 * v);
  if (!ratio) return refuse("the model's page lists ratios 21:9, 16:9, "
    + "4:3, 1:1, 3:4 and 9:16 only");
  if (Math.min(w, h) > 720) return refuse(
    "the price is given for 720p; larger sizes: not found");
  const seconds = Math.ceil(len - 1e-9);
  if (seconds < 4 || seconds > 15) return refuse(
    "the model makes film of 4 to 15 whole seconds");
  return { ratio: ratio[0], seconds };
}

const spec = (r: MarketingMediaRequest, prompt: string, seed: number |
  undefined, p: { ratio: string; seconds: number }): QueueSpec => ({
  hosts: HOSTS, submitUrl: `https://queue.fal.run/${r.model}`,
  headers: { "content-type": "application/json", "x-fal-no-retry": "1",
    "x-fal-store-io": "0" },
  body: { prompt, duration: String(p.seconds), resolution: "720p",
    aspect_ratio: p.ratio, generate_audio: true,
    ...(seed === undefined ? {} : { seed }) },
  addresses: (j) => j.request_id && j.status_url && j.response_url
    && j.cancel_url ? { id: j.request_id, status: j.status_url,
      result: j.response_url, cancel: j.cancel_url } : null,
  state: (j) => j.status === "COMPLETED" ? "done" : "waiting",
  fileUrl: (j) => j.video?.url, unitsHeader: "X-Fal-Billable-Units",
  pollMs: 5000,
});

function price(r: MarketingMediaRequest, seconds: number): number | Failure {
  return FAL_PRICES.rows[r.model] ? priceOf(FAL_PRICES, r.model, seconds)
    : refuse(`no price for ${r.model} on its page: not found`);
}

export const falFilm: MediaAdapter = {
  provider: "fal", table: FAL_PRICES,
  makes: (r) => r.kind === "video" && r.model in FAL_PRICES.rows,
  estimate(r, sheet, refs) {
    const p = plan(r);
    if ("ok" in p) return p;
    if (refs > 0) return refuse("this endpoint takes no reference pictures");
    const c = price(r, p.seconds);
    return typeof c === "number" ? { ok: true, estimate: c } : c;
  },
  async generate(c, r, sheet) {
    const p = plan(r);
    if ("ok" in p) return p;
    if (c.references.length > 0) return refuse(
      "this endpoint takes no reference pictures");
    const cost = price(r, p.seconds);
    if (typeof cost !== "number") return cost;
    const got = await runQueued(c, spec(r, sheet.prompt, sheet.seed, p),
      "fal");
    if (!got.ok) return got;
    return { ok: true, made: { bytes: got.got.bytes, extension: "mp4",
      model: r.model, cost, costBasis: "by table",
      providerRequestId: got.got.id,
      ...(got.got.units ? { billableUnits: got.got.units } : {}) } };
  },
};
