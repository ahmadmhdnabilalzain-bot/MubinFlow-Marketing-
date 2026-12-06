import { defineComponent } from '../component';
import { ease, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p } from '../props';
import { PANEL_PROPS, bandOf, panelFor } from '../scrim';
import { exitFade, safeBox, safeWidth, textStyle, widest } from '../textkit';

const widestOf = (ctx: Ctx, text: string, lang: 'en' | 'ar', size: number) =>
  widest(ctx, { text, lang }, size);

interface Word {
  text: string;
  lang: 'en' | 'ar';
  from: number;
  to: number;
}

interface Props {
  words: Word[];
  perPage: number;
  size: number;
  y: number;
  color: string;
  activeColor: string;
  dim: number;
  exitFrames: number;
  panel: 'none' | 'solid';
  panelColor: string;
}

/** The page of words on screen at frame f: each page stays until the
 * next begins, the last until the clip ends; null before the first. */
function pageAt(words: Word[], per: number, f: number): Word[] | null {
  for (let i = 0; i < words.length; i += per) {
    const page = words.slice(i, i + per);
    const next = words[i + per];
    const end = next ? next.from - 1 : Number.POSITIVE_INFINITY;
    if (f >= (page[0]?.from ?? 0) && f <= end) return page;
  }
  return null;
}

function wordNode(w: Word, i: number, pr: Props, ctx: Ctx): StudioNode {
  const active = ctx.frame >= w.from && ctx.frame <= w.to;
  const said = ctx.frame >= w.from;
  const pop = active ? 1 + 0.06 * ease('expoOut',
    progress(ctx.frame, w.from, 6)) : 1;
  return { key: `w${i}`, tag: 'span', text: w.text, lang: w.lang,
    style: { display: 'inline-block', whiteSpace: 'pre',
      opacity: said ? 1 : pr.dim,
      color: active ? pr.activeColor : pr.color,
      transform: `scale(${pop})` } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  // Which word is lit changes on whole frames only.
  const f = Math.round(ctx.frame);
  const page = pageAt(pr.words, pr.perPage, f);
  if (!page) return [];
  const lang = page[0]?.lang ?? 'en';
  const base = pr.words.indexOf(page[0] as Word);
  const kids = page.map((w, i) => wordNode(w, base + i, pr,
    { ...ctx, frame: f }));
  const fade = exitFade(ctx, pr.exitFrames);
  const text = page.map((w) => w.text).join(' ');
  const wide = Math.min(safeWidth(ctx), widestOf(ctx, text, lang, pr.size));
  const h = pr.size * (lang === 'ar' ? 1.3 : 1.08)
    * Math.ceil(widestOf(ctx, text, lang, pr.size) / safeWidth(ctx));
  return [...panelFor(ctx, pr, { y: pr.y, w: wide, h, size: pr.size,
    lang }, fade),
  { key: 'cap', tag: 'div', ink: true, children: kids, lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr',
    style: { ...safeBox(ctx, pr.y, { display: 'flex',
      flexWrap: 'wrap', justifyContent: 'center', columnGap: '0.3em',
      opacity: exitFade(ctx, pr.exitFrames),
      maxWidth: safeWidth(ctx) }),
    ...textStyle(ctx, lang, pr.size, { color: pr.color }) } }];
}

export const caption = defineComponent<Props>({
  meta: {
    id: 'caption',
    family: 'type-in-motion',
    purpose: 'A caption line timed to word timings: a page of words, '
      + 'the spoken word lit and nudged, the rest dimmed until said.',
    notFor: 'Words without timings (use headline); more than 7 words a '
      + 'page; a language mixed inside one page.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 59,
      props: { words: [
        { text: 'Fresh', lang: 'en', from: 4, to: 14 },
        { text: 'every', lang: 'en', from: 15, to: 24 },
        { text: 'single', lang: 'en', from: 25, to: 38 },
        { text: 'morning', lang: 'en', from: 39, to: 56 }],
      size: 64, y: 0.85 },
    },
  },
  props: [
    p.words('words', 'Words in reading order with first and last local '
      + 'frame of each; one language per clip.'),
    p.int('perPage', 'Words on screen at once.',
      { def: 5, min: 1, max: 7 }),
    p.num('size', 'Pixels at the Latin scale; floor 44.',
      { def: 64, min: 44, max: 200 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.85, min: 0, max: 1 }),
    p.color('color', 'Colour of a said word.', { def: '#ffffff' }),
    p.color('activeColor', 'Colour of the word being said.',
      { def: '#f2c14e' }),
    p.num('dim', 'Opacity of a word not yet said.',
      { def: 0.45, min: 0.2, max: 1 }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => bandOf(env, pr.y, pr.size * 2.6, pr.size),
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
          + `${env.clipFrames - 1}) and not before it starts`);
      }
      const prev = pr.words[i - 1];
      if (prev && w.from <= prev.to) {
        out.push(`property "words": word ${i} starts at ${w.from}, not `
          + `after word ${i - 1} ends at ${prev.to}`);
      }
    });
    return out;
  },
});
