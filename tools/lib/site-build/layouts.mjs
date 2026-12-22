// The section layouts a page plan may choose from. Each places the
// copy's own nodes of one section; none writes a word. Arabic pages use
// the same layout and mirror through logical CSS properties.
import { esc, mount, tagOf } from './html.mjs';
import { fillSlots } from './slots.mjs';
import { BLOCKS, blockFits, blockSection } from './blocks/index.mjs';

const of = (nodes, ...k) => nodes.filter((n) => k.includes(n.k));
const head = (nodes) => tagOf(nodes[0]);
const paras = (nodes) => of(nodes.slice(1), 'p', 'h3').map((n) => tagOf(n))
  .join('\n');
const items = (nodes) => of(nodes, 'li').map((n) => `<li class="rv">${
  esc(n.t)}</li>`).join('\n');
const list = (nodes) => (of(nodes, 'li').length
  ? `<ol>\n${items(nodes)}\n</ol>` : '');

/** A supplied screen in the device frame; alt is the section's own
 * heading, so no description is invented. */
export const figure = (screen, alt, eager) => (screen
  ? `<figure class="frame" style="margin-block-end:0"><div class="device">`
    + `<img src="${screen.src}" width="${screen.w}" height="${screen.h}" `
    + `alt="${esc(alt)}"${eager ? ' fetchpriority="high"'
      : ' loading="lazy"'}></div></figure>` : '');

const faqPairs = (nodes) => {
  const out = [];
  nodes.forEach((n, i) => {
    if (n.k !== 'h3') return;
    const rest = [];
    for (const m of nodes.slice(i + 1)) {
      if (m.k !== 'p') break;
      rest.push(tagOf(m));
    }
    out.push(`<details><summary><span class="q">${esc(n.t)}</span>`
      + `</summary>${rest.join('')}</details>`);
  });
  return out.join('\n');
};

/** What a section needs for a layout; a layout it cannot fill is not
 * offered to the seat and is refused if chosen. */
export const NEEDS = {
  prose: () => true,
  statement: (n) => of(n, 'li', 'h3').length === 0,
  showcase: (n, s) => Boolean(s),
  rows: (n) => of(n, 'li').length >= 2,
  steps: (n) => of(n, 'li').length >= 2,
  faq: (n) => of(n, 'h3').length >= 1 && of(n, 'li').length === 0,
  band: (n) => of(n, 'li', 'h3').length === 0,
  ...Object.fromEntries(Object.keys(BLOCKS).map((id) => [id,
    (n, screen, filed) => blockFits(id, n, { screen, filed })])),
};

const BODY = {
  prose: (n) => `<div class="head">${head(n)}</div>\n<div class="words">`
    + `${paras(n)}\n${list(n)}</div>`,
  statement: (n) => `<div>${head(n)}\n${paras(n)}</div>`,
  showcase: (n, s) => `<div class="words">${head(n)}\n${paras(n)}\n${
    list(n)}</div>\n<div class="rv">${figure(s, n[0].t)}</div>`,
  rows: (n) => `<div>${head(n)}\n${paras(n)}\n${list(n)}</div>`,
  steps: (n, s, acts, accent) => `<div>${head(n)}\n${paras(n)}\n${mount(
    'path-scrub', { colour: accent }, list(n))}</div>`,
  faq: (n) => `<div>${head(n)}\n${of(n.slice(1, n.findIndex((x) => x.k
    === 'h3')), 'p').map((x) => tagOf(x)).join('')}</div>\n<div>`
    + `${faqPairs(n)}</div>`,
  band: (n, s, acts) => `<div>${head(n)}\n${paras(n)}\n${acts}</div>`,
};
const CLASS = { showcase: 'show' };

/** Words with no heading of their own (copy written as plain prose). */
const plain = (nodes) => `<div class="words">${of(nodes, 'p', 'h3')
  .map((n) => tagOf(n)).join('\n')}\n${list(nodes)}</div>`;

/** One section. `p`: { layout, html, screen, acts, accent, flip, n, lang,
 * filed, direction, forms }. */
export function section(nodes, p) {
  if (BLOCKS[p.layout]) {
    // words the block cannot hold are set as prose, never dropped
    if (!blockFits(p.layout, nodes, p)) return section(nodes, { ...p,
      layout: 'prose' });
    return blockSection(p.layout, nodes, p);
  }
  if (p.html && nodes[0].k === 'h2') {
    return `<section class="sec own" id="s${p.n}">\n<div class="wrap">\n${
      fillSlots(p.html, nodes, { figure: figure(p.screen, nodes[0].t),
        acts: p.acts })}\n</div>\n</section>`;
  }
  const cls = CLASS[p.layout] ?? p.layout;
  const body = nodes[0].k === 'h2'
    ? BODY[p.layout](nodes, p.screen, p.acts, p.accent) : plain(nodes);
  return `<section class="sec ${cls}${p.flip ? ' flip' : ''}" id="s${p.n}">`
    + `\n<div class="wrap">\n${body}`
    + `\n</div>\n</section>`;
}

/** The opening screen of a page. `p`: { layout, screen, acts, scene }. */
export function hero(lead, p) {
  const [h1, ...rest] = lead;
  const text = `<div>${tagOf(h1)}\n${of(rest, 'p').map((n, i) => tagOf(n,
    i === 0 ? 'lede' : '')).join('\n')}\n${list(lead)}\n${p.acts}</div>`;
  const fig = figure(p.screen, h1.t, true);
  const inner = `<div class="wrap">\n${text}\n${fig}\n</div>`;
  const body = p.scene ? mount(p.scene.block, p.scene.props, inner, 'scene')
    : inner;
  return `<section class="hero hero-${p.layout}">\n${body}\n</section>`;
}
