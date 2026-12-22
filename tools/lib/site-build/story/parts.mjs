// A product page's deeper proof, one kind to a section of the copy: a
// flow followed step by step, one screen explained part by part, and
// further screens of the client side. The words are the section's own.
import { esc, tagOf } from '../html.mjs';
import { rings, shot, shown } from './shot.mjs';

const words = (nodes) => `<div class="sty-words">\n${tagOf(nodes[0])}\n<div>${
  nodes.slice(1).map((n) => tagOf(n)).join('\n')}</div>\n</div>`;

const note = (p) => `<p class="sty-note">${esc(p.note ?? '')}</p>`;

/** Phones in the order of the work; a wide screen walks along them as the
 * reader scrolls, a small one swipes. */
function flow(nodes, story, p) {
  const steps = story.flow.steps.map((id, i) => `<li style="--n:${i}"><span `
    + `class="sty-num" aria-hidden="true">${i + 1}</span>${shot(shown(story,
      id, p.lang), { alt: `${nodes[0].t}, ${i + 1}`, cls: 'sty-hand',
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
  const over = `<span class="sty-on-desk">${rings(t.rows?.[p.lang])
  }</span>${phone ? `<span class="sty-on-phone">${
    rings(t.phoneRows?.[p.lang])}</span>` : ''}`;
  const screen = shot(pic, { alt: nodes[0].t, cls: 'sty-desk', phone, over,
    sizes: '(min-width: 64rem) 64vw, 100vw' });
  return `<section class="sty-sec sty-thread${phone ? ' sty-twin' : ''}">\n${
    words(nodes)}\n<div class="sty-lit">${screen}</div>\n${note(p)
  }\n</section>`;
}

function shelf(nodes, story, p) {
  const items = story.shelf.screens.map((id) => `<li>${shot(shown(story, id,
    p.lang), { alt: nodes[0].t, cls: 'sty-hand',
    sizes: '(min-width: 64rem) 26vw, 76vw' })}</li>`).join('\n');
  return `<section class="sty-sec sty-light sty-shelf">\n${words(nodes)}\n`
    + `<ul>\n${items}\n</ul>\n${note(p)}\n</section>`;
}

const KINDS = { flow, thread, shelf };

/** The part that answers a section, by its English heading; null when the
 * story has none for it. `p`: { lang, name, note }. */
export function partFor(story, heading, nodes, p) {
  const kind = Object.keys(KINDS).find((k) => story?.[k]?.answers
    === heading);
  return kind ? KINDS[kind](nodes, story, p) : null;
}
