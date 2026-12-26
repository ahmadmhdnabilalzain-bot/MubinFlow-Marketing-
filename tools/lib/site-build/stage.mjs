// The home page's first screen, as the signed concept composes it: each
// product's real screens stand as a stack, one on each side of the
// headline, the first screen in front (the rest of the page is
// stage-scenes.mjs). Every word comes from website-copy (`firstScreen`); a
// missing field stops the build.
import fs from 'node:fs';
import { nameLines } from './names.mjs';
import { screenIn, source } from './pages/panel.mjs';
import { esc, tagOf } from './html.mjs';
import { wideOf } from './face-width.mjs';

/** The first screen's one script: a mouse moves the stacks' depth. */
export const stageScript = fs.readFileSync(new URL('./stage-motion.js',
  import.meta.url), 'utf8');

/** The fields the first screen cannot be made without, per language. */
export function stageFaults(first, languages) {
  if (!first?.groups?.length) {
    return ['website-copy home: no "firstScreen" groups'];
  }
  const out = [];
  first.groups.forEach((g, i) => {
    for (const k of ['product', 'note', 'action']) {
      for (const lang of languages) {
        if (!g[k]?.[lang]) out.push(`website-copy home: firstScreen group ${
          i + 1} has no ${lang} "${k}"`);
      }
    }
    // where the copy gives turn lines, every screen has its own
    for (const id of (g.lines && g.screens) || []) {
      for (const lang of languages) {
        if (!g.lines[id]?.[lang]) out.push(`website-copy home: screen ${
          id} has no ${lang} turn line`);
      }
    }
    if (!g.screens?.length || !g.to) out.push(`website-copy home: `
      + `firstScreen group ${i + 1} needs "screens" and "to"`);
  });
  return out;
}

// how wide each picture is drawn, its crop included, so a phone and a wide
// screen both take a sharp file
const WIDE = '(min-width: 64rem) 40vw, ';
const sizesOf = (crop) => `${WIDE}${Number(crop?.sizes ?? 100)}vw`;

/** A screen's readable part, as its record on the order says: whole
 * cards and rows, never through text. Percentages of the card. */
const cropStyle = (c) => (c ? ` style="inline-size:${Number(c.width)
}%;margin:${Number(c.top)}% 0 0;margin-inline-start:${Number(c.start)}%"`
  : '');

/** The staged screens, each with the crop filed on its own record. */
export const withCrops = (screens, records) => Object.fromEntries(Object
  .entries(screens).map(([id, s]) => {
    const crop = records.find((a) => a.id === id)?.crop;
    return [id, crop ? { ...s, crop } : s];
  }));

// the first screen is above the fold: nothing in it waits to load. A phone
// is handed the front screen's own phone twin.
const shot = (id, s, alt, front, crop) => {
  // in front, a filed twin is what reads at any width
  const seen = front && s.phone ? s.phone : s;
  const img = `<img src="${seen.src}" width="${seen.w}" height="${seen.h
  }" alt="${esc(alt)}" data-sizes="${sizesOf(crop)}"${
    seen === s ? cropStyle(crop) : ''}${
    front ? ' fetchpriority="high"' : ''}>`;
  const framed = seen === s ? '' : ' st-framed';
  return `<figure class="st-card${framed}" data-screen="${esc(id)}">${
    framed ? `<picture>${source('', s.phone.webp, '100vw')}${img}</picture>`
      : img}</figure>`;
};

const word = (v, lang, cls) => (v?.[lang]
  ? `<p class="${cls}">${esc(v[lang])}</p>` : '');

/** A product's name, alone: no readiness mark (LEDGER 5bk). */
export function productName(g, lang, tag) {
  return `<${tag} class="st-name">${nameLines(g.product[lang])}</${tag}>`;
}

/** What a screen's picture shows, in the page's language: the product
 * and the copy's demo label. */
export const altOf = (g, lang) => [g.product[lang], g.note?.[lang]]
  .filter(Boolean).join(', ');

const cards = (g, lang, screens) => g.screens.filter((id) => screens[id])
  .map((id, i) => shot(id, screenIn({ screens }, id, lang),
    altOf(g, lang), i === 0, screens[id].crop))
  .join('\n');

/** A product's action as a button, when the copy gives its label. A
 * counted one names its event, as on the product's own page. */
export function actionLink(g, p, i, cls) {
  if (!g.action?.[p.lang]) return '';
  const event = p.count?.(g);
  const count = event ? ` data-mf-block="count" data-count="${esc(event)
  }" data-lang="${p.lang}"` : '';
  return `<a class="${cls}" href="${esc(p.links[i])}"${count}>${
    esc(g.action[p.lang])}</a>`;
}

// three strips of heading stand behind the first product's front screen
const STRIPS = 0.69;

/** Each front screen's height to its width, where one is known. */
function fronts({ first, screens }) {
  const [a, b] = first.groups.map((g) => {
    const s = screens[g.screens.find((id) => screens[id])];
    const seen = s?.phone ?? s;
    return seen?.w ? seen.h / seen.w : null;
  });
  return [a ? `--tall:${(STRIPS + a).toFixed(3)}` : '',
    b ? `--front-b:${b.toFixed(3)}` : ''].filter(Boolean);
}

/** The headline's length and longest word, which its size and column
 * follow, with how wide its face runs and the shapes of the screens in
 * front. */
function measureOf(text, p) {
  const wide = wideOf(p.lang, p.direction, p.face);
  return [`--chars:${text.length}`, `--word:${
    Math.max(...text.split(/\s+/).map((w) => w.length))}`,
  ...(wide > 1 ? [`--wide:${wide.toFixed(3)}`] : []),
  ...fronts(p)].join(';');
}

/** The first screen: words between the two groups. `p`: { lang, first,
 * screens, links: [href] }. */
export function stageHero(lead, p) {
  const [h1, ...rest] = lead;
  // the copy's own first-screen words, where it gives them
  const head = p.first.headline?.[p.lang];
  const said = p.first.lead?.[p.lang];
  const text = said ? { k: 'p', t: said } : rest.find((n) => n.k === 'p');
  const acts = p.first.groups.map((g, i) => actionLink(g, p, i,
    i ? 'btn alt' : 'btn')).join('');
  const groups = p.first.groups.map((g, i) => `<div class="st-group `
    + `st-${i ? 'b' : 'a'}">\n${productName(g, p.lang, 'p')}\n${
      word(g.note, p.lang, 'st-note')}\n<div class="st-stack">\n${
      cards(g, p.lang, p.screens)}\n</div>\n</div>`).join('\n');
  const title = tagOf(head ? { k: 'h1', t: head } : h1);
  const lede = text ? tagOf(text, 'lede') : '';
  return `<section class="hero st" style="${measureOf(head ?? h1.t, p)}">\n`
    + `<div class="st-grid">\n`
    + `<div class="st-words">\n${title}\n${lede}\n<div class="acts">${
      acts}</div>\n</div>\n${groups}\n</div>\n`
    + `</section>`;
}
