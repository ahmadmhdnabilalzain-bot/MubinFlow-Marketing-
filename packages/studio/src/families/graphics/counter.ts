import { defineComponent } from '../../component';
import { clamp, ease, lerp, progress, type EaseName } from '../../easing';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  clampY, cssFamily, exitFade, fitPx, pickFont, safeWidth, textStyle,
} from '../../textkit';
import { digitsOf, fmt, panelNode, panelTop } from './chartkit';

interface Props {
  from: number;
  to: number;
  decimals: number;
  size: number;
  y: number;
  label?: TextValue;
  digits: 'western' | 'eastern';
  delay: number;
  duration: number;
  ease: EaseName;
  panel: string;
  color: string;
  accent: string;
  exitFrames: number;
}

/** The value at a frame; at progress 1 it is exactly `to`. */
export function valueAt(pr: Props, frame: number): number {
  const t = progress(frame, pr.delay, pr.duration);
  return t >= 1 ? pr.to : lerp(pr.from, pr.to, ease(pr.ease, t));
}

/** Where the strip of a place stands, 0 to 10: the lowest place turns
 * with the value, every higher one waits and turns over the last fifth
 * of the place below it, as an odometer does. At rest it is whole. */
export function stripAt(v: number, decimals: number, place: number): number {
  const s = (v * 10 ** decimals) / 10 ** place;
  const digit = Math.floor(s + 1e-9) % 10;
  if (place === 0) return ((s % 10) + 10) % 10;
  const t = s - Math.floor(s + 1e-9);
  const k = clamp((t - 0.8) / 0.2, 0, 1);
  return digit + k * k * (3 - 2 * k);
}

const MARK = 0.3;
const slotOf = (set: 'western' | 'eastern'): number =>
  (set === 'eastern' ? 0.52 : 0.62);

/** Places of the final text, left to right: digit places or marks. */
export function places(final: string): (number | null)[] {
  let k = final.replace(/[^0-9]/g, '').length;
  return [...final].map((c) => (/[0-9]/.test(c) ? --k : null));
}

/** How much of a place shows: it comes in as its first digit turns
 * over, so a leading zero is never seen. */
const shownOf = (v: number, place: number): number =>
  (place <= 0 ? 1 : clamp((v / 10 ** place - 0.9) / 0.1, 0, 1));

function slot(
  pr: Props, ctx: Ctx, ch: string, at: { place: number | null;
    left: number }, i: number, px: number, lh: number, v: number,
  rest: boolean,
): StudioNode {
  const place = at.place;
  // An emptied place of a count down takes no room at rest.
  if (rest && ch === ' ') {
    return { key: `k${i}`, tag: 'div', style: { width: 0 } };
  }
  const lang = pr.digits === 'eastern' ? 'ar' : 'en';
  const st = textStyle(ctx, lang, px, { color: pr.color });
  const wide = `${place === null ? MARK : slotOf(pr.digits)}em`;
  const box = { display: 'block', width: wide,
    textAlign: 'center', height: lh, lineHeight: `${lh}px` };
  const one = (key: string, text: string, top = 0): StudioNode => ({ key,
    tag: 'div', text, lang, dir: 'ltr',
    style: { ...st, ...box, position: 'absolute', top } });
  if (place === null || rest) {
    return { key: `k${i}`, tag: 'div', style: { position: 'relative',
      width: `${place === null ? MARK : slotOf(pr.digits)}em`, height: lh,
      fontSize: st.fontSize,
      opacity: place === null && !rest ? shownOf(v, at.left) : 1 } as never,
    children: [{ ...one(`t${i}`, digitsOf(ch, pr.digits)),
      ...(place === null ? {} : { ink: true }) }] };
  }
  const pos = stripAt(v, pr.decimals, place);
  const strip = Array.from({ length: 11 }, (_, d) =>
    one(`d${i}-${d}`, digitsOf(String(d % 10), pr.digits), d * lh));
  const shown = shownOf(v, place);
  return { key: `k${i}`, tag: 'div', style: { position: 'relative',
    overflow: 'hidden', width: `${slotOf(pr.digits)}em`, height: lh,
    fontSize: st.fontSize, opacity: shown } as never,
  children: [{ key: `s${i}`, tag: 'div', children: strip,
    style: { position: 'absolute', left: 0, top: 0, width: '100%',
      transform: `translateY(${-pos * lh}px)` } }] };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const lang = pr.digits === 'eastern' ? 'ar' : 'en';
  // Places for the longer end, so a count down shows its start.
  const [a, b] = [pr.from, pr.to].map((n) => fmt(n, pr.decimals, 'western'));
  const final = (a as string).length > (b as string).length
    ? a as string : b as string;
  const end = (b as string).padStart(final.length, ' ');
  const font = pickFont(ctx.fonts, lang, 700);
  const dw = slotOf(pr.digits);
  const em = [...final].reduce((n, c) => n + (/[0-9]/.test(c) ? dw
    : MARK), 0);
  const room = safeWidth(ctx) - 160;
  const px = Math.min(pr.size, (room / em / font.scale) * 0.98);
  const lh = px * font.scale * 1.15;
  const v = valueAt(pr, ctx.frame);
  const pl = places(final);
  const rest = ctx.frame >= pr.delay + pr.duration;
  const row: StudioNode = { key: 'num', tag: 'div', children: [...final]
    .map((c, i) => slot(pr, ctx, rest ? end[i] ?? c : c, { place: pl[i] ?? null,
      left: pl[i - 1] ?? 0 }, i, px * font.scale, lh, v, rest)),
  style: { display: 'flex', flexDirection: 'row', direction: 'ltr',
    fontSize: px * font.scale, justifyContent: 'center' } };
  const kids: StudioNode[] = [{ ...row, style: { ...row.style,
    position: 'absolute', left: 0, width: '100%', top: 70 } }];
  const h = 70 + lh + (pr.label ? 150 : 70);
  if (pr.label) kids.push(labelNode(pr, ctx, lh));
  const top = panelTop(ctx, clampY(ctx, pr.y, h), h);
  return [panelNode(ctx, top, h, { panel: pr.panel, bar: pr.accent,
    accent: pr.accent, text: pr.color, digits: pr.digits }, [...kids,
    ...rule(pr, ctx)], clamp(ctx.frame / 8, 0, 1),
  exitFade(ctx, pr.exitFrames))];
}

