import { defineComponent } from '../component';
import { ease, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p, type TextValue } from '../props';
import { PANEL_PROPS, bandOf, panelFor } from '../scrim';
import {
  exitFade, fitPx, safeBox, safeWidth, textStyle, widest, wordsOf,
} from '../textkit';

interface Props {
  text: TextValue;
  word: number;
  style: 'bar' | 'underline' | 'wipe';
  size: number;
  y: number;
  delay: number;
  duration: number;
  color: string;
  markColor: string;
  markText: string;
  wipeColor: string;
  panel: 'none' | 'solid';
  panelColor: string;
  exitFrames: number;
}

// The mark grows from the reading start: left for Latin, right for
// Arabic. `p0` is its progress 0..1.
function mark(pr: Props, p0: number, word: string, ctx: Ctx): StudioNode[] {
  const rtl = pr.text.lang === 'ar';
  const origin = rtl ? 'right' : 'left';
  const base = { position: 'absolute', transformOrigin: `${origin} 50%` };
  if (pr.style === 'wipe') {
    const hide = (1 - p0) * 100;
    const clip = rtl ? `inset(0 0 0 ${hide}%)` : `inset(0 ${hide}% 0 0)`;
    return [{ key: 'wipe', tag: 'span', text: word, lang: pr.text.lang,
      dir: rtl ? 'rtl' : 'ltr',
      style: { ...base, left: 0, top: 0, color: pr.wipeColor,
        clipPath: clip, whiteSpace: 'pre' } }];
  }
  const under = pr.style === 'underline';
  return [{ key: 'bar', tag: 'span',
    style: { ...base, left: 0, right: 0, zIndex: -1,
      background: pr.markColor, transform: `scaleX(${p0})`,
      ...(under ? { bottom: '-0.04em', height: '0.07em' }
        : { top: '8%', bottom: '2%' }) } }];
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const size = fitPx(ctx, pr.text, pr.size, safeWidth(ctx));
  const p0 = ease('expoOut', progress(ctx.frame, pr.delay, pr.duration));
  const words = wordsOf(pr.text.text);
  const kids: StudioNode[] = words.map((w, i) => {
    const sp = i < words.length - 1 ? ' ' : '';
    const hit = i === pr.word;
    return { key: `w${i}`, tag: 'span', text: hit ? undefined : w + sp,
      style: { position: 'relative', display: 'inline-block',
        whiteSpace: 'pre', zIndex: 0 },
      children: hit ? [
        ...mark(pr, p0, w, ctx),
        { key: 'word', tag: 'span', text: w,
          style: { position: 'relative', whiteSpace: 'pre',
            ...(pr.style === 'bar' && p0 > 0.5
              ? { color: pr.markText } : {}) } },
        { key: 'sp', tag: 'span', text: sp, style: { whiteSpace: 'pre' } },
      ] : undefined } as StudioNode;
  });
  const fade = exitFade(ctx, pr.exitFrames);
  const h = size * (pr.text.lang === 'ar' ? 1.3 : 1.08);
  return [...panelFor(ctx, pr, { y: pr.y, w: widest(ctx, pr.text, size), h,
    size, lang: pr.text.lang }, fade),
  { key: 'line', tag: 'div', ink: true, children: kids,
    lang: pr.text.lang, dir: pr.text.lang === 'ar' ? 'rtl' : 'ltr',
    style: { ...safeBox(ctx, pr.y, { textAlign: 'center',
      opacity: exitFade(ctx, pr.exitFrames) }),
    ...textStyle(ctx, pr.text.lang, size, { color: pr.color }) } }];
}

export const highlight = defineComponent<Props>({
  meta: {
    id: 'highlight',
    family: 'type-in-motion',
    purpose: 'A line with one word marked by a growing bar, an '
      + 'underline or a colour wipe, from the reading start.',
    notFor: 'Marking several words at once (use two clips); marking a '
      + 'word with a bar of low contrast; Arabic letter highlights.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 59,
      props: { text: { text: 'Ready in 24 hours', lang: 'en' }, word: 2,
        style: 'bar', size: 120, y: 0.5, delay: 10 },
    },
  },
  props: [
    p.text('text', 'One line of words and its language.'),
    p.int('word', 'Which word to mark, counting from 0 in reading order.',
      { min: 0, max: 40 }),
    p.oneOf('style', 'bar behind, underline under, or a colour wipe.',
      ['bar', 'underline', 'wipe'], 'bar'),
    p.num('size', 'Pixels at the Latin scale.',
      { def: 120, min: 40, max: 400 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.int('delay', 'Frames before the mark starts.',
      { def: 8, min: 0, max: 300 }),
    p.int('duration', 'Frames the mark takes.',
      { def: 14, min: 1, max: 60 }),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.color('markColor', 'Colour of the bar or underline.',
      { def: '#e0a526' }),
    p.color('markText', 'Colour of the marked word once a bar sits '
      + 'behind it (must contrast with markColor).', { def: '#101418' }),
    p.color('wipeColor', 'Colour the word turns in a wipe.',
      { def: '#e0a526' }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => bandOf(env, pr.y,
    pr.size * (pr.text.lang === 'ar' ? 1.3 : 1.08), pr.size),
  check: (pr, env) => {
    const n = wordsOf(pr.text.text).length;
    const out: string[] = [];
    if (pr.word >= n) {
      out.push(`property "word": the line has ${n} words (0 to ${n - 1}); `
        + `got ${pr.word}`);
    }
    if (pr.delay + pr.duration >= env.clipFrames) {
      out.push(`property "delay": the mark ends at frame `
        + `${pr.delay + pr.duration}, but the clip is ${env.clipFrames}`);
    }
    return out;
  },
});
