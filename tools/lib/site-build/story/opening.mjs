// A product page's own first screen, where its story files one: screens
// the home page did not show, large beside the signed words.
import { tagOf } from '../html.mjs';
import { label, name } from '../pages/opening.mjs';
import { wall } from './parts.mjs';
import { shot, shown } from './shot.mjs';

/** A tall screen is shown square; a wide one as a desk. */
const shapeClass = (pic) => (pic.h > pic.w * 0.8 ? 'sty-desk sty-square'
  : 'sty-desk');

/** `o`: { p, lead, lang, acts, story } */
export function storyOpening(o) {
  const [h1, ...rest] = o.lead;
  const lede = rest.find((n) => n.k === 'p');
  const own = o.story.cover.own;
  return `<section class="hero st sty-own">\n<div class="sty-side">\n${
    name(o.p, o.lang)}\n${tagOf(h1)}\n${lede ? tagOf(lede, 'lede') : ''
  }\n<div class="acts">${o.acts}</div>\n</div>\n<div class="sty-b">\n${
    own.wall ? wall(own.wall, o.story, o, h1.t, ' sty-collage')
      : device(o, own, h1.t)}\n${label(o.p, o.lang)}\n</div>\n</section>`;
}

/** A desk screen with a phone standing on it. */
function device(o, own, alt) {
  const pic = shown(o.story, own.desk, o.lang);
  const desk = shot(pic, { alt, eager: true, cls: shapeClass(pic),
    sizes: '(min-width: 64rem) 55vw, 100vw' });
  const phone = own.phone ? `<div class="sty-phone">${shot(shown(o.story,
    own.phone, o.lang), { alt, eager: true,
    sizes: '(min-width: 64rem) 14vw, 40vw' })}</div>` : '';
  return `<div class="sty-set">${desk}${phone}</div>`;
}
