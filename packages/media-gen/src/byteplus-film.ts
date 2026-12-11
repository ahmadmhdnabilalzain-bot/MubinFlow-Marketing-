// Film from BytePlus's Seedance (2.5 first). Written from
// https://ai.byteplus.com/ark/region:ap-southeast-1/docs/
// create-video-generation-task-api, /get-video-generation-task-api
// and https://docs.byteplus.com/en/docs/modelark/model-pricing, read
// on 2026-12-11. The pages say: POST /contents/generations/tasks makes
// a task, GET /contents/generations/tasks/{id} reads it; status is
// queued, running, succeeded, failed, expired or cancelled; a finished
// task holds content.video_url (valid 24 hours; for 2.5 it can be
// downloaded 100 times) and usage.completion_tokens; 2.5 takes 4 to 30
// seconds and 480p, 720p, 1080p or 4k (2.5-flash: 480p, 720p; 2.0: 4
// to 15 seconds); ratios 16:9 4:3 1:1 3:4 9:16 21:9 or adaptive (2.5
// with a first frame takes adaptive only); 24 frames a second;
// `generate_audio` defaults to true; `watermark` defaults to false;
// reference pictures need role reference_image, a first and last
// frame need first_frame and last_frame; an account needs a balance
// above USD 30 (or a savings plan) to enable 2.5 and 2.0; a failed
// or moderated film is not billed. It does not say: how long a task
// takes, a prompt length limit, the image types a film accepts (three
// common types are sent here), or Arabic speech or lettering in film.
// Not built here: video or audio input, draft mode, edit and extend
// (the page lists dearer rates and a minimum token count for them).
import { z } from "zod";
import {
  keyRefused, providerWords, refuse, scrub, unknownCharge,
} from "./answer";
import {
  BYTEPLUS_BASE, byteplusHeaders, byteplusWords, dataAddress, readInput,
  type ByteplusCall,
} from "./byteplus-common";
import { filmPlan, type FilmIn, type FilmModel } from "./byteplus-film-plan";
import { priceOf } from "./prices";
import { BYTEPLUS_PRICES as T } from "./prices-byteplus";
import type { Failure, Made } from "./types";

export type { FilmModel };
const PIC = z.object({ mime: z.enum(["image/jpeg", "image/png",
  "image/webp"]), data: z.string() });
export const SeedanceInput = z.object({
  model: z.enum(["dreamina-seedance-2-5-260628",
    "dreamina-seedance-2-5-flash-261115", "dreamina-seedance-2-0-260128",
    "dreamina-seedance-2-0-fast-260128",
    "dreamina-seedance-2-0-mini-260615"]),
  prompt: z.string().min(1, "a prompt is needed"),
  resolution: z.enum(["480p", "720p", "1080p", "4k"]).default("720p"),
  ratio: z.enum(["16:9", "4:3", "1:1", "3:4", "9:16", "21:9",
    "adaptive"]),
  seconds: z.number().int(),
  audio: z.boolean().default(true),
  firstFrame: PIC.optional(), lastFrame: PIC.optional(),
  references: z.array(PIC).default([]),
  seed: z.number().int().min(-1).max(2_147_483_647).optional(),
  watermark: z.boolean().default(false),
  /** The most the caller will pay for this call, in micros. */
  budgetMicros: z.number().int().positive(),
});
export type SeedanceRequest = z.input<typeof SeedanceInput>;

/** The price in micros before the call, or a refusal. */
export function estimateSeedance(raw: unknown):
{ ok: true; estimate: number } | Failure {
  const r = readInput(SeedanceInput, raw);
  if (!r.ok) return refuse(`byteplus film: ${r.message}`);
  const p = filmPlan(r.value);
  if (typeof p === "string") return refuse(`byteplus: ${p}`);
  return { ok: true, estimate: Math.ceil(priceOf(T, p.row, p.tokens)) };
}

function bodyOf(i: FilmIn, ratio: string): string {
  const img = (p: { mime: string; data: string }, role: string) =>
    ({ type: "image_url", role, image_url: { url: dataAddress(p) } });
  const refs = i.references.map((p) => img(p, "reference_image"));
  return JSON.stringify({ model: i.model, resolution: i.resolution,
    ratio, duration: i.seconds, generate_audio: i.audio,
    watermark: i.watermark, ...(i.seed === undefined ? {}
      : { seed: i.seed }),
    content: [{ type: "text", text: i.prompt },
      ...(i.firstFrame ? [img(i.firstFrame, "first_frame")] : []),
      ...(i.lastFrame ? [img(i.lastFrame, "last_frame")] : []), ...refs] });
}

