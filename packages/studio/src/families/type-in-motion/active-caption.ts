// T4 active-caption: word-timed captions. A group of two to four words
// stands on screen; the spoken word takes the accent and a pill slides
// from word to word. Neighbours keep their colour. Arabic groups run
// right to left and the pill covers the whole word, never part of it.
import { defineComponent } from '../../component';
import { bezier, progress } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import { clampY, clampYEnv, pickFont, safeWidth, textStyle }
  from '../../textkit';
import { bandOf } from '../../scrim';
import { SLIDE, balancedWrap, curve, mixHex, ratioOf, slotNode, slotOf,
  unit, widthOf } from './kit';

interface Word { text: string; lang: 'en' | 'ar'; from: number; to: number }

interface Props {
  words: Word[];
  group: number;
  size: number;
  y: number;
  color: string;
  accent: string;
  activeText: string;
  style: 'pill' | 'colour' | 'underline' | 'scale';
  radius: number;
  lead: number;
  keep: number;
}

interface Box { x: number; y: number; w: number; h: number }
interface Layout { boxes: Box[]; rows: number[]; h: number }

const ENTER = 4;
const lhOf = (lang: string): number => (lang === 'ar' ? 1.3 : 1.1);

/** First visible frame of each group: its first word's start less the
 * entry, never earlier than the frame after the group before. */
export function groupsOf(pr: Props): Word[][] {
  const out: Word[][] = [];
  for (let i = 0; i < pr.words.length; i += pr.group) {
    out.push(pr.words.slice(i, i + pr.group));
  }
  return out;
}

const startOf = (g: Word[]): number => Math.max(0, (g[0]?.from ?? 0) - ENTER);

/** Boxes of a group's words in container pixels (x from the left). */
export function layoutOf(pr: Props, ctx: Ctx, g: Word[]): Layout {
  const lang = g[0]?.lang ?? 'en';
  const gap = pr.size * 0.28;
  const sw = safeWidth(ctx);
  const rows = balancedWrap(ctx, g.map((w) => w.text), lang, pr.size, sw,
    gap);
  const lineH = pr.size * pickFont(ctx.fonts, lang, 700).scale * lhOf(lang);
  const boxes: Box[] = [];
  rows.forEach((row, r) => {
    const ws = row.map((t) => widthOf(ctx, t, lang, pr.size));
    const total = ws.reduce((a, b) => a + b, 0) + gap * (row.length - 1);
    let cursor = lang === 'ar' ? (sw + total) / 2 : (sw - total) / 2;
    ws.forEach((w) => {
      if (lang === 'ar') cursor -= w;
      boxes.push({ x: cursor, y: r * lineH, w, h: lineH });
      cursor += lang === 'ar' ? -gap : w + gap;
    });
  });
  return { boxes, rows: rows.map((r) => r.length), h: rows.length * lineH };
}

const at = (g: Word[], i: number, pr: Props): number =>
  (g[i]?.from ?? 0) - pr.lead;

/** Pill box at frame f: slides from the last word to the one now
 * active. Continuous in f, so motion blur averages a smooth move. */
export function pillAt(
  pr: Props, g: Word[], boxes: Box[], f: number,
): (Box & { a: number }) | null {
  let k = -1;
  g.forEach((_, i) => { if (f >= at(g, i, pr)) k = i; });
  if (k < 0) return null;
  const cur = (i: number, t: number): Box => {
    const to = boxes[i] as Box;
    if (i === 0) return to;
    const from = cur(i - 1, at(g, i, pr));
    const e = bezier(SLIDE, progress(t, at(g, i, pr), 6));
    const m = (a: number, b: number) => a + (b - a) * e;
    return { x: m(from.x, to.x), y: m(from.y, to.y), w: m(from.w, to.w),
      h: m(from.h, to.h) };
  };
  const a = k === 0 ? bezier(SLIDE, progress(f, at(g, 0, pr), 6)) : 1;
  return { ...cur(k, f), a };
}

/** How strongly word i is the active one at frame f, 0 to 1. */
export function activity(pr: Props, g: Word[], i: number, f: number): number {
  const t0 = at(g, i, pr) + 2;
  const t1 = (g[i]?.to ?? 0) + pr.keep;
  const inn = unit((f - t0) / 4);
  const out = i === g.length - 1 ? 0 : unit((f - t1) / 3);
  return inn * (1 - out);
}

function pillNode(
  pr: Props, g: Word[], lay: Layout, f: number, lineH: number,
): StudioNode[] {
  const b = pillAt(pr, g, lay.boxes, f);
  if (!b || pr.style === 'colour' || pr.style === 'scale') return [];
  const padX = pr.size * 0.26;
  const base = pr.style === 'pill' ? { x: b.x - padX, w: b.w + 2 * padX,
    y: b.y + lineH * 0.06, h: lineH * 0.88 }
    : { x: b.x, w: b.w, y: b.y + lineH * 0.92, h: Math.max(6, pr.size * 0.07) };
  const grow = 0.7 + 0.3 * b.a;
  return [{ key: 'pill', tag: 'div', style: { position: 'absolute',
    left: base.x + (base.w * (1 - grow)) / 2, top: base.y,
    width: base.w * grow, height: base.h, opacity: b.a,
    background: pr.accent,
    borderRadius: base.h * Math.min(0.5, pr.radius) } }];
}

