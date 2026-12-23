// About's two products, each by a screen no other page shows.
import { esc } from '../html.mjs';
import { shot, shown } from './shot.mjs';

/** The pair from the stories; null unless every product filed one. */
export function storyFamily(ctx, lang, alt) {
  const groups = ctx.first?.groups ?? [];
  const told = groups.map((g) => ctx.stories?.[g.product.en]);
  if (!told.length || !told.every((s) => s?.cover?.about)) return null;
  return told.map((s, i) => `<div class="ab-one">\n${shot(shown(s,
    s.cover.about, lang), { alt, eager: true, cls: 'sty-card sty-about',
    sizes: '(min-width: 64rem) 44vw, 100vw' })}\n<p class="pp-demo">${
    esc(groups[i].note?.[lang])}</p>\n</div>`).join('\n');
}
