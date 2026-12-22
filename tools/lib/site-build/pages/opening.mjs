// The two openings of a product page. The desk: a large screen on a wall
// with two standing in front. The window: the app itself, face on, under
// the words and running into the fold.
import { esc, tagOf } from '../html.mjs';
import { panel, screenIn } from './panel.mjs';

/** The places of the desk's panels, by their order. */
export const DESK = ['wall', 'a', 'b'];

export const name = (p, lang) => `<p class="pp-name">${esc(p.name)} <span `
  + `class="pp-live"><i></i>${esc(p.live[lang])}</span></p>`;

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
    o.p.name, { eager: i === 0 })).join('\n');
  return `<section class="pp-hero">\n${words(o)}\n<div class="pp-desk">\n${
    panels}\n</div>\n</section>`;
}

export function appWindow(o) {
  const panels = o.ids.slice(0, 3).map((id, i) => panel(
    screenIn(o.ctx, id, o.lang), i ? `pp-over pp-over-${i}` : 'pp-main',
    o.p.name, { eager: i === 0, crop: i === 0 })).join('\n');
  return `<section class="pp-hero pp-window">\n${words(o)}\n`
    + `<div class="pp-app">\n${panels}\n</div>\n</section>`;
}
