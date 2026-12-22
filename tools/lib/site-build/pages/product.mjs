// A product page: its opening (opening.mjs), then one held scene per
// section of the copy, each with one screen. Code places; the words are
// website-copy's own.
import { esc } from '../html.mjs';
import { autoBlock, blockFits, blockSection } from '../blocks/index.mjs';
import { picturesOf } from '../blocks/shots.mjs';
import { clickEvent } from './clicks.mjs';
import { APP_PENDING } from './needs.mjs';
import { appWindow, desk, DESK, label, name } from './opening.mjs';
import { pairScreens } from './pair.mjs';
import { panel, screenIn, whole } from './panel.mjs';
import { tooWide } from './type-size.mjs';
import { wordsOf } from './words-of.mjs';
import { productOf } from './product-facts.mjs';
import { partFor } from '../story/parts.mjs';
import { storyOpening } from '../story/opening.mjs';

/** The scene compositions, in turn, each page its own; a section with
 * two screens always sets them as an offset pair, three as a row. */
export const SCENES = { desk: ['full', 'bleed', 'pair'],
  window: ['full', 'side'] };

/** A button; a counted one names its event for the page's script. */
function action(call, lang, href, event) {
  const count = event ? ` data-mf-block="count" data-count="${event
  }" data-lang="${lang}"` : '';
  return `<a class="btn" href="${esc(href)}"${count}>${
    esc(call.label[lang])}</a>`;
}

/** A scene's composition. A desktop too wide to be read where it would
 * stand gives way to its phone twin, beside the words. */
function kindOf(screens, turn) {
  if (screens.length > 2) return 'trio';
  if (screens.length > 1) return 'pair';
  return tooWide(screens[0]) ? 'side pp-phones' : turn;
}

// wider than tall enough to fill its column; else it is held narrower
const squarish = (s) => s.h > s.w * 0.8;

function shot(s, { kind, variant, n, from, alt }) {
  // a row's columns are narrow: there a filed twin is what reads
  const phone = kind === 'trio' ? Boolean(s.phone && s.type) : tooWide(s);
  const seen = whole(s, phone ? 'phone' : variant);
  const cls = `pp-shot${n ? ' pp-extra' : ''} st-card${from
    ? ` pp-from-${from}` : ''}${phone ? ' pp-mobile' : ''}${
    !phone && kind !== 'trio' && squarish(seen) ? ' pp-square' : ''}`;
  return panel(seen, cls, alt, { crop: true, measured: true });
}

/** `s`: { nodes, ids, i, p, lang, ctx } */
/** A section whose words are a list takes the block made for it, else
 * null. */
export function listed(nodes, english, { i, lang, ctx }) {
  const id = autoBlock(english);
  return id && blockFits(id, nodes, {}) ? blockSection(id, nodes, {
    n: i + 1, lang, direction: ctx.direction,
    pics: picturesOf(id, english, {}, ctx.screens) }) : null;
}

function scene({ nodes, ids, i, p, lang, ctx }) {
  const turns = p.window ? SCENES.window : SCENES.desk;
  const screens = ids.map((id) => screenIn(ctx, id, lang));
  const kind = kindOf(screens, turns[i % turns.length]);
  // beside the words a screen is shown for all it holds
  const variant = kind === 'side' ? 'tall' : 'rows';
  // st-card: the home page's turn motion, from the opening's own angle
  const shots = screens.map((s, n) => shot(s, { kind, variant, n,
    from: p.window ? null : DESK[p.screens.indexOf(ids[n])],
    alt: nodes[0].t })).join('\n');
  // three stand in a row of their own, which a tablet swipes
  const row = kind === 'trio' ? `<div class="pp-row">\n${shots}\n</div>`
    : shots;
  const flip = kind.endsWith('pp-phones') && i % 2 ? ' pp-flip' : '';
  return `<section class="pp-scene pp-${kind}${flip}" id="s${i + 1}">\n`
    + `<div class="pp-say">\n${wordsOf(nodes)}\n</div>\n`
    + `<div class="pp-stand">\n${row}\n${label(p, lang)}\n</div>\n`
    + '</section>';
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

function fresh(p, scenes) {
  const taken = new Set(scenes.flat());
  const unseen = p.screens.filter((id) => !taken.has(id)
    && !p.signed?.includes(id));
  // two stay back for the opening's window
  for (const [i, ids] of scenes.entries()) {
    if (i && p.signed?.includes(ids[0]) && unseen.length > 2) {
      scenes[i] = [unseen.pop()];
    }
  }
}

/** Which screens stand where. With further captures the scenes take
 * those first, three at most each, and leave the desk's large screen to
 * the opening. A window holds one screen a section. */
export function placed(p, sections) {
  const more = !p.window && p.extra?.length;
  const paired = pairScreens(sections, more ? p.screens.slice(1)
    : p.screens);
  const scenes = paired.map((ids) => ids.slice(0, p.window ? 1 : 3));
  // the opening takes what no section shows: a page shows a screen once
  // the home page has shown the signed screens: a later section of a
  // window takes one the visitor has not seen, the latest filed first
  if (p.window) fresh(p, scenes);
  const used = new Set(scenes.flat());
  const spare = [false, true].flatMap((signed) => p.screens.filter(
    (id) => !used.has(id) && p.signed?.includes(id) === signed));
  if (spare.length) return { opening: spare, scenes };
  // none to spare: it repeats, the first section's screen in front
  const front = scenes[0]?.[0];
  const lead = p.screens.filter((id) => id === front);
  return { scenes, opening: p.window ? lead
    : [...lead, ...p.screens.filter((id) => id !== front)] };
}

/** The last word: the name and its action on one line of the page's
 * grid. A button still waiting for its address lands here. */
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
  // two calls that read and go alike are one button
  const acts = [...new Set(page.copy.callsToAction.map((c) => action(c, lang,
    linkOf(c.destination) ?? '', clickEvent(page, ctx, c.destination))))]
    .join('');
  // the English copy pairs them, so both languages match
  const at = placed(p, page.doc.en.sections);
  const opening = p.window ? appWindow : desk;
  const story = ctx.stories?.[p.name];
  const told = { lang, name: p.name, note: p.note[lang],
    words: ctx.words };
  const said = { p, lead: doc.lead, lang, ctx, acts, story };
  return [story?.cover?.own ? storyOpening(said)
    : opening({ ...said, ids: at.opening }),
    ...doc.sections.map((nodes, i) => partFor(story,
      page.doc.en.sections[i][0].t, nodes, told)
      ?? listed(nodes, page.doc.en.sections[i], { i, lang, ctx })
      ?? scene({ nodes, ids: at.scenes[i], i, p, lang, ctx })),
    questions(page.copy.faq, lang), closing(p, lang, acts)]
    .filter(Boolean).join('\n');
}
