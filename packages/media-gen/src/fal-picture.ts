// The fal body of a picture, in each allowed model's own fields and
// sizes (LEDGER 4zm, 4pc). Sizes come from what is already on record:
// Nano Banana 3's ratio table, Flux 3.1's ratios in fal's schema, and
// Muse Image 2's exact size field with the maker's pixel range.
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { refuse } from "./answer";
import { refuseArabic } from "./arabic-guard";
import { LIMITS } from "./prompt-limits";
import { pickNb3Size } from "./fal-sizes";
import type { Sheet } from "./sheet";
import type { CallContext, Failure } from "./types";

type Ref = CallContext["references"][number];
type Body = Record<string, unknown> | Failure;
type Size = { w: number; h: number };
const uri = (x: Ref) => `data:${x.mime};base64,${x.data}`;
const no4k = (s: Size, ask: string) => refuse("4K is not made until the "
  + `owner says so (4vz): ${s.w}x${s.h} needs it, ${ask}`);

function nanoBanana({ w, h }: Size, sheet: Sheet,
  r: MarketingMediaRequest): Body {
  const size = pickNb3Size(w, h);
  if (!size) return refuse(`no ratio of Nano Banana 3 holds ${w}x${h}`);
  if (size.tier === "4K") return no4k({ w, h },
    "ask for 2048 pixels or less");
  return { aspect_ratio: size.ratio, resolution: size.tier,
    num_images: sheet.images ?? 1, thinking_level: r.thinking ?? "medium",
    ...(sheet.seed === undefined ? {} : { seed: sheet.seed }) };
}

const fluxRatios = () =>
  LIMITS.flux.aspects!.filter((r) => r !== "auto");
const near = (ratio: string, w: number, h: number) => {
  const [a, b] = ratio.split(":").map(Number) as [number, number];
  return Math.abs(a / b - w / h) <= 0.01 * (a / b);
};

/** A tier holds the pixels of its square: 1024 for 1k, 2048 for 2k. */
function flux({ w, h }: Size, sheet: Sheet): Body {
  if ((sheet.images ?? 1) !== 1) return refuse("Flux 3.1 makes one "
    + "picture a call");
  const ratio = fluxRatios().find((r) => near(r, w, h));
  if (!ratio) return refuse(`no ratio of Flux 3.1 holds ${w}x${h}`);
  if (w * h > 2048 ** 2) return no4k({ w, h },
    "ask for the pixels of a 2048 square or less");
  return { aspect_ratio: ratio,
    resolution: w * h <= 1024 ** 2 ? "1k" : "2k" };
}

// The maker's reach for an exact size (docs/benchmarks/makers,
// picture-muse-image-2-road). It rounds each side up to a multiple of
// 16, so a returned picture can be a few pixels larger than asked.
const MUSE_PIXELS = { least: 262_144, most: 4_608_000 };

function museImage({ w, h }: Size, sheet: Sheet): Body {
  const { least, most } = MUSE_PIXELS;
  if (w * h < least || w * h > most) return refuse(`Muse Image 2 renders `
    + `${least} to ${most} pixels: ${w}x${h} is outside that`);
  if (w > 4 * h || h > 4 * w) return refuse(`Muse Image 2 takes ratios `
    + `from 1:4 to 4:1, not ${w}x${h}`);
  return { image_size: { width: w, height: h },
    num_images: sheet.images ?? 1 };
}

const MODELS: Record<string, { name: string; mask: boolean; clear?: boolean;
  fields: (s: Size, sheet: Sheet, r: MarketingMediaRequest) => Body }> = {
  nano_banana_3: { name: "Nano Banana 3", mask: true, clear: true,
    fields: nanoBanana },
  flux_3_1: { name: "Flux 3.1", mask: false, fields: flux },
  muse_image_2: { name: "Muse Image 2", mask: false, fields: museImage },
};

export function pictureBody(model: string, fn: string,
  r: MarketingMediaRequest, sheet: Sheet, refs: Ref[]): Body {
  const m = MODELS[model];
  if (!m) return refuse(`no picture body is written for ${model}`);
  const ar = refuseArabic(`a picture from ${m.name}`, sheet.prompt);
  if (ar) return ar;
  const { width: w, height: h } = r.asked;
  if (!w || !h) return refuse("a picture is asked for with width and "
    + "height");
  const mask = refs.find((x) => x.role === "mask");
  if (mask && !m.mask) return refuse(`${m.name} takes no mask`);
  const clear = r.background === "transparent";
  if (clear && !m.clear) return refuse(`${m.name} makes no transparent `
    + "background: ask Nano Banana 3");
  if (clear && r.asked.format === "jpg") return refuse("a transparent "
    + "background is made as png: a jpg holds no alpha");
  const sized = m.fields({ w, h }, sheet, r);
  if ((sized as Failure).ok === false) return sized;
  return { prompt: sheet.prompt, ...sized,
    ...(r.background === undefined || !m.clear ? {}
      : { background: r.background }),
    output_format: r.asked.format === "jpg" ? "jpeg" : "png",
    ...(fn === "edit" ? { image_urls: refs.filter((x) => x !== mask)
      .map(uri) } : {}),
    ...(fn === "edit" && mask ? { mask_url: uri(mask) } : {}) };
}
