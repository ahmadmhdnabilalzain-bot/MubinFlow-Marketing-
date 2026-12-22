// The staged home page where a product files its story: the first screen
// at work, one record as its readers see it under the section that claims
// the difference, the other products' own moment, and one closing scene.
// A section that only names the products again is left out: each already
// has its moment.
import { esc, tagOf } from '../html.mjs';
import { actionLink, altOf, productName } from '../stage.mjs';
import { runsOf, shapeOf } from '../stage-shape.mjs';
import { storyHero } from './hero.mjs';
import { records } from './records.mjs';
import { shot, shown } from './shot.mjs';

/** A further product's moment: its line, its action and its screens. */
function moment(g, i, p, home) {
  const story = p.stories[g.product.en];
  const line = home.products.find((x) => x.product === g.product.en)?.line;
  const ids = story?.cover.more ?? [];
  if (!ids.length) return '';
  const shots = ids.map((id) => shot(shown(story, id, p.lang), {
    alt: altOf(g, p.lang), cls: 'sty-desk',
    sizes: '(min-width: 64rem) 72vw, 100vw' })).join('\n');
  return `<section class="sty-sec sty-warm sty-moment">\n<div class=`
    + `"sty-words">\n<a href="${esc(p.about[i])}">${productName(g, p.lang,
      'h2')}</a>\n<div><p>${esc(line?.[p.lang] ?? '')}</p>${
      actionLink(g, p, i, 'btn alt')}</div>\n</div>\n<div class="sty-wall">\n`
    + `${shots}\n</div>\n`
    + `<p class="sty-note">${esc(g.note?.[p.lang] ?? '')}</p>\n</section>`;
}

/** The last scene: the closing heading and each product's way in. */
function closing(p, home, paths, intro) {
  const runs = paths ? runsOf(paths, p.first.groups, p.lang).flat() : [];
  const doors = p.first.groups.map((g, i) => {
    const say = runs.filter((r) => r.i === i).map((r) => r.text).join(' ');
    return `<li>${productName(g, p.lang, 'p')}${say ? `<p>${esc(say)}</p>`
      : ''}${actionLink(g, p, i, 'btn')}</li>`;
  }).join('\n');
  return `<section class="sty-end" id="start">\n<h2>${
    esc(home.closing.heading[p.lang])}</h2>\n<p class="sty-answer">${
    esc(intro)}</p>\n<ul>\n${doors}\n</ul>\n`
    + '</section>';
}

/** The home page's body. `p`: the staged page's facts, with `stories`,
 * `words` and `english` (the English sections). */
export function storyHome(doc, p, home) {
  const shapes = p.english.map((n) => shapeOf(n, p.first.groups));
  const at = (shape) => doc.sections[shapes.indexOf(shape)];
  const claim = at('words') ?? doc.sections[0];
  const said = p.first.lead?.[p.lang] ?? '';
  const intro = doc.lead.find((n) => n.k === 'p' && n.t !== said)?.t;
  const [lead, ...others] = p.first.groups;
  const story = p.stories[lead.product.en];
  const middle = story?.records
    ? records(claim, { ...story, lines: p.lines }, p) : plain(claim);
  return [storyHero(doc.lead, p), middle,
    ...others.map((g, n) => moment(g, n + 1, p, home)),
    closing(p, home, at('paths'), unsaid(intro, said))].join('\n');
}

const SENTENCE = /(?<=[.!?؟])\s+/;
/** `text` without the sentences the first screen already said. */
const unsaid = (text = '', said) => text.split(SENTENCE)
  .filter((s) => !said.replace(/\s+/g, '').includes(s.replace(/\s+/g, '')))
  .join(' ');

const plain = (nodes) => `<section class="sty-sec sty-light">\n<div `
  + `class="sty-words">\n${tagOf(nodes[0])}\n<div>${nodes.slice(1)
    .map((n) => tagOf(n)).join('\n')}</div>\n`
  + '</div>\n</section>';
