// A product page: its opening (opening.mjs), then one held scene per
// section of the copy, each with one screen. Code places; the words are
// website-copy's own.
import { esc, tagOf } from '../html.mjs';
import { appWindow, desk, DESK, name } from './opening.mjs';
import { pairScreens } from './pair.mjs';
import { panel, screenIn } from './panel.mjs';
import { productOf } from './product-facts.mjs';

/** The scene compositions, taken in turn. */
export const SCENES = ['close', 'floor', 'rise'];

const action = (call, lang, href) => `<a class="btn" href="${
  esc(href)}">${esc(call.label[lang])}</a>`;

/** The words of one section, in their order. */
function words(nodes) {
  const out = [];
  nodes.forEach((n, i) => {
    if (n.k !== 'li') out.push(tagOf(n));
    else if (nodes[i - 1]?.k !== 'li') {
      const run = nodes.slice(i);
      const end = run.findIndex((x) => x.k !== 'li');
      out.push(`<ul>${run.slice(0, end < 0 ? run.length : end)
        .map((x) => tagOf(x)).join('')}</ul>`);
    }
  });
  return out.join('\n');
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
    + `id="s${i + 1}">\n<div class="pp-say">\n${words(nodes)}\n</div>\n`
    + `<div class="pp-stand">\n${shots}\n</div>\n</section>`;
}

/** Which screens stand where. A desk shows the signed ones and its
 * scenes come back to them; a window keeps each capture to one place. */
function placed(p, sections) {
  const paired = pairScreens(sections, p.screens);
  if (!p.window) return { opening: p.screens, scenes: paired };
  const scenes = paired.map((ids) => ids.slice(0, 1));
  const used = new Set(scenes.flat());
  return { opening: p.screens.filter((id) => !used.has(id)), scenes };
}

const close = (p, lang, acts) => `<section class="pp-end">\n${
  name(p, lang)}\n<div class="acts">${acts}</div>\n</section>`;

/** The body of a product page. `linkOf(destination)` gives the href. */
export function productBody(page, lang, ctx, linkOf) {
  const p = productOf(page, ctx);
  const doc = page.doc[lang];
  const acts = page.copy.callsToAction.map((c) => action(c, lang,
    linkOf(c.destination) ?? '')).join('');
  // the English copy pairs them, so both languages match
  const at = placed(p, page.doc.en.sections);
  const opening = p.window ? appWindow : desk;
  return [opening({ p, lead: doc.lead, lang, ctx, acts, ids: at.opening }),
    ...doc.sections.map((nodes, i) => scene({ nodes, ids: at.scenes[i], i,
      p, lang, ctx })),
    close(p, lang, acts)].join('\n');
}
