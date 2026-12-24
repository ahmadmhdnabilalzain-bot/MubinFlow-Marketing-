// The small words and the 2D pieces as one self-contained scene page:
// window.VIDEO and window.seek(t), the studio's scene contract.
import { FX_JS } from './fx';
import { faceFor } from './letters';
import { ARRIVAL_FRAMES, ARRIVAL_FROM, DRIFT_TO, FPS, SHAPES, filmWhite,
  clampColour, safeRect, trackingFor, type Box } from './rules';
import type { Plan } from './order';
import { CSS, PAGE_JS } from './page-runtime';

/** `words`: the piece's type; `back` and `front`: effects only, with
 * the hero's small words on the front. */
export type Layer = 'words' | 'back' | 'front';

export interface PageData {
  w: number; h: number; seconds: number; fps: number; frames: number;
  hits: [number, number]; layer: Layer; piece: Plan['piece'];
  safe: Box; cy: number; words: string; sub: string; initial: string;
  rtl: boolean; track: { words: number; sub: number };
  white: string; accent: string; primary: string; spark: string;
  smoke: string; arrivalFrames: number; arrivalFrom: number;
  drift: number; subTop?: number;
}

export interface Page { html: string; fonts: string[]; data: PageData }

const json = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

export function pageFor(p: Plan, layer: Layer, subTop?: number): Page {
  const [w, h] = SHAPES[p.shape];
  const safe = safeRect(p.shape);
  const words = faceFor(p.style, p.words);
  const sub = faceFor(p.style, p.sub ?? p.words);
  const data: PageData = {
    w, h, seconds: p.seconds, fps: FPS, frames: p.frames,
    hits: p.hitFrames, layer, piece: p.piece, safe,
    cy: safe.y + safe.h / 2, words: p.words, sub: p.sub ?? '',
    initial: [...p.words][0] ?? '', rtl: /[\u0600-\u06ff]/.test(p.words),
    track: { words: trackingFor(p.words, p.tracking),
      sub: trackingFor(p.sub ?? p.words, p.tracking) },
    white: filmWhite(p.brand.accent), accent: clampColour(p.brand.accent),
    primary: clampColour(p.brand.primary),
    spark: filmWhite(p.brand.accent, 0.35),
    smoke: filmWhite(p.brand.primary, 0.45),
    arrivalFrames: ARRIVAL_FRAMES, arrivalFrom: ARRIVAL_FROM,
    drift: DRIFT_TO, ...(subTop === undefined ? {} : { subTop }),
  };
  // no fallback family: a face that fails to load shows nothing, and
  // ready() refuses it
  const faces = [['tw', words.file], ['ts', sub.file]]
    .map(([n, f]) => `@font-face{font-family:${n};src:url(fonts/${f})}`)
    .join('');
  const html = `<!doctype html><meta charset="utf-8"><style>${faces}${CSS}`
    + `</style><canvas id="fx" width="${w}" height="${h}"></canvas>`
    + `<div id="stage"></div><script>const D=${json(data)};${FX_JS}`
    + `${PAGE_JS}</script>`;
  return { html, fonts: [...new Set([words.file, sub.file])], data };
}