type Task = { id?: string; status?: string; content?: { video_url?: string };
  usage?: { completion_tokens?: number };
  error?: { code?: string; message?: string } | null };

const parse = (b: Uint8Array): Task | null => {
  try { return JSON.parse(new TextDecoder().decode(b)) as Task; } catch {
    return null;
  }
};

/** Makes one film: the price is checked, one task is created, then
 * read until it ends. A task is never created twice. */
export async function makeSeedance(c: ByteplusCall, raw: unknown):
Promise<{ ok: true; made: Made } | Failure> {
  const r = readInput(SeedanceInput, raw);
  if (!r.ok) return refuse(`byteplus film: ${r.message}`);
  const p = filmPlan(r.value);
  if (typeof p === "string") return refuse(`byteplus: ${p}`);
  const table = Math.ceil(priceOf(T, p.row, p.tokens));
  if (table > r.value.budgetMicros) return refuse(`byteplus: the table `
    + `price ${table} micros is above the budget ${r.value.budgetMicros}`);
  const id = await create(c, bodyOf(r.value, p.ratio));
  if (typeof id !== "string") return id;
  return finish(c, id, r.value, p, table);
}

async function create(c: ByteplusCall, body: string):
Promise<string | Failure> {
  let res;
  try {
    res = await c.http({ method: "POST", headers: byteplusHeaders(c),
      url: `${BYTEPLUS_BASE}/contents/generations/tasks`, body });
  } catch {
    return unknownCharge("byteplus: the call went out and no answer came; "
      + "whether a task was made is not known");
  }
  if (res.status === 401 || res.status === 403) {
    return keyRefused("byteplus", "the byteplus key");
  }
  if (res.status < 200 || res.status > 299) {
    return providerWords(byteplusWords(res, c.key));
  }
  return parse(res.body)?.id ?? providerWords("byteplus: no task id came");
}

async function finish(c: ByteplusCall, id: string, i: FilmIn,
  p: { tokens: number; row: string }, table: number):
  Promise<{ ok: true; made: Made } | Failure> {
  const tries = Math.max(1, Math.ceil(c.timeoutMs / 5000));
  for (let n = 0; n < tries; n++) {
    let t: Task | null;
    try {
      t = parse((await c.http({ method: "GET", headers: byteplusHeaders(c),
        url: `${BYTEPLUS_BASE}/contents/generations/tasks/${id}` })).body);
    } catch { t = null; }
    if (t?.status === "succeeded") return download(c, id, t, i, p, table);
    if (t && ["failed", "expired", "cancelled"].includes(t.status ?? "")) {
      return providerWords(scrub(`byteplus: the task ${t.status}${t.error
        ? ` (${[t.error.code, t.error.message].filter(Boolean).join(": ")})`
        : ""}; a film that is not made is not billed`, c.key));
    }
    await c.sleep(5000);
  }
  return unknownCharge(`byteplus: task ${id} was not finished in time; it `
    + "may still finish and be billed, read it by this id");
}

async function download(c: ByteplusCall, id: string, t: Task, i: FilmIn,
  p: { tokens: number; row: string }, table: number):
  Promise<{ ok: true; made: Made } | Failure> {
  const url = t.content?.video_url;
  if (!url) return providerWords("byteplus: the task holds no film address");
  // The address is signed; the key is not sent to the file host.
  let res;
  try {
    res = await c.http({ method: "GET", url, headers: {} });
  } catch {
    return providerWords(`byteplus: the film of task ${id} could not be `
      + "fetched; its address lasts 24 hours");
  }
  if (res.status < 200 || res.status > 299) return providerWords(
    `byteplus: the film address answered HTTP ${res.status}`);
  const used = t.usage?.completion_tokens;
  const cost = used === undefined ? table
    : Math.ceil(priceOf(T, p.row, used));
  return { ok: true, made: { bytes: res.body, extension: "mp4",
    model: i.model, cost, costBasis: used === undefined ? "by table"
      : "usage", providerRequestId: id,
    ...(i.watermark ? { mark: "an AI Generated mark bottom right, as "
      + "BytePlus states for watermark true" } : {}),
    billableUnits: `${used ?? p.tokens} film tokens` } };
}
