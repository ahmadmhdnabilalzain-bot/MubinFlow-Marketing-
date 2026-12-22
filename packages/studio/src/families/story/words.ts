// The words of a beat: large, tight, one line after another rising out
// of its own slot, one word lit in the accent with a bar drawn under it.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import { textStyle } from '../../textkit';
import {
  EXIT_PROP, GRID, LOOK_PROPS, arrive, layer, leaving, lines, reads,
  room, shown, wide, type Look,
} from './kit';

interface Props extends Look {
  text: TextValue; light?: string; size: number; top: number;
  centre: number; start: number; exitFrames: number;
}

const bare = (w: string): string => w.toLowerCase()
  .replace(/[^\p{L}\p{N}]/gu, '');

/** The size that sets the words in three lines at most. */
function fitted(ctx: Ctx, pr: Props): { size: number; rows: string[] } {
  const lang = pr.text.lang;
  for (let size = pr.size; ; size -= 4) {
    const rows = lines(ctx, pr.text.text, room(ctx), { lang, size });
    const over = rows.some((r) => wide(ctx, r, { lang, size }) > room(ctx));
    // three lines are set smaller, clear of the moment under them
    const fits = rows.length < 3 || (rows.length === 3 && size <= 96);
    if ((fits && !over) || size <= 40) return { size, rows };
  }
}

const lineOf = (pr: Props, size: number): number =>
  size * (pr.text.lang === 'ar' ? 1.42 : 1.12);

function word(ctx: Ctx, pr: Props, w: string, key: string, start: number,
  size: number, lit: Set<string>): StudioNode {
  const t = arrive(ctx.frame, start, 16);
  const on = lit.has(bare(w));
  const colour = on && reads(pr.ground, pr.accent) ? pr.accent : pr.ink;
  return { key, tag: 'span', text: w, lang: pr.text.lang,
    style: { display: 'inline-block', whiteSpace: 'pre', color: colour,
      opacity: shown(ctx.frame, start),
      transform: `translate(0px, ${(1 - t) * lineOf(pr, size)}px)`,
      ...(on ? { textDecorationLine: 'underline',
        textDecorationColor: pr.accent,
        textDecorationThickness: `${Math.round(size * 0.07)}px`,
        textUnderlineOffset: `${Math.round(size * 0.14)}px` } : {}) } };
}

// one read block: its lines sit tight, each rising out of its own slot
function block(ctx: Ctx, pr: Props, rows: string[], size: number):
StudioNode {
  const lang = pr.text.lang;
  const lit = new Set((pr.light ?? '').split(/\s+/).map(bare));
  const lineH = lineOf(pr, size);
  let n = 0;
  const kids = rows.map((r, i): StudioNode => ({ key: `l${i}`, tag: 'div',
    children: r.split(' ').map((w) => word(ctx, pr, w, `w${n}`,
      pr.start + 3 * n++, size, lit)),
    style: { display: 'flex', columnGap: size * 0.24, height: lineH,
      paddingBottom: size * 0.16, marginBottom: -size * 0.16,
      overflow: 'hidden', whiteSpace: 'pre',
      justifyContent: pr.centre ? 'center' : 'flex-start' } }));
  return { key: 'text', tag: 'div', ink: true, lang,
    dir: lang === 'ar' ? 'rtl' : 'ltr', children: kids,
    style: { ...textStyle(ctx, lang, size, { color: pr.ink,
      tracking: -0.022 }), position: 'absolute', left: ctx.safe.left,
    top: pr.top, width: room(ctx) } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const { size, rows } = fitted(ctx, pr);
  return [layer(ctx, 'words', [block(ctx, pr, rows, size)],
    leaving(ctx, pr.exitFrames))];
}

export const storyWords = defineComponent<Props>({
  meta: {
    id: 'story-words', family: 'story',
    purpose: 'The words of one beat of a story film, set large and tight, '
      + 'rising line by line with one word lit in the accent.',
    notFor: 'A film on its own: the order builds it from a storyboard.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 89, props: { text: { text: 'Is my car still '
      + 'covered?', lang: 'en' }, light: 'covered' } },
  },
  props: [
    p.text('text', 'The words and their language.'),
    p.str('light', 'Words lit in the accent, separated by spaces.',
      { optional: true }),
    p.num('size', 'Pixels; shrunk until three lines hold it.',
      { def: 114, min: 40, max: 170 }),
    p.num('top', 'Top of the first line, px.',
      { def: GRID.words, min: 269, max: 900 }),
    p.int('centre', '1 centres the lines.', { def: 0, min: 0, max: 1 }),
    p.int('start', 'Frame the first word starts.',
      { def: 3, min: -60, max: 600 }),
    EXIT_PROP, ...LOOK_PROPS,
  ],
  render,
});
