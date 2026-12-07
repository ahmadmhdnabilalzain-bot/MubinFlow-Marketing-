import { defineComponent } from '../component';
import { ease, type EaseName, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p, type TextValue } from '../props';
import { PANEL_PROPS, bandOf, panelFor } from '../scrim';
import {
  clampY, clampYEnv, exitFade, fitPx, lettersOf, linesOf, safeBox,
  safeWidth, textAlign,
  pickFont, textStyle, widest, wordsOf,
} from '../textkit';

interface Props {
  text: TextValue;
  size: number;
  build: 'line' | 'word' | 'letter';
  stagger: number;
  duration: number;
  travel: number;
  ease: EaseName;
  y: number;
  align: 'start' | 'centre';
  color: string;
  exitFrames: number;
  panel: 'none' | 'solid';
  panelColor: string;
}

// Where a unit is at local frame f: opacity and offset. Arabic enters
// from the right by the reading start; Latin rises from below.
function unitPose(pr: Props, f: number, index: number) {
  const p0 = progress(f, index * pr.stagger, pr.duration);
  const e = ease(pr.ease, p0);
  const gone = 1 - e;
  const side = pr.text.lang === 'ar';
  return {
    opacity: Math.min(1, p0 * 3),
    transform: side
      ? `translate(${gone * pr.travel}px, 0px)`
      : `translate(0px, ${gone * pr.travel}px)`,
  };
}

function unit(key: string, text: string, pose: object): StudioNode {
  return {
    key, tag: 'span', text,
    style: { display: 'inline-block', whiteSpace: 'pre', ...pose },
  };
}

function wordNodes(
  pr: Props, ctx: Ctx, li: number, line: string, counter: { n: number },
): StudioNode[] {
  const lang = pr.text.lang;
  const words = wordsOf(line);
  return words.map((w, wi) => {
    const sp = wi < words.length - 1 ? ' ' : '';
    if (pr.build === 'letter') {
      const letters = lettersOf(w, lang).map((c, ci) => unit(
        `l${li}w${wi}c${ci}`, c, unitPose(pr, ctx.frame, counter.n++)));
      return { key: `l${li}w${wi}`, tag: 'span', children: letters,
        style: { display: 'inline-block', whiteSpace: 'pre' } } as StudioNode;
    }
    const pose = pr.build === 'word' ? unitPose(pr, ctx.frame, counter.n++)
      : {};
    return unit(`l${li}w${wi}`, w + sp, pose);
  }).flatMap((n, wi, all) => (
    pr.build === 'letter' && wi < all.length - 1
      ? [n, { key: `l${li}s${wi}`, tag: 'span', text: ' ',
          style: { whiteSpace: 'pre' } } as StudioNode]
      : [n]));
}

function unitCount(pr: Props): number {
  const lines = linesOf(pr.text.text);
  if (pr.build === 'line') return lines.length;
  const words = lines.flatMap(wordsOf);
  if (pr.build === 'word') return words.length;
  return words.reduce((n, w) => n + lettersOf(w, pr.text.lang).length, 0);
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const size = fitPx(ctx, pr.text, pr.size, safeWidth(ctx));
  const counter = { n: 0 };
  const fade = exitFade(ctx, pr.exitFrames);
  const lines = linesOf(pr.text.text).map((line, li) => {
    const kids = wordNodes(pr, ctx, li, line, counter);
    const pose = pr.build === 'line'
      ? unitPose(pr, ctx.frame, li) : { opacity: 1 };
    return { key: `l${li}`, tag: 'div', children: kids,
      style: { ...pose, textAlign: textAlign(pr.text.lang, pr.align) } };
  });
  const lh = Number(textStyle(ctx, pr.text.lang, size).lineHeight);
  const h = linesOf(pr.text.text).length * size * lh
    * pickFont(ctx.fonts, pr.text.lang, 700).scale;
  const box = {
    key: 'box', tag: 'div', ink: true, children: lines as StudioNode[],
    lang: pr.text.lang, dir: pr.text.lang === 'ar' ? 'rtl' : 'ltr',
    style: {
      ...safeBox(ctx, clampY(ctx, pr.y, h), { opacity: fade }),
      ...textStyle(ctx, pr.text.lang, size, { color: pr.color }),
    },
  } as StudioNode;
  const y = clampY(ctx, pr.y, h);
  const wide = widest(ctx, pr.text, size);
  return [...panelFor(ctx, pr, { y, w: wide, h, size, lang: pr.text.lang,
    align: pr.align }, fade), box];
}

export const headline = defineComponent<Props>({
  meta: {
    id: 'headline',
    family: 'type-in-motion',
    purpose: 'The hook or hero line of a beat, built by line, by word '
      + 'or (Latin only) by letter, at rest before it is read.',
    notFor: 'Arabic built by letter (refused: joins would break); body '
      + 'copy; more than three lines; a line that must stay while '
      + 'others change (use kinetic-line).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { text: { text: 'Made slowly.\nWorth the wait.', lang: 'en' },
        size: 150, build: 'word', y: 0.4 },
    },
  },
  props: [
    p.text('text', 'The words and their language; \\n breaks a line.'),
    p.num('size', 'Pixels at the Latin scale; shrunk to fit the safe '
      + 'width. Hook band is 7 to 10 per cent of the height.',
      { def: 150, min: 40, max: 400 }),
    p.oneOf('build', 'How it arrives. Arabic: line or word only.',
      ['line', 'word', 'letter'], 'word'),
    p.int('stagger', 'Frames between units.', { def: 4, min: 0, max: 30 }),
    p.int('duration', 'Frames each unit takes to arrive.',
      { def: 14, min: 1, max: 60 }),
    p.num('travel', 'Distance in pixels a unit travels while arriving.',
      { def: 40, min: 0, max: 400 }),
    p.ease('ease', 'Curve of the arrival.', 'expoOut'),
    p.num('y', 'Vertical centre inside the safe zone, 0 top to 1 bottom.',
      { def: 0.5, min: 0, max: 1 }),
    p.oneOf('align', 'Alignment inside the safe width.',
      ['start', 'centre'], 'centre'),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.int('exitFrames', 'Frames of fade at the clip end; 0 for a cut.',
      { def: 0, min: 0, max: 60 }),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => {
    const lines = linesOf(pr.text.text).length;
    const lh = pr.text.lang === 'ar' ? 1.3 : 1.08;
    const y = clampYEnv(env, pr.y, lines * pr.size * lh);
    return bandOf(env, y, lines * pr.size * lh, pr.size);
  },
  check: (pr, env) => {
    const out: string[] = [];
    if (pr.build === 'letter' && pr.text.lang === 'ar') {
      return ['property "build": Arabic is built by "line" or "word", '
        + 'never "letter": joined letters must not be split'];
    }
    const units = unitCount(pr);
    const need = (units - 1) * pr.stagger + pr.duration;
    if (need >= env.clipFrames) {
      out.push(`property "duration": the build takes ${need} frames but `
        + `the clip is ${env.clipFrames}; it must be at rest before it `
        + 'is read');
    }
    return out;
  },
});
