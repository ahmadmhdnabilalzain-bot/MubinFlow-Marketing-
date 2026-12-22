// Below the first screen of the staged home page: one held scene per
// product (its panels come forward one after another, scroll driven),
// the "what it is" statement, the products row and the closing. Every
// word comes from website-copy; nothing here writes one.
import { esc, tagOf } from './html.mjs';
import { actionLink, altOf, productName } from './stage.mjs';

const isOf = (name) => (nodes) => nodes[0]?.k !== 'p'
  && nodes[0]?.t?.includes(name);

/** The home copy's section headed with a product's name, if any. */
export const sectionOf = (sections, g, lang) =>
  sections.find(isOf(g.product[lang]));

function panel(g, p, id, i) {
  const s = p.screens[id];
  const line = g.lines?.[i]?.[p.lang];
  return `<figure class="st-card"><img src="${s.src}" width="${s.w}" `
    + `height="${s.h}" alt="${esc(altOf(g, p.lang))}" loading="lazy">${
      line ? `<figcaption>${esc(line)}</figcaption>` : ''}</figure>`;
}

// a heading only where the copy gives it text to head (the answer block)
function say(g, i, p, sections) {
  const own = sectionOf(sections, g, p.lang);
  const text = (own?.slice(1) ?? []).map((n) => tagOf(n,
    n.k === 'p' ? 'lede' : '')).join('\n');
  const note = g.note?.[p.lang];
  return `<div class="sc-say">\n${productName(g, p.lang,
    own ? 'h2' : 'p')}\n${text}${note
    ? `\n<p class="st-note">${esc(note)}</p>` : ''}\n${
    actionLink(g, p, i, 'btn alt')}\n</div>`;
}

/** One held scene per product. `p`: { lang, first, screens, links }. */
export function stageScenes(sections, p) {
  return p.first.groups.map((g, i) => {
    const ids = g.screens.filter((id) => p.screens[id]);
    return `<section class="sc sc-${i ? 'b' : 'a'} n${ids.length}">\n`
      + `<div class="sc-hold">\n${say(g, i, p, sections)}\n`
      + `<div class="sc-run">\n${ids.map((id, n) => panel(g, p, id, n))
        .join('\n')}\n</div>\n</div>\n</section>`;
  }).join('\n');
}

/** "What this is": the copy's sections that are not a product's own, set
 * large on the page grid, the product names as the answer. */
export function stageWhat(sections, p) {
  const own = p.first.groups.map((g) => sectionOf(sections, g, p.lang));
  const names = p.first.groups.map((g, i) => `<li><a href="${
    esc(p.links[i])}">${esc(g.product[p.lang])}</a></li>`).join('');
  const rest = sections.filter((s) => !own.includes(s));
  return rest.map((nodes, i) => `<section class="st-what">\n${
    nodes.map((n) => tagOf(n, n.k === 'p' ? 'st-big' : '')).join('\n')}${
    i === rest.length - 1 ? `\n<ul>${names}</ul>` : ''}\n</section>`)
    .join('\n');
}

/** The products side by side with one screen each, then the closing. The
 * menu's "Products" leads to this row. */
export function stageClose(p) {
  const tiles = p.first.groups.map((g, i) => {
    const id = g.screens.find((s) => p.screens[s]);
    return `<li><a href="${esc(p.links[i])}">\n${id
      ? `<figure class="st-card"><img src="${p.screens[id].src}" width="${
        p.screens[id].w}" height="${p.screens[id].h}" alt="" `
        + 'loading="lazy"></figure>\n' : ''}${
      productName(g, p.lang, 'p')}\n</a></li>`;
  }).join('\n');
  const both = p.first.groups.map((g, i) => actionLink(g, p, i,
    i ? 'btn alt' : 'btn')).join('');
  return `<section class="st-row" id="products">\n<ul>\n${tiles}\n`
    + `</ul>\n</section>\n<section class="st-end">\n<div class="acts">${
      both}</div>\n</section>`;
}
