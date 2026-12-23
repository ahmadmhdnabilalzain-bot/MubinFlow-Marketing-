// The first screen told by the product itself: the headline and both
// buttons whole above the fold, and under them each product at work, side
// by side and of one size, rising from a lit floor. Where a story files
// two phone screens, the second takes the first's place once: a quote
// becomes a policy. Every word comes from website-copy.
import { esc, tagOf } from '../html.mjs';
import { actionLink, altOf, productName } from '../stage.mjs';
import { shot, shown } from './shot.mjs';

const DESK = '(min-width: 64rem) 46vw, 100vw';
const PHONE = '(min-width: 64rem) 13vw, 40vw';

function phones(story, g, lang) {
  const ids = story.cover.phones ?? [];
  const alt = altOf(g, lang);
  return `<div class="sty-phone${ids.length > 1 ? ' sty-turn' : ''}">${
    ids.map((id) => shot(shown(story, id, lang), { alt, sizes: PHONE,
      eager: true })).join('')}</div>`;
}

function stand(g, i, p) {
  const story = p.stories[g.product.en];
  if (!story) return '';
  const desk = shot(shown(story, story.cover.desk, p.lang), { eager: true,
    alt: altOf(g, p.lang), sizes: DESK, cls: 'sty-desk' });
  return `<div class="sty-stand sty-${i ? 'b' : 'a'}">\n<div class=`
    + `"sty-name"><a href="${esc(p.about[i])}">${
      productName(g, p.lang, 'span')}</a><p class="sty-note">${
      esc(g.note?.[p.lang] ?? '')}</p></div>\n<div class="sty-set">${desk}${
      phones(story, g, p.lang)}</div>\n</div>`;
}

/** `p`: { lang, first, stories, links, count }. */
export function storyHero(lead, p) {
  const [h1, ...rest] = lead;
  const head = p.first.headline?.[p.lang];
  const said = p.first.lead?.[p.lang];
  const text = said ? { k: 'p', t: said } : rest.find((n) => n.k === 'p');
  const acts = p.first.groups.map((g, i) => actionLink(g, p, i,
    i ? 'btn alt' : 'btn')).join('');
  const stands = p.first.groups.map((g, i) => stand(g, i, p)).join('\n');
  return `<section class="hero st sty-hero">\n<div class="sty-say">\n${
    tagOf(head ? { k: 'h1', t: head } : h1)}\n${
    text ? tagOf(text, 'lede') : ''}\n<div class="acts">${acts}</div>\n`
    + `</div>\n<div class="sty-stage">\n${stands}\n</div>\n</section>`;
}
