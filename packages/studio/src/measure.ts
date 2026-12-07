// The measuring pass before any render: every clip's text is laid out
// in the page at its rest frame and refused, with the box and the
// words, when it is cut, collides, is too small or sits on a weak
// ground. Arabic and English are measured the same way: by the words
// the page actually drew.
import { decodePng } from './pngcodec';
import type { TextBox } from './layout-probe';
import {
  checkCut, checkGround, checkOverlap, checkSize, DEFAULT_RULES,
  type Finding, type Ground, type LayoutRules,
} from './layout-check';
import type { MarketingStudioRenderer } from './renderer';
import type { Composition } from './schema';

export interface MeasureOptions {
  minPx?: number;
  minContrast?: number;
  /** Rest frame per clip id, where the writer knows better. */
  rest?: Record<string, number>;
}

type Clip = Composition['tracks'][0]['clips'][0];

const SETTLED = 0.95;
const TRIES = [0.5, 0.7, 0.35, 0.85, 0.2, 1];

const visible = (b: TextBox): boolean =>
  b.opacity > 0.05 && b.w > 0 && b.h > 0 && b.words.length > 0;

const faintest = (boxes: TextBox[]): number =>
  Math.min(1, ...boxes.map((b) => b.opacity));

/** The frame at which a clip's own text has settled: the first of a
 * few tries across the clip where all of it is fully drawn. */
async function restFrame(
  r: MarketingStudioRenderer, clip: Clip,
): Promise<{ frame: number; boxes: TextBox[] }> {
  let best = { frame: clip.from, boxes: [] as TextBox[], score: -1 };
  for (const t of TRIES) {
    const frame = clip.from + Math.round((clip.to - clip.from) * t);
    const boxes = (await r.layout(frame)).filter(visible);
    const mine = boxes.filter((b) => b.clip === clip.id);
    if (!mine.length) continue;
    const score = faintest(mine);
    if (score > best.score) best = { frame, boxes, score };
    if (score >= SETTLED) break;
  }
  return best;
}

async function groundAt(
  r: MarketingStudioRenderer, frame: number, canvasWidth: number,
): Promise<Ground> {
  const raw = decodePng(await r.background(frame));
  return { rgba: raw.rgba, width: raw.width, height: raw.height,
    scale: raw.width / canvasWidth };
}

export async function measureComposition(
  r: MarketingStudioRenderer, c: Composition, o: MeasureOptions = {},
): Promise<Finding[]> {
  const rules: LayoutRules = { canvas: c.canvas, safe: c.safe,
    minPx: o.minPx ?? DEFAULT_RULES.minPx,
    minContrast: o.minContrast ?? DEFAULT_RULES.minContrast };
  const out: Finding[] = [];
  const seen = new Set<string>();
  for (const clip of c.tracks.flatMap((t) => t.clips)) {
    const at = o.rest?.[clip.id];
    const { frame, boxes } = at === undefined ? await restFrame(r, clip)
      : { frame: at, boxes: (await r.layout(at)).filter(visible) };
    const mine = boxes.filter((b) => b.clip === clip.id);
    if (!mine.length) continue;
    const found: Finding[] = [...checkOverlap(boxes).filter((f) =>
      f.where.includes(`clip "${clip.id}" `))];
    const ground = await groundAt(r, frame, c.canvas.width);
    for (const b of mine) {
      found.push(...checkCut(b, rules), ...checkSize(b, rules),
        ...checkGround(b, ground, rules));
    }
    for (const f of found) {
      const key = `${f.where}|${f.message}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ where: `${f.where} at frame ${frame}`,
        message: f.message });
    }
  }
  return out;
}
