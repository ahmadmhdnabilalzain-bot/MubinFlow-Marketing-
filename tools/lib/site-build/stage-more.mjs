// The home page's sections after the tours, composed from the copy's
// shape: large statements, a row per product, two doors. No screen is
// shown here: each was shown large once, in its product's tour.
import { esc, tagOf } from './html.mjs';
import { section } from './layouts.mjs';
import { runsOf, sentencesOf, shapeOf, spoken } from './stage-shape.mjs';
import { actionLink, productName } from './stage.mjs';

const button = (p, i) => actionLink(p.first.groups[i], p, i,
  i ? 'btn alt' : 'btn');

const actions = (p) => `<div class="acts">${p.first.groups
  .map((_, i) => button(p, i)).join('')}</div>`;

const paragraphs = (nodes, p) => runsOf(nodes, p.first.groups, p.lang)
  .map((runs) => `<p>${runs.map((r) => `<span class="${r.i === null
    ? 'st-intro' : `st-say st-say-${r.i + 1}`}">${esc(r.text)}</span>`)
    .join(' ')}</p>`);

const spread = (nodes, shape, n, parts) => `<section class="st-what st-${
  shape}" id="m${n}">\n${tagOf(nodes[0])}\n<div class="st-two">\n${parts
  .join('\n')}\n</div>\n</section>`;

/** A row per product: its name and live mark (the way to its page), the
 * copy's sentences about it, its own action. Each paragraph stays one
 * paragraph; the styles stand its runs in their rows. */
function places(nodes, p, n) {
  const named = spoken(runsOf(nodes, p.first.groups, p.lang));
  const sides = named.flatMap((i) => {
    const g = p.first.groups[i];
    const to = p.about?.[i] ?? p.links[i];
    return [`<div class="st-who st-who-${i + 1}"><a href="${esc(to)}">${
      productName(g, p.lang, 'span')}</a></div>`,
    `<div class="st-act st-act-${i + 1}">${button(p, i)}</div>`];
  });
  return spread(nodes, 'places', n, [...paragraphs(nodes, p), ...sides]);
}

/** Two ways in, side by side: what each says over its button. */
function paths(nodes, p, n) {
  const named = spoken(runsOf(nodes, p.first.groups, p.lang));
  const under = named.map((i) => `<div class="st-under st-under-${i + 1}">${
    button(p, i)}</div>`);
  return spread(nodes, 'paths', n, [...paragraphs(nodes, p), ...under]);
}

/** A heading beside its sentences, each ruled and large. */
function words(nodes, n) {
  const said = sentencesOf(nodes).map((s) => `<span>${esc(s)}</span>`);
  return `<section class="st-what st-words-only" id="m${n}">\n${
    tagOf(nodes[0])}\n<div class="st-copy">\n<p>${said.join(' ')
  }</p>\n</div>\n</section>`;
}

/** `sections`: nodes per section; `all`: every section of the page, in
 * the copy's order. `p.english` decides each shape for both languages. */
export function stageMore(sections, p, all) {
  return sections.map((nodes) => {
    const n = all.indexOf(nodes) + 1;
    if (nodes[0]?.k !== 'h2') return `<section class="st-what">\n${nodes
      .map((x) => tagOf(x)).join('\n')}\n</section>`;
    const shape = shapeOf(p.english?.[n - 1] ?? nodes, p.first.groups);
    if (shape === 'places') return places(nodes, p, n);
    if (shape === 'paths') return paths(nodes, p, n);
    if (shape === 'other') {
      return section(nodes, { layout: 'rows', n, acts: actions(p) });
    }
    return words(nodes, n);
  }).join('\n');
}
