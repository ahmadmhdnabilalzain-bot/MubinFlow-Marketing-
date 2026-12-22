// The home page's first screen and its two turns, as the signed concept
// composes them: each product's real screens stand as a group, one on
// each side of the headline, and then each group gets its own turn as
// the visitor scrolls. Every word comes from website-copy (the home
// page's `firstScreen`); a field that is missing stops the build.
import { esc, tagOf } from './html.mjs';

/** The fields the first screen cannot be made without, per language. */
export function stageFaults(first, languages) {
  if (!first?.groups?.length) {
    return ['website-copy home: no "firstScreen" groups'];
  }
  const out = [];
  first.groups.forEach((g, i) => {
    for (const k of ['product', 'live', 'note', 'action']) {
      for (const lang of languages) {
        if (!g[k]?.[lang]) out.push(`website-copy home: firstScreen group ${
          i + 1} has no ${lang} "${k}"`);
      }
    }
    if (!g.screens?.length || !g.to) out.push(`website-copy home: `
      + `firstScreen group ${i + 1} needs "screens" and "to"`);
  });
  return out;
}

const shot = (s, alt, eager) => `<figure class="st-card"><img src="${s.src}" `
  + `width="${s.w}" height="${s.h}" alt="${esc(alt)}"${eager
    ? ' fetchpriority="high"' : ' loading="lazy"'}></figure>`;

const word = (v, lang, cls) => (v?.[lang]
  ? `<p class="${cls}">${esc(v[lang])}</p>` : '');

function name(g, lang, tag) {
  const live = g.live?.[lang] ? ` <span class="st-live"><i></i>${
    esc(g.live[lang])}</span>` : '';
  return `<${tag} class="st-name">${esc(g.product[lang])}${live}</${tag}>`;
}

const cards = (g, lang, screens) => g.screens.filter((id) => screens[id])
  .map((id, i) => shot(screens[id], g.product[lang], i === 0)).join('\n');

/** The first screen: words between the two groups. `p`: { lang, first,
 * screens, links: [href] }. */
export function stageHero(lead, p) {
  const [h1, ...rest] = lead;
  // the copy's own first-screen words, where it gives them
  const head = p.first.headline?.[p.lang];
  const said = p.first.lead?.[p.lang];
  const text = said ? { k: 'p', t: said } : rest.find((n) => n.k === 'p');
  const acts = p.first.groups.map((g, i) => (g.action?.[p.lang]
    ? `<a class="btn${i ? ' alt' : ''}" href="${esc(p.links[i])}">${
      esc(g.action[p.lang])}</a>` : '')).join('');
  const groups = p.first.groups.map((g, i) => `<div class="st-group `
    + `st-${i ? 'b' : 'a'}">\n${name(g, p.lang, 'p')}\n${
      word(g.note, p.lang, 'st-note')}\n<div class="st-stack">\n${
      cards(g, p.lang, p.screens)}\n</div>\n</div>`).join('\n');
  const title = tagOf(head ? { k: 'h1', t: head } : h1);
  const lede = text ? tagOf(text, 'lede') : '';
  return `<section class="hero st">\n<div class="st-grid">\n`
    + `<div class="st-words">\n${title}\n${lede}\n<div class="acts">${
      acts}</div>\n</div>\n${groups}\n</div>\n`
    + `</section>`;
}

/** The two turns: each product's words held beside its screens, which
 * scroll past in order. The page is only as tall as what it shows. */
export function stageTurns(p) {
  return p.first.groups.map((g, i) => `<section class="st-turn${i % 2
    ? ' flip' : ''}">\n<div class="st-say">\n${name(g, p.lang, 'h2')}\n${
    word(g.line, p.lang, 'lede')}\n${word(g.note, p.lang, 'st-note')}\n${
    g.action?.[p.lang] ? `<a class="btn alt" href="${esc(p.links[i])}">${
      esc(g.action[p.lang])}</a>` : ''}\n</div>\n<div class="st-run">\n${
    cards(g, p.lang, p.screens).replace(/fetchpriority="high"/g,
      'loading="lazy"')}\n</div>\n</section>`).join('\n');
}

/** The home copy's own sections between the first screen and the turns:
 * "what this is", in the copy's words. */
export function stageWhat(sections) {
  return sections.map((nodes) => `<section class="st-what">\n${
    nodes.map((n) => tagOf(n, n.k === 'p' ? 'st-big' : '')).join('\n')
  }\n</section>`).join('\n');
}

const action = (g, p, i) => (g.action?.[p.lang]
  ? `<a class="btn${i ? ' alt' : ''}" href="${esc(p.links[i])}">${
    esc(g.action[p.lang])}</a>` : '');

/** After the turns: the products side by side, then both actions. The
 * menu's "Products" leads to this row. */
export function stageClose(p) {
  const cards = p.first.groups.map((g, i) => `<li>\n${
    name(g, p.lang, 'h2')}\n${action(g, p, i).replace('class="btn"',
    'class="btn alt"')}\n`
    + '</li>').join('\n');
  const both = p.first.groups.map((g, i) => action(g, p, i)).join('');
  return `<section class="st-row" id="products">\n<ul>\n${cards}\n`
    + `</ul>\n</section>\n<section class="st-end">\n<div class="acts">${
      both}</div>\n</section>`;
}
