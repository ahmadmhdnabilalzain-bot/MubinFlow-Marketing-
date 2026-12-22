// A product page: its first screen is the product's desk (one large
// screen on a wall with two standing in front), then one held scene per
// section of the copy, each with one screen. Code places; the words are
// website-copy's own. Screens are never mirrored.
import { esc, tagOf } from '../html.mjs';
import { pairScreens } from './pair.mjs';
import { productOf } from './product-facts.mjs';

/** The scene compositions, taken in turn. */
export const SCENES = ['close', 'floor', 'rise'];

/** The places of the opening's panels, by their order. */
const DESK = ['wall', 'a', 'b'];

/** A phone's own, readable crop of a screen. */
const small = (f) => `<source media="(max-width:40rem)" srcset="${f.src}" `
  + `width="${f.w}" height="${f.h}">`;

function panel(s, cls, alt, { eager, crop } = {}) {
  const img = `<img src="${s.src}" width="${s.w}" height="${s.h}" alt="${
    esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
  const inner = crop && s.focus
    ? `<picture>${small(s.focus)}${img}</picture>` : img;
  return `<figure class="pp-panel ${cls}">${inner}</figure>`;
}

const name = (p, lang) => `<p class="pp-name">${esc(p.name)} <span `
  + `class="pp-live"><i></i>${esc(p.live[lang])}</span></p>`;

const action = (call, lang, href) => `<a class="btn" href="${
  esc(href)}">${esc(call.label[lang])}</a>`;

function hero(p, lead, lang, ctx, acts) {
  const [h1, ...rest] = lead;
  const lede = rest.find((n) => n.k === 'p');
  const desk = p.screens.slice(0, DESK.length).map((id, i) => panel(
    ctx.screens[id], i ? `pp-front pp-${DESK[i]}` : 'pp-wall', p.name,
    { eager: i === 0 })).join('\n');
  return `<section class="pp-hero">\n<div class="pp-say">\n${
    name(p, lang)}\n${tagOf(h1)}\n${lede ? tagOf(lede, 'lede') : ''}\n`
    + `<div class="acts">${acts}</div>\n<p class="pp-demo">${
      esc(p.note[lang])}</p>\n</div>\n<div class="pp-desk">\n${
      desk}\n</div>\n</section>`;
}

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

function scene(nodes, ids, i, p, ctx) {
  // st-card: the home page's turn motion, from the opening's own angle
  const shots = ids.map((id, n) => {
    const from = DESK[p.screens.indexOf(id)];
    return panel(ctx.screens[id], `pp-shot${n ? ' pp-extra' : ''} st-card${
      from ? ` pp-from-${from}` : ''}`, nodes[0].t, { crop: true });
  }).join('\n');
  return `<section class="pp-scene pp-${SCENES[i % SCENES.length]}" `
    + `id="s${i + 1}">\n<div class="pp-say">\n${words(nodes)}\n</div>\n`
    + `<div class="pp-stand">\n${shots}\n</div>\n</section>`;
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
  const shots = pairScreens(page.doc.en.sections, p.screens);
  return [hero(p, doc.lead, lang, ctx, acts),
    ...doc.sections.map((nodes, i) => scene(nodes, shots[i], i, p, ctx)),
    close(p, lang, acts)].join('\n');
}
