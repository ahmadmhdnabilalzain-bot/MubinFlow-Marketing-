// The two openings of a product page, flat and whole inside the section:
// the words on one side, the screens on the other. The desk: a large
// screen with two standing under it. The window: the app, its screen in
// front and the next one's edge behind.
import { esc, tagOf } from '../html.mjs';
import { panel, screenIn, whole } from './panel.mjs';

/** The places of the desk's panels, by their order. */
export const DESK = ['wall', 'a', 'b'];
// as product.css places them; the supporting two are not on a phone
const WIDE = '(max-width: 63.99rem)';
const SHOWN = [`${WIDE} 100vw, 60vw`, `${WIDE} 60vw, 28vw`,
  `${WIDE} 1px, 28vw`];
// a lead longer than this would push a phone's picture out of sight
const LONG = 220;

/** Not a paragraph: a product name and its mark mix scripts in Arabic. */
export const name = (p, lang) => `<div class="pp-name">${esc(p.name)} <span `
  + `class="pp-live"><i></i>${esc(p.live[lang])}</span></div>`;

/** The label every demo screen carries. */
export const label = (p, lang) => `<p class="pp-demo">${
  esc(p.note[lang])}</p>`;

/** `o`: the opening's order; `cls` and `stand` place its screens. */
function opening(o, cls, stand, shots) {
  const [h1, ...rest] = o.lead;
  const lede = rest.find((n) => n.k === 'p');
  const long = (lede?.t.length ?? 0) > LONG ? ' pp-long' : '';
  return `<section class="pp-hero${cls}${long}">\n<div class="pp-say">\n${
    name(o.p, o.lang)}\n${tagOf(h1)}\n${lede ? tagOf(lede, 'lede') : ''}\n`
    + `<div class="acts">${o.acts}</div>\n</div>\n<div class="${stand}">\n${
      shots.join('\n')}\n${label(o.p, o.lang)}\n</div>\n</section>`;
}

/** `o`: { p, lead, lang, ctx, acts, ids } */
export function desk(o) {
  // alone, a screen with a phone twin stands as that twin: its words read
  const alone = (s) => (o.ids.length === 1 && s.phone && s.type
    ? 'phone' : 'rows');
  const shots = o.ids.slice(0, DESK.length).map((id, i) => panel(
    whole(screenIn(o.ctx, id, o.lang), alone(screenIn(o.ctx, id, o.lang))),
    i ? `pp-front pp-${DESK[i]}` : 'pp-wall', i ? '' : o.lead[0].t,
    { eager: i === 0, crop: i === 0, sizes: SHOWN[i] }));
  return opening(o, '', 'pp-desk', shots);
}

/** The app: `ids` front first, then the one whose edge shows behind. */
export function appWindow(o) {
  const shots = o.ids.slice(0, 2).map((id, i) => panel(
    whole(screenIn(o.ctx, id, o.lang)), i ? 'pp-back' : 'pp-main',
    i ? '' : o.lead[0].t, { eager: !i, crop: !i })).reverse();
  return opening(o, ' pp-window', 'pp-app', shots);
}
