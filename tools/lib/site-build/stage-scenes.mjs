// Below the first screen of the staged home page: the "what it is"
// statement, one tour per product, the copy's other sections and the
// closing. Every word comes from website-copy; nothing here writes one,
// and no seat plans any of it.
import { esc, tagOf } from './html.mjs';
import { ANSWER } from '../signed-screen.mjs';
import { actionLink } from './stage.mjs';
import { stageMore } from './stage-more.mjs';
import { tour } from './stage-tour.mjs';

const isOf = (name) => (nodes) => nodes[0]?.k !== 'p'
  && nodes[0]?.t?.includes(name);

/** The home copy's section headed with a product's name, if any. */
export const sectionOf = (sections, g, lang) =>
  sections.find(isOf(g.product[lang]));

/** One tour per product. `p`: { lang, first, screens, links }. */
export const stageScenes = (p) => p.first.groups
  .map((g, i) => tour(g, i, p)).join('\n');

/** A product's entry: its line, then the home section headed with it. */
function entry(g, i, p, home, sections) {
  const line = home.products.find((x) => x.product === g.product.en).line;
  const more = sectionOf(sections, g, p.lang)?.slice(1) ?? [];
  return `<li><h3><a href="${esc(p.about[i])}">${esc(g.product[p.lang])
  }</a></h3>\n<p>${esc(line[p.lang])}</p>${more.map((n) => `\n${
    tagOf(n, '')}`).join('')}</li>`;
}

const SENTENCE = /(?<=[.!?؟])\s+/;
const bare = (t) => t.replace(/\s+/g, '');

/** `text` without the opening sentences that `shown` already holds. */
export function unseen(text, shown) {
  const said = bare(shown ?? '');
  const all = String(text ?? '').split(SENTENCE);
  const from = all.findIndex((s) => !said.includes(bare(s)));
  return from < 0 ? '' : all.slice(from).join(' ');
}

const counted = (t) => t.split(/\s+/).length;
// the answer a search quotes under the heading
const answers = (t) => counted(t) >= ANSWER[0] && counted(t) <= ANSWER[1];

/** The section's paragraphs, what the first screen said left out; the
 * one that can answer the heading leads. */
function story(own, about, said) {
  if (!own) return [about];
  const rest = unseen(own, said);
  if (rest === own) return [own, about];
  return (answers(about) ? [about, rest] : [rest, about]).filter(Boolean);
}

/** The company: the concept's own heading and text, with the page's
 * answer paragraph first, and each product's entry. */
export function stageAbout(p, lead, home, sections) {
  if (!home) return '';
  const said = p.first.lead?.[p.lang];
  const own = lead?.find((n) => n.k === 'p' && n.t !== said);
  const text = story(own?.t, home.about.text[p.lang], said);
  const lines = p.first.groups
    .map((g, i) => entry(g, i, p, home, sections)).join('\n');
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
  const rest = own && unseen(own.t, said);
  return rest ? `<section class="st-what">\n${tagOf({ ...own, t: rest },
    'st-big')}\n</section>\n` : '';
}

const flow = (inner) => (inner ? `<div class="st-flow">\n${inner}\n</div>`
  : '');

const texts = (nodes, cls) => nodes.map((n) => tagOf(n,
  n.k === 'p' ? cls : '')).join('\n');

/** The statement that opens the page below its first screen, and the
 * sections left for after the tours. Without the home block the copy's
 * first section is the statement and the product names follow it. */
function split(sections, p, lead, home) {
  const own = p.first.groups.map((g) => sectionOf(sections, g, p.lang));
  const rest = sections.filter((s) => !own.includes(s));
  if (home) return [stageAbout(p, lead, home, sections), rest];
  const names = `\n<ul>${p.first.groups.map((g, i) => `<li><a `
    + `href="${esc(p.about[i])}">${esc(g.product[p.lang])}</a></li>`)
    .join('')}</ul>`;
  const [answer = [], ...more] = rest;
  return [`${answerOf(p, lead)}<section class="st-what">\n${
    texts(answer, 'st-big')}${names}\n</section>`, more];
}

/** Everything between the first screen and the closing: what it is, the
 * tours, then the copy's other sections. */
export function stageBelow(sections, p, lead, home) {
  const [statement, rest] = split(sections, p, lead, home);
  return [flow(statement), stageScenes(p),
    flow(stageMore(rest, p, sections))].filter(Boolean).join('\n');
}

/** The closing: its own heading (else the signed line once more) and
 * both actions. */
export function stageClose(p, home) {
  const line = home?.closing.heading[p.lang] ?? p.first.headline?.[p.lang];
  const both = p.first.groups.map((g, i) => actionLink(g, p, i,
    i ? 'btn alt' : 'btn')).join('');
  return `<section class="st-end">\n${line
    ? `<p class="st-big">${esc(line)}</p>\n` : ''}<div class="acts">${
      both}</div>\n</section>`;
}
