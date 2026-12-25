// Pictures and film through fal.ai's queue, for the three allowed
// models only (LEDGER 4pa, 4pc). Written from fal's queue pages and
// the models' own OpenAPI (fal-schemas.json), read on 2026-12-18. The
// pages say: submit to queue.fal.run with `Authorization: Key <key>`;
// poll the status address until COMPLETED; the result lives at the
// response address; `X-Fal-No-Retry: 1` stops a second run; `X-Fal-
// Store-IO: 0` keeps the payloads unstored. A failure is COMPLETED
// with an error. The cost is by table: fal's answer carries none.
import { alphaFault } from "./png-alpha";
import { paidRefusal } from "../../../tools/lib/guide-gate.mjs";
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { noPlan, refuse } from "./answer";
import { planFal } from "./fal-plan";
import { FAL_PRICES } from "./prices-fal";
import { runQueued, type QueueSpec } from "./queue-film";
import { genModelOf } from "./gen-models";
import type { MediaAdapter } from "./types";

const HOSTS = ["queue.fal.run", "queue.falrun.com"];

/** The queue spec of an endpoint and body; the reader is fal's. */
export const falSpec = (endpoint: string, body: object, noun: string):
QueueSpec => ({
  hosts: HOSTS, submitUrl: `https://queue.fal.run/${endpoint}`,
  headers: { "content-type": "application/json", "x-fal-no-retry": "1",
    "x-fal-store-io": "0" }, body, noun,
  addresses: (j) => j.request_id && j.status_url && j.response_url
    && j.cancel_url ? { id: j.request_id, status: j.status_url,
      result: j.response_url, cancel: j.cancel_url } : null,
  state: (j) => j.status === "COMPLETED" ? "done" : "waiting",
  fileUrl: (j) => j.video?.url ?? firstUrl(j.images ?? j.image),
  moreUrls: (j) => (Array.isArray(j.images) ? j.images.slice(1) : [])
    .map((x: any) => x?.url).filter((u: unknown) => typeof u === "string"),
  unitsHeader: "X-Fal-Billable-Units", pollMs: 5000,
});

const firstUrl = (l: unknown): string | undefined => Array.isArray(l)
  ? l.find((x) => typeof x?.url === "string")?.url
  : (l as { url?: string } | undefined)?.url;

const EXT = (b: Uint8Array) => b[0] === 0x89 ? "png"
  : b[0] === 0xff ? "jpg" : b[0] === 0x52 ? "webp" : "mp4";

export const falAdapter: MediaAdapter = {
  provider: "fal", table: FAL_PRICES,
  makes: (r: MarketingMediaRequest) => (r.kind === "image"
    || r.kind === "video") && genModelOf(r.kind === "image" ? "picture"
    : "video", r.model) !== undefined,
  estimate(r, sheet) {
    // Only the roles matter to the plan; the pictures are not read yet.
    const refs = (sheet.references ?? []).map((x) => ({ mime: "image/png",
      data: "", ...(x.role === "mask" || x.role === "first-frame"
        || x.role === "last-frame" ? { role: x.role } : {}) }));
    const p = planFal(r, sheet, refs, refs.map((x) => x.role));
    return "cost" in p ? { ok: true, estimate: p.cost } : p;
  },
  async generate(c, r, sheet) {
    const unplanned = noPlan(c.planId);
    if (unplanned) return unplanned;
    const unrecorded = paidRefusal(genModelOf(r.kind === "image"
      ? "picture" : "video", r.model) ?? r.model);
    if (unrecorded) return { ok: false, code: "render-refused",
      message: unrecorded };
    const p = planFal(r, sheet, c.references,
      c.references.map((x) => x.role));
    if (!("cost" in p)) return p;
    const noun = r.kind === "image" ? "picture" : "film";
    const got = await runQueued(c, falSpec(p.endpoint, p.body, noun), "fal");
    if (!got.ok) return got;
    const made = got.got;
    if (p.body.background === "transparent") {
      const bad = [made.bytes, ...made.more ?? []].map(alphaFault)
        .find((x) => x !== null);
      if (bad) return refuse(`the cut-out is not taken: ${bad}`);
    }
    return { ok: true, made: { bytes: made.bytes, extension: EXT(made.bytes),
      model: r.model, cost: p.cost, costBasis: "by table",
      providerRequestId: made.id,
      ...(p.uploads.length ? { uploads: p.uploads } : {}),
      ...(made.units ? { billableUnits: made.units } : {}),
      ...(made.stored ? { stored: made.stored } : {}),
      ...(made.more ? { images: [made.bytes, ...made.more].map((b) =>
        ({ bytes: b, mime: `image/${EXT(b)}`, extension: EXT(b) })) }
        : {}) } };
  },
};
