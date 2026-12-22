// A product page's deeper proof, one kind to a section of the copy: a
// flow followed step by step, one screen explained part by part, and
// further screens of the client side. The words are the section's own.
import { esc, tagOf } from '../html.mjs';
import { said } from '../ui-words.mjs';
import { rings, shot, shown } from './shot.mjs';

const words = (nodes) => `<div class="sty-words">\n${tagOf(nodes[0])}\n<div>${
  nodes.slice(1).map((n) => tagOf(n)).join('\n')}</div>\n</div>`;

const note = (p) => `<p class="sty-note">${esc(p.note ?? '')}</p>`;

/** A step's name over its screen; its number where the page's language
 * has no name that passed its gate. */
function step(story, i, p) {
  const key = story.flow.names?.[i];
  const own = key && said(p.words, p.lang, key);
  return own ? `<span class="sty-step">${esc(own)}</span>`
    : `<span class="sty-num" aria-hidden="true">${i + 1}</span>`;
}

/** Phones in the order of the work; a wide screen walks along them as the
 * reader scrolls, a small one swipes. */
function flow(nodes, story, p) {
  const steps = story.flow.steps.map((id, i) => `<li style="--n:${i}">${
    step(story, i, p)}${shot(shown(story, id, p.lang), {
    alt: `${nodes[0].t}, ${i + 1}`, cls: 'sty-hand',
    sizes: '(min-width: 64rem) 24vw, 76vw' })}</li>`).join('\n');
  return `<section class="sty-sec sty-light sty-flow" style="--steps:${
    story.flow.steps.length}">\n<div class="sty-pin">\n${words(nodes)}\n`
    + `<div class="sty-run" tabindex="0" role="group" aria-label="${
      esc(nodes[0].t)}"><ol>\n${steps}\n</ol></div>\n${note(p)}\n</div>\n`
    + `</section>`;
}

/** One screen, its parts lit one after the other. */
function thread(nodes, story, p) {
  const t = story.thread;
  const pic = shown(story, t.screen, p.lang);
  const phone = t.phone && shown(story, t.phone, p.lang);
  const over = `<span class="sty-on-desk">${rings(t.rows?.[p.lang], pic.box)
  }</span>${phone ? `<span class="sty-on-phone">${
    rings(t.phoneRows?.[p.lang], phone.box)}</span>` : ''}`;
  const screen = shot(pic, { alt: nodes[0].t, cls: 'sty-desk', phone, over,
    sizes: '(min-width: 64rem) 64vw, 100vw' });
  return `<section class="sty-sec sty-thread${phone ? ' sty-twin' : ''}">\n${
    words(nodes)}\n<div class="sty-lit">${screen}</div>\n${note(p)
  }\n</section>`;
}

function shelf(nodes, story, p) {
  // wide screens fill the row, each as tall as the others
  if (story.shelf.wide) {
    return `<section class="sty-sec sty-light sty-shelf">\n${words(nodes)
    }\n${wall(story.shelf.screens, story, p, nodes[0].t)}\n${note(p)
    }\n</section>`;
  }
  const items = story.shelf.screens.map((id) => `<li>${shot(shown(story, id,
    p.lang), { alt: nodes[0].t, cls: 'sty-hand',
    sizes: '(min-width: 64rem) 30vw, 80vw' })}</li>`).join('\n');
  return `<section class="sty-sec sty-light sty-shelf">\n${words(nodes)}\n`
    + `<div class="sty-stack">\n<ul tabindex="0" aria-label="${
    esc(nodes[0].t)}">\n${items}\n</ul>\n${note(p)
    }\n</div>\n</section>`;
}

/** Several finished pieces, each as a card at its own shape. */
export function wall(ids, story, p, alt, cls = '') {
  const items = ids.map((id) => {
    const pic = shown(story, id, p.lang);
    return `<li style="--r:${(pic.w / pic.h).toFixed(3)}">${shot(pic, { alt,
      cls: 'sty-card', eager: cls === ' sty-collage',
      sizes: '(min-width: 64rem) 30vw, 72vw' })}</li>`;
  }).join('\n');
  return `<ul class="sty-wall${cls}" tabindex="0" aria-label="${
    esc(alt)}">\n${items}\n</ul>`;
}

const pieces = (nodes, story, p) => `<section class="sty-sec sty-sheet">\n${
  words(nodes)}\n${wall(story.wall.pieces, story, p, nodes[0].t,
    story.wall.month ? ' sty-month' : '')}\n${
  note(p)}\n</section>`;

const KINDS = { flow, thread, shelf, wall: pieces };

/** The part that answers a section, by its English heading; null when the
 * story has none for it. `p`: { lang, name, note }. */
export function partFor(story, heading, nodes, p) {
  const kind = Object.keys(KINDS).find((k) => story?.[k]?.answers
    === heading);
  return kind ? KINDS[kind](nodes, story, p) : null;
}
