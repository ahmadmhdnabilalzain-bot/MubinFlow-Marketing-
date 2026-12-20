// T-warp: one line or two of type bent along an arc, a wave, a flag or
// a bulge. The block is drawn once as a whole run on a scratch canvas
// (so Arabic keeps its joins), then moved by the warp field.
import { defineComponent } from '../../component';
import { ease, progress } from '../../easing';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  cssFamily, dirOf, fitPx, linesOf, pickFont, safeHeight, safeWidth,
  widest,
} from '../../textkit';
import {
  KINDS, reachPx, warpPixels, type WarpKind, type WarpSpec,
} from './field';

interface Props {
  text: TextValue;
  size: number;
  y: number;
  kind: WarpKind;
  amount: number;
  cycles: number;
  period: number;
  buildIn: number;
  color: string;
}

/** Plain pixels kept free around the block, for the soft edge. */
const PAD = 8;

const lineHeight = (lang: string): number => (lang === 'ar' ? 1.3 : 1.08);

/** Strength at local frame f: 0 (flat) rising to the property. */
export function amountAt(pr: Props, f: number): number {
  const k = pr.buildIn > 0 ? ease('standard', progress(f, 0, pr.buildIn)) : 1;
  return pr.amount * k;
}

export interface Layout {
  px: number;
  lineH: number;
  w: number;
  h: number;
  margin: number;
  left: number;
  top: number;
  lines: string[];
}

/** Box of the canvas: the block plus the room the movement needs, put
 * inside the safe zone whatever the amount and y. */
export function layoutOf(pr: Props, ctx: Ctx): Layout {
  const lang = pr.text.lang;
  const room = safeWidth(ctx) - 2 * PAD;
  const size = fitPx(ctx, pr.text, pr.size, room);
  const px = size * pickFont(ctx.fonts, lang, 700).scale;
  const lineH = px * lineHeight(lang);
  const lines = linesOf(pr.text.text);
  const blockH = lines.length * lineH;
  // Room for the strongest amount the kind allows, not the one asked:
  // the box then does not change with the amount, so strength 0 draws
  // the flat block in the very same box.
  const reach = reachPx(pr.kind, pr.kind === 'bulge' ? 1.5 : 1, px, blockH);
  const margin = Math.ceil(reach) + PAD;
  const w = Math.min(safeWidth(ctx), Math.ceil(widest(ctx, pr.text, size))
    + 2 * PAD);
  const h = Math.ceil(blockH) + 2 * margin;
  // The block's own rows stay put whatever the margin is, so a bent
  // frame at amount 0 is the flat frame exactly; only a box that would
  // leave the safe zone moves it.
  const lo = ctx.safe.top + margin;
  const hi = ctx.safe.top + safeHeight(ctx) - margin - Math.ceil(blockH);
  const at = Math.round(ctx.safe.top + safeHeight(ctx) * pr.y - blockH / 2);
  const top = Math.min(hi, Math.max(lo, at)) - margin;
  return { px, lineH, w, h, margin, lines,
    left: ctx.safe.left + Math.floor((safeWidth(ctx) - w) / 2), top };
}

type Ctx2d = CanvasRenderingContext2D;

