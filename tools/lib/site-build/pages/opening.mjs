// The two openings of a product page. The desk: a large screen on a wall
// with two standing in front. The window: the app itself, face on, under
// the words and running into the fold.
import { esc, tagOf } from '../html.mjs';
import { panel, screenIn } from './panel.mjs';

/** The places of the desk's panels, by their order. */
export const DESK = ['wall', 'a', 'b'];
// as product.css places them; the third is not shown on a phone
const WIDE = '(max-width: 63.99rem)';
const SHOWN = [`${WIDE} 100vw, 60vw`, `${WIDE} 60vw, 28vw`,
  `${WIDE} 1px, 24vw`];

/** Not a paragraph: a product name and its mark mix scripts in Arabic. */
export const name = (p, lang) => `<div class="pp-name">${esc(p.name)} <span `
  + `class="pp-live"><i></i>${esc(p.live[lang])}</span></div>`;

function words(o) {
  const [h1, ...rest] = o.lead;
  const lede = rest.find((n) => n.k === 'p');
  return `<div class="pp-say">\n${name(o.p, o.lang)}\n${tagOf(h1)}\n${
    lede ? tagOf(lede, 'lede') : ''}\n<div class="acts">${o.acts}</div>\n`
    + `<p class="pp-demo">${esc(o.p.note[o.lang])}</p>\n</div>`;
}

/** `o`: { p, lead, lang, ctx, acts, ids } */
export function desk(o) {
  const panels = o.ids.slice(0, DESK.length).map((id, i) => panel(
    screenIn(o.ctx, id, o.lang), i ? `pp-front pp-${DESK[i]}` : 'pp-wall',
    i ? '' : o.lead[0].t, { eager: i === 0, sizes: SHOWN[i] })).join('\n');
  return `<section class="pp-hero">\n${words(o)}\n<div class="pp-desk">\n${
    panels}\n</div>\n</section>`;
}

/** The app itself, one screen, large enough to read. */
export function appWindow(o) {
  const main = panel(screenIn(o.ctx, o.ids[0], o.lang), 'pp-main',
    o.lead[0].t, { eager: true, crop: true });
  return `<section class="pp-hero pp-window">\n${words(o)}\n`
    + `<div class="pp-app">\n${main}\n</div>\n</section>`;
}
