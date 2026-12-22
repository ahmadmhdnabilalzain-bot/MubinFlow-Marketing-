// A product's tour: its real screens, each with its own turn line. Three
// screens or more are held and turn over one another as the reader
// scrolls; a pair stands large, one after the other, offset on the grid.
// A crop ends on whole cards and rows (rows.mjs).
import { esc } from './html.mjs';
import { actionLink, altOf, productName } from './stage.mjs';

const PHONE = '(max-width:40rem)';
// held still beside the lead, a screen is read as its detail
const STILL = `${PHONE},(min-width:64rem) and (prefers-reduced-motion:`
  + 'reduce)';

/** The screen's picture: `near` where `media` matches, else `row`. The
 * sources are written here, so the picture step leaves it as it is. */
export function shot(s, alt, media) {
  const row = s.row ?? s;
  const img = `<img src="${row.src}" width="${row.w}" height="${row.h
  }" alt="${esc(alt)}" loading="lazy">`;
  const near = s.near ? `<source media="${media}" srcset="${s.near.src
  }" width="${s.near.w}" height="${s.near.h}">` : '';
  return `<div class="tr-shot"><div class="tr-face"><picture>${near}${img
  }</picture></div></div>`;
}

function item(g, p, id, { media, note }) {
  const line = g.lines?.[id]?.[p.lang];
  const said = [line ? `<span class="tr-line">${esc(line)}</span>` : '',
    note && g.note?.[p.lang]
      ? `<span class="tr-demo">${esc(g.note[p.lang])}</span>` : ''].join('');
  return `<figure class="tr-item">${shot(p.screens[id], altOf(g, p.lang),
    media)}${said ? `<figcaption>${said}</figcaption>` : ''}</figure>`;
}

/** The product's name ending in a hairline, its demo label and action. */
function head(g, i, p, held) {
  const note = held && g.note?.[p.lang]
    ? `\n<p class="st-note">${esc(g.note[p.lang])}</p>` : '';
  return `<header class="tr-head">\n${productName(g, p.lang, 'p')}${note}\n${
    actionLink(g, p, i, 'btn alt')}\n</header>`;
}

/** One product's tour. `p`: { lang, first, screens, links }. */
export function tour(g, i, p) {
  const ids = g.screens.filter((id) => p.screens[id]);
  if (!ids.length) return '';
  const held = ids.length > 2;
  const items = ids.map((id, n) => item(g, p, id, { note: !held,
    media: held && n ? STILL : PHONE })).join('\n');
  return `<section class="tr tr-${held ? 'held' : 'pair'} n${
    Math.min(ids.length, 6)}"${i ? '' : ' id="products"'}>\n<div class=`
    + `"tr-hold">\n${head(g, i, p, held)}\n${items}\n</div>\n</section>`;
}