function labelNode(pr: Props, ctx: Ctx, lh: number): StudioNode {
  const tv = pr.label as TextValue;
  const px = fitPx(ctx, tv, 42, safeWidth(ctx) - 120, 400);
  return { key: 'label', tag: 'div', ink: true, text: tv.text,
    lang: tv.lang, dir: tv.lang === 'ar' ? 'rtl' : 'ltr',
    style: { ...textStyle(ctx, tv.lang, px, { color: pr.color,
      weight: 400 }), position: 'absolute', left: 0, width: '100%',
    top: 70 + lh + 36, textAlign: 'center',
    fontFamily: cssFamily(pickFont(ctx.fonts, tv.lang, 400)) } };
}

/** A short accent rule above the figure, drawn on in the first frames. */
function rule(pr: Props, ctx: Ctx): StudioNode[] {
  const k = ease('expoOut', progress(ctx.frame, 0, 12));
  return [{ key: 'rule', tag: 'div', style: { position: 'absolute',
    left: '50%', top: 40, width: 120 * k, height: 8, borderRadius: 4,
    marginLeft: -60 * k, background: pr.accent } }];
}

export const counter = defineComponent<Props>({
  meta: {
    id: 'gfx-counter',
    family: 'graphics',
    purpose: 'A figure that rolls to its value, odometer style, on a '
      + 'solid panel with a label, then holds exactly on the final '
      + 'figure. Digits keep one width, so nothing shifts.',
    notFor: 'A claim, a legal figure or a price a viewer must read '
      + '(those stay still); a count longer than the line it sits in.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { from: 0, to: 12480, delay: 6, duration: 36,
        label: { text: 'guests hosted this year', lang: 'en' } },
    },
  },
  props: [
    p.num('from', 'Start value.', { def: 0, min: 0, max: 1e9 }),
    p.num('to', 'End value; the roll lands exactly on it.',
      { min: 0, max: 1e9 }),
    p.int('decimals', 'Digits after the point.',
      { def: 0, min: 0, max: 3 }),
    p.num('size', 'Figure size in px at the Latin scale.',
      { def: 220, min: 60, max: 400 }),
    p.num('y', 'Vertical centre of the panel in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.text('label', 'What the figure counts.', { optional: true }),
    p.oneOf('digits', 'Western or Eastern Arabic-Indic numerals.',
      ['western', 'eastern'], 'western'),
    p.int('delay', 'Frames before the roll starts.',
      { def: 6, min: 0, max: 300 }),
    p.int('duration', 'Frames the roll takes (30 to 60).',
      { def: 36, min: 12, max: 120 }),
    p.ease('ease', 'Curve of the roll.', 'expoOut'),
    p.color('panel', 'Panel colour.', { def: '#14202b' }),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.color('accent', 'Accent rule colour.', { def: '#f2b84b' }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
  ],
  render,
  check: (pr, env) => {
    const end = pr.delay + pr.duration;
    return end + 30 > env.clipFrames
      ? [`property "duration": the figure lands at frame ${end}; it must `
        + `hold 30 frames (to ${end + 30}), but the clip is `
        + `${env.clipFrames}`] : [];
  },
});
