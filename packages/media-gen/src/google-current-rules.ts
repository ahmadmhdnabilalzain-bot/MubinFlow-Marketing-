// What Nano Banana 3 takes: the sizes, the options of one call and the
// reasons a call is refused before it is sent. Each rule is one the
// pages state (see the header of google-current-image.ts).
import type { CallContext } from "./types";
import { NB3_IMAGE_TOKENS } from "./prices-google-current";

export type Tier = keyof typeof NB3_IMAGE_TOKENS;
export type Thinking = "minimal" | "medium" | "high";
/** `layer_split` is no field of the call: it is a request of words. */
export type Nb3Task = "upscale" | "svg_layering" | "layer_split";
/** Each ratio's 1K, 2K and 4K pixel size, from the page's table. */
export const RATIOS: Record<string, [string, string, string]> = {
  "1:1": ["1024x1024", "2048x2048", "4096x4096"],
  "1:4": ["512x2048", "1024x4096", "2048x8192"],
  "1:8": ["352x2816", "704x5632", "1408x11264"],
  "2:3": ["832x1248", "1664x2496", "3328x4992"],
  "3:2": ["1248x832", "2496x1664", "4992x3328"],
  "3:4": ["864x1152", "1752x2336", "3504x4672"],
  "4:1": ["2048x512", "4096x1024", "8192x2048"],
  "4:3": ["1152x864", "2336x1752", "4672x3504"],
  "4:5": ["895x1120", "1817x2272", "3634x4544"],
  "5:4": ["1120x895", "2272x1817", "4544x3634"],
  "8:1": ["2816x352", "5632x704", "11264x1408"],
  "9:16": ["756x1344", "1530x2720", "3060x5440"],
  "16:9": ["1344x756", "2720x1530", "5440x3060"],
  "21:9": ["1493x640", "3061x1312", "6122x2624"],
};
const TIERS: Tier[] = ["1K", "2K", "4K"];
export const MAX_REFERENCES = 14;
/** The most output tokens one call may make, from the Cloud page. */
const MAX_OUTPUT_TOKENS = 65_536;

const dims = (s: string) => s.split("x").map(Number) as [number, number];

/** The ratio and smallest size that hold the picture asked for. 8K is
 * never picked: it is asked for by name (see `Nb3Options.tier`). */
export function pickNb3Size(w: number, h: number):
{ ratio: string; tier: Tier } | null {
  for (const [ratio, sizes] of Object.entries(RATIOS)) {
    const [bw, bh] = dims(sizes[0]);
    if (Math.abs(bw / bh - w / h) > 0.01 * (bw / bh)) continue;
    for (let i = 0; i < 3; i++) {
      const [sw, sh] = dims(sizes[i]!);
      if (sw >= w && sh >= h) return { ratio, tier: TIERS[i]! };
    }
  }
  return null;
}

/** What one Nano Banana 3 call is told. A reference with role `mask`
 * is the mask; with a mask, the one with role `base` (else the first
 * other picture) is the base and the rest are untagged references. */
export type Nb3Options = {
  prompt: string; ratio?: string; tier?: Tier; thinking?: Thinking;
  mime?: "image/png" | "image/jpeg";
  background?: "auto" | "transparent" | "opaque";
  task?: Nb3Task;
  /** The pictures a layer split or a layered svg is to hold. */
  layers?: number;
  refs: CallContext["references"];
};

/** How many pictures a call makes, or why that is not known. */
export function nb3Outputs(o: Pick<Nb3Options, "task" | "layers" | "refs">):
number | string {
  const pics = o.refs.filter((x) => x.role !== "mask").length;
  if (o.task === "upscale") return pics;
  if (o.task === "layer_split") {
    const n = o.layers;
    return n !== undefined && Number.isInteger(n) && n >= 3 && n <= 6 ? n
      : "a layer split takes 3 to 6 layers: say how many";
  }
  if (o.task === "svg_layering") {
    return o.layers !== undefined && Number.isInteger(o.layers)
      && o.layers >= 1 ? o.layers : "google bills each raster layer of a "
      + "layered svg: say how many layers are asked";
  }
  return 1;
}

function maskRefusal(o: Nb3Options): string | null {
  const masks = o.refs.filter((x) => x.role === "mask");
  if (masks.length === 0) return null;
  const pics = o.refs.filter((x) => x.role !== "mask");
  if (masks.length > 1) return "google takes one mask in a call";
  if (pics.length < 1) return "a mask needs a base picture beside it";
  if (masks[0]!.mime !== "image/png") return "a mask is a png: google "
    + "refuses jpeg";
  if (pics.filter((x) => x.role === "base").length > 1) return "google "
    + "takes one base picture with a mask";
  if (o.task) return `a mask edit joins no task: google refuses it with `
    + o.task;
  if (o.tier === "4K" || o.tier === "8K") return "a mask edit is 2K at "
    + "most: google refuses 4K and 8K with a mask";
  return null;
}

function upscaleRefusal(o: Nb3Options): string | null {
  const pics = o.refs.filter((x) => x.role !== "mask");
  if (o.prompt !== "") return "an upscale takes pictures and no words";
  if (o.ratio !== undefined) return "an upscale keeps each picture's "
    + "ratio: none is set";
  if (pics.length < 1) return "an upscale takes 1 to 14 pictures";
  if (o.tier === "1K") return "an upscale goes to 2K, 4K or 8K";
  if (o.thinking !== undefined) return "thinking has no effect on an "
    + "upscale: none is set";
  if (o.background !== undefined) return "google's pages give no "
    + "background for an upscale: none is set";
  return null;
}

function svgRefusal(o: Nb3Options): string | null {
  if (o.refs.length > 0) return "a layered svg is made from words alone "
    + "here: google's pages show no picture for it in this call";
  if (o.tier === "4K" || o.tier === "8K") return "a layered svg is 1K or "
    + "2K: google upsamples only the png preview at 4K";
  if (o.background !== undefined) return "google's pages give no "
    + "background for a layered svg: none is set";
  if (o.mime === "image/jpeg") return "a layered svg comes with a png "
    + "preview: jpeg is not asked";
  return null;
}

function splitRefusal(o: Nb3Options): string | null {
  if (o.refs.length !== 1) return "a layer split takes one source picture";
  if (o.prompt === "") return "a layer split needs words that name "
    + "each layer";
  if (o.mime !== "image/png") return "the layers of a split are png";
  if (o.background !== undefined && o.background !== "auto") return "a "
    + "layer split leaves the background to google: auto or none";
  return null;
}

/** Why these options cannot be sent, in plain words, or null. */
export function nb3Refusal(o: Nb3Options): string | null {
  if (o.ratio !== undefined && !(o.ratio in RATIOS)) return `google's page `
    + `lists no ratio ${o.ratio} for nano banana 3`;
  if (o.refs.length > MAX_REFERENCES) return "google takes 14 reference "
    + "pictures for a picture";
  if (o.background === "transparent" && o.mime === "image/jpeg") return "a "
    + "transparent picture is png: google refuses jpeg with it";
  const m = maskRefusal(o);
  if (m) return m;
  const t = o.task === "upscale" ? upscaleRefusal(o)
    : o.task === "svg_layering" ? svgRefusal(o)
      : o.task === "layer_split" ? splitRefusal(o) : null;
  if (t) return t;
  const n = nb3Outputs(o);
  if (typeof n === "string") return n;
  const tokens = n * NB3_IMAGE_TOKENS[o.tier ?? "1K"];
  return tokens > MAX_OUTPUT_TOKENS ? "that many pictures pass the "
    + "65536 output tokens google allows a call" : null;
}