/** Each whole line is drawn by one fillText: shaped as one run. */
export function paintBlock(c: Ctx2d, pr: Props, lay: Layout, family: string,
  weight: number): void {
  const rtl = dirOf(pr.text.lang) === 'rtl';
  c.font = `${weight} ${lay.px}px ${family}`;
  c.direction = rtl ? 'rtl' : 'ltr';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = pr.color;
  lay.lines.forEach((line, i) => {
    c.fillText(line, lay.w / 2, lay.margin + (i + 0.5) * lay.lineH);
  });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const lang = pr.text.lang;
  const lay = layoutOf(pr, ctx);
  const font = pickFont(ctx.fonts, lang, 700);
  const spec: WarpSpec = { kind: pr.kind, amount: amountAt(pr, ctx.frame),
    size: lay.px, cycles: pr.cycles, w: lay.w, h: lay.h,
    phase: pr.period > 0 ? ctx.frame / pr.period : 0,
    rtl: dirOf(lang) === 'rtl' };
  const draw = (cv: HTMLCanvasElement): void => {
    const scratch = cv.ownerDocument.createElement('canvas');
    scratch.width = lay.w;
    scratch.height = lay.h;
    const flat = scratch.getContext('2d');
    const out = cv.getContext('2d');
    if (!flat || !out) return;
    paintBlock(flat, pr, lay, cssFamily(font), font.weight);
    const img = flat.getImageData(0, 0, lay.w, lay.h);
    const moved = warpPixels(img.data, spec);
    const img2 = out.createImageData(lay.w, lay.h);
    img2.data.set(moved);
    out.putImageData(img2, 0, 0);
  };
  // The canvas sits in a box that is the ink: the page measures ink by
  // the contents of its element, and a canvas has none of its own.
  const cv: StudioNode = { key: 'cv', tag: 'canvas', size: { w: lay.w,
    h: lay.h }, draw, style: { display: 'block', width: lay.w,
    height: lay.h } };
  return [{ key: 'warp', tag: 'div', ink: true, lang, dir: dirOf(lang),
    children: [cv], style: { position: 'absolute', left: lay.left,
      top: lay.top, width: lay.w, height: lay.h, color: pr.color } }];
}

export const textWarp = defineComponent<Props>({
  meta: {
    id: 'text-warp',
    family: 'text-warp',
    purpose: 'A hero line bent along an arc, a travelling wave, a flag '
      + 'pinned where reading starts, or a bulge. The line is drawn whole '
      + 'and then moved, so Arabic stays joined; it eases in from flat.',
    notFor: 'Body copy or small print (bending lowers legibility); more '
      + 'than two lines; text that must stay selectable or exact at the '
      + 'edge pixel; words that arrive one by one.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { text: { text: 'Dubai after dark', lang: 'en' }, size: 130,
        y: 0.45, kind: 'arc', amount: 0.6 },
    },
  },
  props: [
    p.text('text', 'One or two lines; \\n breaks a line. Each line is '
      + 'drawn whole.'),
    p.num('size', 'Pixels at the Latin scale; shrunk to fit the width.',
      { def: 130, min: 60, max: 360 }),
    p.num('y', 'Vertical centre in the safe zone, 0 top to 1 bottom.',
      { def: 0.5, min: 0, max: 1 }),
    p.oneOf('kind', 'arc bends the line over a curve; wave sends a sine '
      + 'along it; flag is a wave pinned where reading starts; bulge '
      + 'swells the middle.', KINDS, 'arc'),
    p.num('amount', 'Strength, 0 flat; negative reverses an arc or wave '
      + 'and pinches a bulge.', { def: 0.6, min: -1, max: 1.5 }),
    p.num('cycles', 'Waves across the line (wave and flag).',
      { def: 1.5, min: 0.5, max: 4 }),
    p.int('period', 'Frames a wave takes to travel one cycle; 0 holds it.',
      { def: 60, min: 0, max: 240 }),
    p.int('buildIn', 'Frames to ease from flat to the amount; 0 starts '
      + 'bent.', { def: 24, min: 0, max: 90 }),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
  ],
  render,
  check: (pr, env) => {
    const out: string[] = [];
    const n = linesOf(pr.text.text).length;
    if (n > 2) {
      out.push(`property "text": ${n} lines; text-warp takes 2 at most `
        + 'because a bent block of three lines cannot be read');
    }
    if (pr.kind !== 'bulge' && Math.abs(pr.amount) > 1) {
      out.push(`property "amount": ${pr.amount} is past 1; only bulge `
        + 'goes further');
    }
    if (pr.kind === 'bulge' && pr.amount < -0.5) {
      out.push(`property "amount": ${pr.amount} pinches a bulge past -0.5, `
        + 'where the lens folds over itself');
    }
    if (pr.buildIn >= env.clipFrames) {
      out.push(`property "buildIn": ${pr.buildIn} frames to bend but the `
        + `clip is ${env.clipFrames}; there must be a rest to read in`);
    }
    return out;
  },
});
