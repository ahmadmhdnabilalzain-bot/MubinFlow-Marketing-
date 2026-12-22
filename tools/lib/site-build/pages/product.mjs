// A product page: its opening (opening.mjs), then one held scene per
// section of the copy, each with one screen. Code places; the words are
// website-copy's own.
import { esc } from '../html.mjs';
import { clickEvent } from './clicks.mjs';
import { APP_PENDING } from './needs.mjs';
import { appWindow, desk, DESK, name } from './opening.mjs';
import { pairScreens } from './pair.mjs';
import { panel, screenIn } from './panel.mjs';
import { wordsOf } from './words-of.mjs';
import { productOf } from './product-facts.mjs';

/** The scene compositions, taken in turn. */
export const SCENES = ['close', 'floor', 'rise'];

/** A button; a counted one names its event for the page's script. */
function action(call, lang, href, event) {
  const count = event ? ` data-mf-block="count" data-count="${event
  }" data-lang="${lang}"` : '';
  return `<a class="btn" href="${esc(href)}"${count}>${
    esc(call.label[lang])}</a>`;
}

/** `s`: { nodes, ids, i, p, lang, ctx } */
function scene({ nodes, ids, i, p, lang, ctx }) {
  // st-card: the home page's turn motion, from the opening's own angle
  const shots = ids.map((id, n) => {
    const from = p.window ? null : DESK[p.screens.indexOf(id)];
    return panel(screenIn(ctx, id, lang), `pp-shot${n ? ' pp-extra' : ''
    } st-card${from ? ` pp-from-${from}` : ''}`, nodes[0].t, { crop: true });
  }).join('\n');
  return `<section class="pp-scene pp-${SCENES[i % SCENES.length]}" `
    + `id="s${i + 1}">\n<div class="pp-say">\n${wordsOf(nodes)}\n</div>\n`
    + `<div class="pp-stand">\n${shots}\n</div>\n</section>`;
}

/** One question as one box: a summary is a flex row, and in Arabic the
 * names inside it are isolated, so bare words would each become a column
 * of their own. */
export const question = (words) => `<span class="q">${esc(words)}</span>`;

/** The copy's questions, each opening on its answer. The site layer
 * reads them from here into the FAQ markup. */
export function questions(faq, lang) {
  if (!faq?.length) return '';
  return `<section class="pp-faq">\n${faq.map((f) => `<details><summary>${
    question(f.question[lang])}</summary>\n<p>${esc(f.answer[lang])
  }</p></details>`).join('\n')}\n</section>`;
}

/** Which screens stand where. A desk shows the signed ones and its
 * scenes come back to them; a window keeps each capture to one place,
 * unless the sections take them all: it still opens on the first. */
export function placed(p, sections) {
  const paired = pairScreens(sections, p.screens);
  if (!p.window) return { opening: p.screens, scenes: paired };
  const scenes = paired.map((ids) => ids.slice(0, 1));
  const used = new Set(scenes.flat());
  const spare = p.screens.filter((id) => !used.has(id));
  // the window is never empty: with none to spare it repeats the first
  return { opening: spare.length ? spare : p.screens.slice(0, 1), scenes };
}

/** The last word. A button still waiting for its address lands here. */
export function closing(p, lang, acts) {
  const id = acts.includes(`href="${APP_PENDING}"`)
    ? ` id="${APP_PENDING.slice(1)}"` : '';
  return `<section class="pp-end"${id}>\n${name(p, lang)}\n`
    + `<div class="acts">${acts}</div>\n</section>`;
}

/** The body of a product page. `linkOf(destination)` gives the href. */
export function productBody(page, lang, ctx, linkOf) {
  const p = productOf(page, ctx);
  const doc = page.doc[lang];
  const acts = page.copy.callsToAction.map((c) => action(c, lang,
    linkOf(c.destination) ?? '', clickEvent(page, ctx, c.destination)))
    .join('');
  // the English copy pairs them, so both languages match
  const at = placed(p, page.doc.en.sections);
  const opening = p.window ? appWindow : desk;
  return [opening({ p, lead: doc.lead, lang, ctx, acts, ids: at.opening }),
    ...doc.sections.map((nodes, i) => scene({ nodes, ids: at.scenes[i], i,
      p, lang, ctx })),
    questions(page.copy.faq, lang), closing(p, lang, acts)]
    .filter(Boolean).join('\n');
}
