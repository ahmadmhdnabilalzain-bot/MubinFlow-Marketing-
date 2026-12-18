// Pictures and film through Higgsfield. Written from the pages at
// https://docs.higgsfield.ai/docs/ (quickstart, authentication,
// requests, polling, errors, rate limits, billing and retention, file
// uploads, idempotency, headers, the model pages under /models/) and
// the console's model list at https://open.higgsfield.ai/explore, read
// on 2026-12-06. The pages say: `Authorization: Key <id>:<secret>`; a
// submit to https://api.higgsfield.ai/<endpoint id> answers `queued`
// with status and cancel addresses; poll until completed, failed, nsfw
// or canceled; failed and nsfw are not charged; a cancel works only
// while queued; `Idempotency-Key` makes a retried submit one request;
// `Hf-Expires-After` (3600 or more) shortens how long files are kept;
// inputs are public HTTPS addresses, made by a presigned upload that
// takes no Higgsfield credentials; `POST /estimate/<id>` quotes a
// request. They do not say: a price for a size, a length or a
// workflow (the console shows one rate for a family), pixels for a K
// tier, a mark in the file, a model version, or whether a quote is
// billed. The key is the secret `<id>:<secret>`; it goes in one header.
import { randomUUID } from "node:crypto";
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import {
  errorWords, keyRefused, providerWords, refuse,
} from "./answer";
import { isPicture } from "./hf-catalogue";
import { HIGGSFIELD_PRICES } from "./prices-higgsfield";
import { hfFileType, hfUpload } from "./higgsfield-files";
import { readQuote } from "./hf-quote";
import { planHiggsfield, whyNot, type HfPlan } from "./higgsfield-plan";
import { runQueued, type QueueSpec } from "./queue-film";
import type { CallContext, Failure, MediaAdapter } from "./types";

const API = "https://api.higgsfield.ai";
const MARK = "Higgsfield's terms (section 6.4, 2026-10-23) say it may "
  + "embed watermarks or provenance signals such as C2PA, and does not "
  + "warrant that any is applied or persists";

/** Seconds a finished file is kept: at least 3600 (the page's floor). */
export const HF_KEEP_SECONDS = 3600;
const keep = (c: CallContext) => String(Math.max(HF_KEEP_SECONDS,
  Math.floor(c.keepSeconds ?? HF_KEEP_SECONDS)));

const spec = (c: CallContext, id: string, body: object,
  pic: boolean): QueueSpec => ({
  hosts: ["api.higgsfield.ai"], submitUrl: `${API}/${id}`,
  headers: { "content-type": "application/json",
    "idempotency-key": randomUUID(), "hf-expires-after": keep(c) },
  body, noun: pic ? "picture" : "film", cancelMethod: "POST",
  addresses: (j) => j.request_id && j.status_url && j.cancel_url
    ? { id: j.request_id, status: j.status_url, result: j.status_url,
      cancel: j.cancel_url } : null,
  state: (j) => j.status === "completed" ? "done"
    : ["failed", "nsfw", "canceled"].includes(j.status)
      ? { failed: `${j.status}${j.error ? ` (${j.error})` : ""}` }
      : "waiting",
  fileUrl: (j) => j.video?.url ?? firstImage(j.images),
  pollMs: pic ? 3000 : 5000,
});

/** The first image that has an address: a batch may hold errors. */
const firstImage = (l: unknown): string | undefined => Array.isArray(l)
  ? l.find((x) => typeof x?.url === "string")?.url : undefined;

/** The provider's own quote for this plan, in micros, rounded up: a
 * `usd` figure when the answer has one, else the rate text the
 * estimate endpoint gives for Happy Wan (see hf-quote.ts). */
async function quote(c: CallContext, p: HfPlan):
Promise<number | Failure> {
  let res;
  try {
    res = await c.http({ method: "POST",
      url: `${API}/estimate/${p.model.id}`,
      headers: { "content-type": "application/json",
        authorization: `Key ${c.key}` }, body: JSON.stringify(p.body) });
  } catch { return refuse("higgsfield: the quote was not answered; "
    + "nothing was sent for making"); }
  if (res.status === 401) return keyRefused("higgsfield", "");
  if (res.status !== 200) return providerWords(`higgsfield ${
    errorWords(res, c.key)}: no quote`);
  return readQuote(new TextDecoder().decode(res.body), p);
}

export const higgsfield: MediaAdapter = {
  provider: "higgsfield", table: HIGGSFIELD_PRICES,
  makes: (r: MarketingMediaRequest) => r.kind === "image"
    || r.kind === "video",
  estimate(r, sheet, _refs, env) {
    const bad = whyNot(r);
    if (bad) return refuse(bad);
    const p = planHiggsfield(r, sheet, env.ceilings, []);
    return "cap" in p ? { ok: true, estimate: p.cap } : p;
  },
  async generate(c, r, sheet) {
    const bad = whyNot(r);
    if (bad) return refuse(bad);
    const first = planHiggsfield(r, sheet, c.ceilings, []);
    if (!("cap" in first)) return first;
    const urls: string[] = [];
    for (const [i, ref] of c.references.entries()) {
      const u = await hfUpload(c, API, ref, i);
      if (typeof u !== "string") return u;
      urls.push(u);
    }
    const p = planHiggsfield(r, sheet, c.ceilings, urls);
    if (!("cap" in p)) return p;
    const q = await quote(c, p);
    if (typeof q !== "number") return q;
    if (q > p.cap) return refuse(`higgsfield quotes ${q} millionths of `
      + `a dollar; the estimate allows ${p.cap}: nothing was made`);
    const got = await runQueued(c, spec(c, p.model.id, p.body,
      isPicture(p.model)), "higgsfield");
    if (!got.ok) return got;
    return { ok: true, made: { bytes: got.got.bytes, mark: MARK,
      extension: hfFileType(got.got.bytes), model: r.model,
      cost: q, costBasis: "quote", providerRequestId: got.got.id } };
  },
};


