// About's two products, each by a screen no other page shows.
import { esc } from '../html.mjs';
import { shot, shown } from './shot.mjs';

/** The pictures the stories filed; a product with no story of its own
 * is left out. Null unless at least two filed one. */
export function storyFamily(ctx, lang, alt) {
  const told = (ctx.first?.groups ?? []).map((g) => ({ g,
    s: ctx.stories?.[g.product.en] })).filter((x) => x.s?.cover?.about);
  if (told.length < 2) return null;
  return told.map(({ g, s }) => `<div class="ab-one">\n${shot(shown(s,
    s.cover.about, lang), { alt, eager: true, cls: 'sty-card sty-about',
    sizes: '(min-width: 64rem) 44vw, 100vw' })}\n<p class="pp-demo">${
    esc(g.note?.[lang])}</p>\n</div>`).join('\n');
}
