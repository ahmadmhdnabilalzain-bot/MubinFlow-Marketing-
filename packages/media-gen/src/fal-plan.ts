// From a request sheet to one fal operation (LEDGER 4pa, 4pc): which
// function of the model the references call for, and the body, checked
// against the endpoint's schema. The functions a sheet cannot carry
// (a source film, layers, segment, upsample, ...) are typed operations
// in `fal-run.ts`. A model not on org/gen-models.json is refused.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { refuse } from "./answer";
import { refuseArabic } from "./arabic-guard";
import { falCost } from "./fal-cost";
import {
  FAL_ENDPOINTS, falEndpoint, validateFal,
} from "./fal-ops";
import { genModelOf, whyNotAllowed } from "./gen-models";
import { pickNb3Size } from "./fal-sizes";
import type { Sheet } from "./sheet";
import type { CallContext, Failure } from "./types";

export type FalPlan = { endpoint: string; fn: string; model: string;
  body: Record<string, unknown>; cost: number };

type Ref = CallContext["references"][number];
const VIDEO_RATIOS: [string, number][] = [["21:9", 21 / 9],
  ["16:9", 16 / 9], ["4:3", 4 / 3], ["1:1", 1], ["3:4", 3 / 4],
  ["9:16", 9 / 16]];
const failed = (b: object): b is Failure =>
  (b as Failure).ok === false;
const uri = (x: Ref) => `data:${x.mime};base64,${x.data}`;

function videoBody(model: string, fn: string, r: MarketingMediaRequest,
  sheet: Sheet, refs: Ref[], roles: (string | undefined)[]):
Record<string, unknown> | Failure {
  const { width: w, height: h, lengthSeconds: len } = r.asked;
  if (!w || !h || !len) return refuse("a film is asked for with width, "
    + "height and length in seconds");
  const ratio = VIDEO_RATIOS.find(([, v]) => Math.abs(w / h - v)
    < 0.01 * v);
  if (!ratio) return refuse(`a ${w}x${h} film is none of the ratios `
    + "21:9, 16:9, 4:3, 1:1, 3:4 and 9:16");
  const body: Record<string, unknown> = { prompt: sheet.prompt,
    aspect_ratio: ratio[0], duration: Math.ceil(len - 1e-9) };
  const short = Math.min(w, h);
  if (model === "muse_video_2_0") {
    if (short > 720) return refuse("muse_video_2_0 makes 720p at most: "
      + "ask for happy_wan for a larger film");
    body.resolution = "720p";
  } else {
    if (short > 1080) return refuse("happy_wan makes 1080p at most");
    body.resolution = short <= 480 ? "480p" : short <= 720 ? "720p"
      : "1080p";
    body.audio = sheet.sound === true;
  }
  const pics = refs.map(uri);
  if (fn === "image-to-video" && model === "muse_video_2_0") {
    if (roles.includes("last-frame")) return refuse("muse_video_2_0 takes "
      + "a first picture and no last frame: ask for happy_wan");
    body.image_url = pics[0];
  } else if (fn === "image-to-video") {
    refs.forEach((x, i) => {
      body[roles[i] === "last-frame" ? "end_image_url"
        : "start_image_url"] = uri(x);
    });
  } else if (fn === "reference-to-video") body.reference_image_urls = pics;
  return body;
}

function pictureBody(fn: string, r: MarketingMediaRequest, sheet: Sheet,
  refs: Ref[]): Record<string, unknown> | Failure {
  const ar = refuseArabic("a picture from Nano Banana 3", sheet.prompt);
  if (ar) return ar;
  const { width: w, height: h } = r.asked;
  if (!w || !h) return refuse("a picture is asked for with width and "
    + "height");
  const size = pickNb3Size(w, h);
  if (!size) return refuse(`no ratio of Nano Banana 3 holds ${w}x${h}`);
  const body: Record<string, unknown> = { prompt: sheet.prompt,
    aspect_ratio: size.ratio, resolution: size.tier,
    num_images: sheet.images ?? 1,
    output_format: r.asked.format === "jpg" ? "jpeg" : "png",
    thinking_level: "minimal" };
  if (sheet.seed !== undefined) body.seed = sheet.seed;
  if (fn === "edit") {
    const mask = refs.find((x) => x.role === "mask");
    body.image_urls = refs.filter((x) => x !== mask).map(uri);
    if (mask) body.mask_url = uri(mask);
  }
  return body;
}

/** The plan of a request, or why it cannot be made. */
export function planFal(r: MarketingMediaRequest, sheet: Sheet,
  refs: Ref[], roles: (string | undefined)[]): FalPlan | Failure {
  const kind = r.kind === "image" ? "picture" : "video";
  if (r.kind !== "image" && r.kind !== "video") return refuse(
    "fal makes pictures and film only");
  const off = whyNotAllowed(kind, r.model);
  if (off) return refuse(off);
  const model = genModelOf(kind, r.model)!;
  const named = FAL_ENDPOINTS[r.model]?.fn;
  const pics = refs.filter((x) => x.role !== "mask");
  const fn = named ?? (kind === "picture" ? (refs.length ? "edit"
    : "generate") : roles.some((x) => x === "first-frame"
    || x === "last-frame") ? "image-to-video" : pics.length
    ? "reference-to-video" : "text-to-video");
  const endpoint = falEndpoint(model, fn);
  if (!endpoint) return refuse(`${model} has no function ${fn}`);
  if (kind === "video" && roles.some((x) => x === "first-frame"
    || x === "last-frame") && roles.some((x) => x !== "first-frame"
    && x !== "last-frame")) return refuse("a first or last frame cannot "
    + "be mixed with reference pictures");
  const body = kind === "picture" ? pictureBody(fn, r, sheet, refs)
    : videoBody(model, fn, r, sheet, refs, roles);
  if (failed(body)) return body;
  const v = validateFal(endpoint, body);
  if (!v.ok) return refuse(v.message);
  const cost = falCost(endpoint, v.body, { inputPictures: refs.length });
  return typeof cost === "number" ? { endpoint, fn, model, body: v.body,
    cost } : refuse(cost);
}
