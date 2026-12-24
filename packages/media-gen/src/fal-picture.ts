// The fal body of a picture, in each allowed model's own fields and
// sizes (LEDGER 4zm, 4pc). Sizes come from what is already on record:
// Nano Banana 3's ratio table, Flux 3.1's ratios in fal's schema, and
// Muse Image 2's reach in the craft table.
import craft from "../../../org/craft-handover.json";
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { refuse } from "./answer";
import { refuseArabic } from "./arabic-guard";
import { FAL_ENDPOINTS } from "./fal-ops";
import { pickNb3Size } from "./fal-sizes";
import type { Sheet } from "./sheet";
import type { CallContext, Failure } from "./types";

type Ref = CallContext["references"][number];
type Body = Record<string, unknown> | Failure;
type Size = { w: number; h: number };
const uri = (x: Ref) => `data:${x.mime};base64,${x.data}`;
const no4k = (s: Size, ask: string) => refuse("4K is not made until the "
  + `owner says so (4vz): ${s.w}x${s.h} needs it, ${ask}`);

function nanoBanana({ w, h }: Size, sheet: Sheet): Body {
  const size = pickNb3Size(w, h);
  if (!size) return refuse(`no ratio of Nano Banana 3 holds ${w}x${h}`);
  if (size.tier === "4K") return no4k({ w, h },
    "ask for 2048 pixels or less");
  return { aspect_ratio: size.ratio, resolution: size.tier,
    num_images: sheet.images ?? 1, thinking_level: "minimal",
    ...(sheet.seed === undefined ? {} : { seed: sheet.seed }) };
}

const FLUX = "blackforestlabs/flux-3.1/text-to-image";
const fluxRatios = () => {
  const on = FAL_ENDPOINTS[FLUX]!.params.aspect_ratio!.e as string[];
  return on.filter((r) => r !== "auto");
};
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

const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;

/** fal renders Muse Image 2 from a ratio alone, at about 2.4 MP. */
function museImage({ w, h }: Size, sheet: Sheet): Body {
  const most = craft.pictureModels.people.coversPixels;
  if (w * h > most) return refuse(`Muse Image 2 is asked by ratio and `
    + `renders ${most} pixels at most: ${w}x${h} is more; name another `
    + "model");
  if (w > 4 * h || h > 4 * w) return refuse(`Muse Image 2 takes ratios `
    + `from 1:4 to 4:1, not ${w}x${h}`);
  const g = gcd(w, h);
  return { aspect_ratio: `${w / g}:${h / g}`,
    num_images: sheet.images ?? 1 };
}

const MODELS: Record<string, { name: string; mask: boolean;
  fields: (s: Size, sheet: Sheet) => Body }> = {
  nano_banana_3: { name: "Nano Banana 3", mask: true, fields: nanoBanana },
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
  const sized = m.fields({ w, h }, sheet);
  if ((sized as Failure).ok === false) return sized;
  return { prompt: sheet.prompt, ...sized,
    output_format: r.asked.format === "jpg" ? "jpeg" : "png",
    ...(fn === "edit" ? { image_urls: refs.filter((x) => x !== mask)
      .map(uri) } : {}),
    ...(fn === "edit" && mask ? { mask_url: uri(mask) } : {}) };
}
