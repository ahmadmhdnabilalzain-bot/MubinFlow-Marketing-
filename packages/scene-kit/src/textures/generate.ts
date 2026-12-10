// Texture from a prompt: ask the image model, make the result tile,
// keep the best of a few tries, then work out the material maps.
// The model sits behind `TexturePort`, so tests use a stand-in and a
// host connects the real, paid one (see media-port.ts).
import { decodePng, encodePng } from "./png";
import { pbrFromAlbedo, type PbrOptions, type PbrSet } from "./pbr";
import { texturePrompt, type TextureSpec } from "./prompt";
import { resize, type Raster } from "./raster";
import { makeSeamless, seamScore, type Axes } from "./seamless";

/** One picture asked of an image model. */
export type TextureRequest = {
  prompt: string; width: number; height: number; seed?: number;
  /** A picture to restyle: a depth map, a render, a rough tile. */
  reference?: Uint8Array;
};
/** What the model gave back; cost in USD micros. */
export type TextureAnswer = { bytes: Uint8Array; costMicros: number };
export type TexturePort = (r: TextureRequest) => Promise<TextureAnswer>;

export type GenerateOptions = {
  /** Candidates to ask for; the best-tiling one is kept (1 to 4). */
  tries?: number;
  /** A tile scoring above this still shows a seam (see seamScore). */
  maxSeamScore?: number;
  /** Stop asking once this many micros are spent. */
  budgetMicros?: number;
  pbr?: PbrOptions;
};

export type TextureResult = {
  spec: TextureSpec; prompt: string; tile: Raster; png: Uint8Array;
  maps: PbrSet; seam: number; tries: number; costMicros: number;
};

const axesOf = (s: TextureSpec): Axes | null =>
  s.seamless === "none" ? null : (s.seamless ?? "both");

export async function generateTexture(port: TexturePort, spec: TextureSpec,
  o: GenerateOptions = {}): Promise<TextureResult> {
  const prompt = texturePrompt(spec);
  const w = spec.width ?? 1024, h = spec.height ?? w;
  const tries = Math.min(4, Math.max(1, o.tries ?? 2));
  const limit = o.maxSeamScore ?? 1.6, axes = axesOf(spec);
  let best: { tile: Raster; seam: number } | undefined;
  let spent = 0, made = 0;
  for (let i = 0; i < tries; i++) {
    if (o.budgetMicros !== undefined && spent >= o.budgetMicros) break;
    const seed = spec.seed === undefined ? undefined : spec.seed + i;
    const a = await port({ prompt, width: w, height: h,
      ...(seed === undefined ? {} : { seed }) });
    spent += a.costMicros; made++;
    let tile = decodePng(a.bytes);
    if (tile.w !== w || tile.h !== h) tile = resize(tile, w, h);
    if (axes) tile = makeSeamless(tile, axes);
    const seam = axes ? seamScore(tile, axes) : 1;
    if (!best || seam < best.seam) best = { tile, seam };
    if (seam <= limit) break;
  }
  if (!best) throw new Error("texture: the budget allowed no picture");
  return { spec, prompt, tile: best.tile, png: encodePng(best.tile),
    maps: pbrFromAlbedo(best.tile, o.pbr), seam: best.seam,
    tries: made, costMicros: spent };
}