function wordNodes(
  pr: Props, ctx: Ctx, g: Word[], lay: Layout, f: number,
): StudioNode[] {
  const lang = g[0]?.lang ?? 'en';
  return g.map((w, i) => {
    const a = activity(pr, g, i, f);
    const b = lay.boxes[i] as Box;
    const color = pr.style === 'pill' ? mixHex(pr.color, pr.activeText, a)
      : pr.style === 'colour' ? mixHex(pr.color, pr.accent, a) : pr.color;
    const sc = pr.style === 'scale' ? 1 + 0.08 * a : 1;
    return { key: `w${i}`, tag: 'span', text: w.text, lang, style: {
      position: 'absolute', left: b.x, top: b.y, width: b.w,
      textAlign: 'center', whiteSpace: 'pre', color,
      transform: `scale(${sc})` } } as StudioNode;
  });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const f = Math.round(ctx.frame);
  const groups = groupsOf(pr);
  let gi = -1;
  groups.forEach((g, i) => { if (f >= startOf(g)) gi = i; });
  const g = groups[gi];
  if (!g) return [];
  const lang = g[0]?.lang ?? 'en';
  const lay = layoutOf(pr, ctx, g);
  const lineH = (lay.boxes[0] as Box).h;
  const t = ctx.frame - startOf(g);
  const slot = slotOf(lang, pr.size, lineH);
  const rows: StudioNode[] = [];
  let n = 0;
  lay.rows.forEach((count, r) => {
    const k = curve('expo', progress(t, r, ENTER));
    const ws = wordNodes(pr, ctx, g, lay, ctx.frame).slice(n, n + count)
      .map((w) => ({ ...w, style: { ...w.style,
        top: Number(w.style?.top) - r * lineH } }));
    n += count;
    rows.push(slotNode(`row${r}`, slot, (1 - k) * slot.hide, ws,
      { position: 'absolute', left: 0, top: r * lineH, width: safeWidth(ctx),
        direction: lang === 'ar' ? 'rtl' : 'ltr' }));
  });
  const y = clampY(ctx, pr.y, lay.h);
  const top = ctx.safe.top + (ctx.canvas.height - ctx.safe.top
    - ctx.safe.bottom) * y - lay.h / 2;
  return [{ key: 'cap', tag: 'div', ink: true, lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    children: [...pillNode(pr, g, lay, ctx.frame, lineH), ...rows],
    style: { position: 'absolute', left: ctx.safe.left, top,
      width: safeWidth(ctx), height: lay.h,
      ...textStyle(ctx, lang, pr.size, { color: pr.color }) } }];
}

export const activeCaption = defineComponent<Props>({
  meta: {
    id: 'active-caption',
    family: 'type-in-motion',
    purpose: 'Speech-led captions for 9:16 viewed on mute: two to four '
      + 'words stand on screen, the spoken word takes the accent and a '
      + 'pill slides from word to word.',
    notFor: 'Words without timings (use word-cascade); a highlight '
      + 'that would jump faster than every 0.3 s; captions inside the '
      + 'platform button zone (keep y inside the safe zone).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 59,
      props: { words: [
        { text: 'Fresh', lang: 'en', from: 6, to: 15 },
        { text: 'every', lang: 'en', from: 16, to: 26 },
        { text: 'single', lang: 'en', from: 27, to: 40 },
        { text: 'morning', lang: 'en', from: 41, to: 56 }],
      group: 4, size: 84, y: 0.7 },
    },
  },
  props: [
    p.words('words', 'Words in reading order with first and last frame '
      + 'of each, spoken; one language per clip.'),
    p.int('group', 'Words on screen at once.', { def: 3, min: 2, max: 4 }),
    p.num('size', 'Pixels at the Latin scale; floor 56.',
      { def: 84, min: 56, max: 200 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.75, min: 0, max: 1 }),
    p.color('color', 'Colour of every word at rest.', { def: '#ffffff' }),
    p.color('accent', 'Colour of the pill, underline or active word.',
      { def: '#f2c14e' }),
    p.color('activeText', 'Colour of the word on the pill; must '
      + 'contrast 4.5 with the accent.', { def: '#101114' }),
    p.oneOf('style', 'How the spoken word shows.',
      ['pill', 'colour', 'underline', 'scale'], 'pill'),
    p.num('radius', 'Pill corner as a share of its height, up to 0.5.',
      { def: 0.35, min: 0.2, max: 0.5 }),
    p.int('lead', 'Frames the accent starts before the word; 2 lights it on '
      + 'the word, never after.',
      { def: 2, min: 2, max: 6 }),
    p.int('keep', 'Frames the accent stays after the word.',
      { def: 3, min: 0, max: 10 }),
  ],
  render,
  band: (pr, env) => {
    const h = pr.size * 2.4;
    return bandOf(env, clampYEnv(env, pr.y, h), h, pr.size);
  },
  check: (pr, env) => {
    const out: string[] = [];
    const lang = pr.words[0]?.lang;
    pr.words.forEach((w, i) => {
      if (w.lang !== lang) {
        out.push(`property "words": word ${i} is "${w.lang}" but the `
          + `clip is "${lang}"; use one clip a language`);
      }
      if (w.to < w.from || w.to >= env.clipFrames) {
        out.push(`property "words": word ${i} runs frames ${w.from} to `
          + `${w.to}; it must end inside the clip (0 to `
          + `${env.clipFrames - 1})`);
      }
      const prev = pr.words[i - 1];
      if (prev && w.from <= prev.to) {
        out.push(`property "words": word ${i} starts at ${w.from}, not `
          + `after word ${i - 1} ends at ${prev.to}`);
      }
    });
    if (pr.style === 'pill' && ratioOf(pr.activeText, pr.accent) < 4.5) {
      out.push('property "activeText": it reads at under 4.5 to 1 on the '
        + 'accent pill; choose a darker text or a lighter accent');
    }
    return out;
  },
});
