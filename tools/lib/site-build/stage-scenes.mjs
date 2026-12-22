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

function panel(g, p, id) {
  const s = p.screens[id];
  const line = g.lines?.[id]?.[p.lang];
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
    const held = g.screens.filter((id) => p.screens[id]);
    // the first scene takes the opening's front screen, then peels back
    const ids = i ? held : held.reverse();
    return `<section class="sc sc-${i ? 'b' : 'a'} n${ids.length}"${
      i ? '' : ' id="products"'}>\n`
      + `<div class="sc-hold">\n${say(g, i, p, sections)}\n`
      + `<div class="sc-run">\n${ids.map((id) => panel(g, p, id))
        .join('\n')}\n</div>\n</div>\n</section>`;
  }).join('\n');
}

const texts = (nodes, cls) => nodes.map((n) => tagOf(n,
  n.k === 'p' ? cls : '')).join('\n');

/** The company: the concept's own heading and text, with the page's
 * answer paragraph first, and one line under each product's name. */
export function stageAbout(p, lead, home) {
  if (!home) return '';
  const said = p.first.lead?.[p.lang];
  const own = lead?.find((n) => n.k === 'p' && n.t !== said);
  const text = [own?.t, home.about.text[p.lang]].filter(Boolean);
  const lines = p.first.groups.map((g, i) => `<li><a href="${
    esc(p.about[i])}">${esc(g.product[p.lang])}</a>\n<p>${
    esc(home.products.find((x) => x.product === g.product.en).line[p.lang])
  }</p></li>`).join('\n');
  return `<section class="st-what st-company">\n<h2>${
    esc(home.about.heading[p.lang])}</h2>\n<div class="st-story">\n${
    text.map((t, i) => `<p${i ? '' : ' class="st-big"'}>${esc(t)}</p>`)
      .join('\n')}\n</div>\n<ul>\n${lines}\n</ul>\n</section>\n`;
}

/** The page's answer paragraph, when the first screen speaks its own
 * line instead: the search markup quotes it, so the page must show it. */
function answerOf(p, lead) {
  const said = p.first.lead?.[p.lang];
  const own = said && lead?.find((n) => n.k === 'p' && n.t !== said);
  return own ? `<section class="st-what">\n${tagOf(own, 'st-big')
  }\n</section>\n` : '';
}

/** The copy's sections that are not a product's own, under the company
 * block. Without it the first is the answer, set large once, and the
 * product names follow as anchors. */
export function stageWhat(sections, p, lead, home) {
  const own = p.first.groups.map((g) => sectionOf(sections, g, p.lang));
  const names = home ? '' : `\n<ul>${p.first.groups.map((g, i) => `<li><a `
    + `href="${esc(p.about[i])}">${esc(g.product[p.lang])}</a></li>`)
    .join('')}</ul>`;
  const rest = sections.filter((s) => !own.includes(s));
  const first = home ? stageAbout(p, lead, home) : answerOf(p, lead);
  return first + rest.map((nodes, i) => {
    const [head, ...body] = nodes;
    const last = i === rest.length - 1 ? names : '';
    return i === 0 && !home
      ? `<section class="st-what">\n${texts(nodes, 'st-big')}${
        last}\n</section>`
      : `<section class="st-what st-more">\n${tagOf(head)}\n`
        + `<div class="cols">\n${texts(body, '')}\n</div>${
          last}\n</section>`;
  }).join('\n');
}

/** The closing: its own heading (else the signed line once more), both
 * actions, the light. */
export function stageClose(p, home) {
  const line = home?.closing.heading[p.lang] ?? p.first.headline?.[p.lang];
  const both = p.first.groups.map((g, i) => actionLink(g, p, i,
    i ? 'btn alt' : 'btn')).join('');
  return `<section class="st-end">\n${line
    ? `<p class="st-big">${esc(line)}</p>\n` : ''}<div class="acts">${
      both}</div>\n</section>`;
}
