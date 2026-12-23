// Track pin: a label rides a stored track (made by video-tools
// trackClip) over footage. It places the label where the track says,
// frame by frame, and shows nothing where the track was lost: a pin is
// never held, smoothed or guessed across a gap.
import { defineComponent } from '../../component';
import type { Family } from '../../family';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  cssFamily, INK_SLACK, pickFont, textNode, textStyle, dirOf,
} from '../../textkit';
import { CASES, TRACK } from './cases';
import { firstGap, keepInside, pointAt, readPin, toCanvas } from './pin';

interface Props {
  text: TextValue;
  track: string;
  trackFrom: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  dot: boolean;
}

function labelBox(pr: Props, ctx: Ctx, k: number) {
  const font = pickFont(ctx.fonts, pr.text.lang, 700);
  const px = pr.size * k * font.scale;
  const pad = px * 0.35;
  const w = ctx.measure(pr.text.text, cssFamily(font), font.weight, px)
    + 2 * pad;
  const lh = pr.text.lang === 'ar' ? 1.3 : 1.08;
  return { w, h: px * lh + pad, pad };
}

/** The text size at which the label fits the safe zone: the size
 * asked for, or smaller when the label is wider or taller than the
 * zone. */
function fitSize(pr: Props, ctx: Ctx, k: number): number {
  const s = ctx.safe;
  const room = [ctx.canvas.width - s.left - s.right,
    ctx.canvas.height - s.top - s.bottom];
  let size = pr.size;
  for (let i = 0; i < 3; i += 1) {
    const b = labelBox({ ...pr, size }, ctx, k);
    const f = Math.min(1, room[0]! / b.w, room[1]! / (b.h * INK_SLACK));
    if (f >= 1) break;
    size *= f;
  }
  return size;
}

function render(pr0: Props, ctx: Ctx): StudioNode[] {
  const read = readPin(pr0.track);
  if ('fault' in read) return [];
  const at = pointAt(read.pin, pr0.trackFrom, ctx.frame);
  if (!at) return [];
  const k = ctx.canvas.width / 1080;
  const pr = { ...pr0, size: fitSize(pr0, ctx, k) };
  const [x, y] = toCanvas(read.pin, at, ctx.canvas.width);
  const b = labelBox(pr, ctx, k);
  const s = ctx.safe;
  const cx = keepInside(x + pr.dx * k, b.w, s.left,
    ctx.canvas.width - s.right);
  const cy = keepInside(y + pr.dy * k, b.h * INK_SLACK, s.top,
    ctx.canvas.height - s.bottom);
  const label: StudioNode = { key: 'label', tag: 'div', ink: true,
    lang: pr.text.lang, dir: dirOf(pr.text.lang),
    children: [textNode('t', pr.text, { display: 'block' })],
    style: { position: 'absolute', left: cx - b.w / 2, top: cy - b.h / 2,
      width: b.w, height: b.h, textAlign: 'center',
      ...textStyle(ctx, pr.text.lang, pr.size * k,
        { color: pr.color }), lineHeight: `${b.h}px` } };
  const r = 9 * k;
  const dot: StudioNode = { key: 'dot', tag: 'div', style: {
    position: 'absolute', left: x - r, top: y - r, width: 2 * r,
    height: 2 * r, borderRadius: r,
    border: `${3 * k}px solid ${pr.color}`, boxSizing: 'border-box' } };
  return pr.dot ? [dot, label] : [label];
}

export const trackPin = defineComponent<Props>({
  meta: {
    id: 'track-pin',
    family: 'track-pin',
    purpose: 'A label that rides a stored track over footage, such as a '
      + 'place name on a moving car or a price tag on a product in the '
      + 'hand. It follows the track frame by frame and hides where the '
      + 'track was lost.',
    notFor: 'Footage with no track made for it (run the tracker first); '
      + 'a track lost inside the clip (shorten the clip or track again); '
      + 'labels that must stay readable while the point leaves the frame.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 59, props: {
      text: { text: 'Palm Jumeirah', lang: 'en' }, track: TRACK } },
  },
  props: [
    p.text('text', 'The label, one line; it says which way it is read.'),
    p.str('track', 'The stored track as JSON: {width, height, fps, '
      + 'points: [[x, y] or null, ...]}, one point a frame, null where '
      + 'the track was lost (video-tools pinFile writes it).'),
    p.int('trackFrom', 'Track frame that is the first frame of the clip.',
      { def: 0, min: 0, max: 100000 }),
    p.num('dx', 'Label centre right of the tracked point, px at 1080 '
      + 'wide.', { def: 0, min: -1080, max: 1080 }),
    p.num('dy', 'Label centre below the tracked point, px at 1080 wide '
      + '(negative is above).', { def: -90, min: -1920, max: 1920 }),
    p.num('size', 'Text size in px at 1080 wide; a label wider than the '
      + 'safe zone is shrunk to fit it.',
      { def: 44, min: 20, max: 160 }),
    p.color('color', 'Text and dot colour.', { def: '#ffffff' }),
    p.bool('dot', 'Draw a dot on the tracked point.', { def: true }),
  ],
  render,
  check: (pr, env) => {
    const read = readPin(pr.track);
    if ('fault' in read) return [`property "track": ${read.fault}`];
    const out: string[] = [];
    if (pr.text.text.includes('\n')) {
      out.push('property "text": track-pin takes one line');
    }
    const a = read.pin.width / read.pin.height;
    if (Math.abs(a - env.canvas.width / env.canvas.height) > 0.02) {
      out.push('property "track": it was made on a '
        + `${read.pin.width}x${read.pin.height} picture; the canvas has a `
        + 'different shape');
    }
    const gap = firstGap(read.pin, pr.trackFrom, env.clipFrames);
    if (gap) {
      out.push(`property "track": clip frame ${gap.frame} has no point: `
        + `${gap.why}; shorten the clip or track again`);
    }
    return out;
  },
});

export const family: Family = {
  id: 'track-pin',
  title: 'Track pin',
  components: [trackPin],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
