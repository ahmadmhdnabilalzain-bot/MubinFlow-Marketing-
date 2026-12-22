// A product page's own first screen, where its story files one: screens
// the home page did not show, large beside the signed words.
import { tagOf } from '../html.mjs';
import { label, name } from '../pages/opening.mjs';
import { shot, shown } from './shot.mjs';

/** A piece taller than wide stands at its own shape; a tall screen is
 * shown square; a wide one as a desk. */
const shapeClass = (pic) => {
  if (pic.h > pic.w) return 'sty-desk sty-piece';
  return pic.h > pic.w * 0.8 ? 'sty-desk sty-square' : 'sty-desk';
};

/** `o`: { p, lead, lang, acts, story } */
export function storyOpening(o) {
  const [h1, ...rest] = o.lead;
  const lede = rest.find((n) => n.k === 'p');
  const own = o.story.cover.own;
  const pic = shown(o.story, own.desk, o.lang);
  const desk = shot(pic, { alt: h1.t, eager: true,
    cls: shapeClass(pic),
    sizes: '(min-width: 64rem) 55vw, 100vw' });
  const phone = own.phone ? `<div class="sty-phone">${shot(shown(o.story,
    own.phone, o.lang), { alt: h1.t, eager: true,
    sizes: '(min-width: 64rem) 14vw, 40vw' })}</div>` : '';
  return `<section class="hero st sty-own">\n<div class="sty-side">\n${
    name(o.p, o.lang)}\n${tagOf(h1)}\n${lede ? tagOf(lede, 'lede') : ''
  }\n<div class="acts">${o.acts}</div>\n</div>\n<div class="sty-b">\n<div `
    + `class="sty-set">${desk}${phone}</div>\n${label(o.p, o.lang)}\n</div>`
    + `\n</section>`;
}
