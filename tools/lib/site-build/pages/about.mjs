// About: what the company is, its two products standing together, then
// the Vision, start-aligned, its first sentence large, and whatever
// follows it (who leads) at reading size. The Vision is an aim: a
// sentence that states it as fact is refused.
import { esc, tagOf } from '../html.mjs';
import { panel, screenIn, whole } from './panel.mjs';
import { leadScreens, scenePair } from './product-facts.mjs';
import { wordsOf } from './words-of.mjs';
import { storyFamily } from '../story/about.mjs';

const VISION = /[^.!?]*\bstrongest\b[^.!?]*/gi;
const SENTENCE = /(?<=[.!?؟])\s+/;

export function aboutFaults(page) {
  const bad = (String(page.copy.text.en?.body ?? '').match(VISION) ?? [])
    .filter((s) => !/\baim/i.test(s));
  const short = page.doc.en.sections.length < 2
    ? [`website-copy page "${page.name}": it needs what the company is, `
      + 'then the Vision'] : [];
  return [...short, ...bad.map((s) => `website-copy page "${page.name}": `
    + `the Vision is worded as a fact, not an aim: "${s.trim()}"`)];
}

/** What the company is, beside a screen of each product, each labelled. */
function opening(lead, lang, ctx) {
  const pair = () => (scenePair(ctx, lang) ?? leadScreens(ctx)).map((p, i) => {
    const note = ctx.first.groups.find((g) => g.product.en === p.name)
      ?.note?.[lang];
    // two stand side by side, so a filed phone twin is what reads there
    const s = screenIn(ctx, p.id, lang);
    const cut = s.type && (s.phone ? 'phone' : s.detail && 'detail');
    const shot = panel(whole(s, cut || 'rows'),
      `ab-shot ab-shot-${i + 1}${cut ? ' ab-mobile' : ''}`,
      i ? '' : lead[0].t, { eager: true, crop: true, measured: true });
    return `<div class="ab-one">\n${shot}\n<p class="pp-demo">${
      esc(note)}</p>\n</div>`;
  }).join('\n');
  const family = storyFamily(ctx, lang, lead[0].t) ?? pair();
  return `<section class="pl ab-open">\n<div class="ab-say">\n${
    wordsOf(lead)}\n</div>\n<div class="ab-family">\n${family}\n</div>\n`
    + '</section>';
}

/** A paragraph's words untouched, each run given its own line. */
const runs = (cls, parts) => `<p>${parts.map(([c, t]) => `<span class="${
  cls}${c}">${esc(t)}</span>`).join(' ')}</p>`;

/** Sentences gathered so that each that opens with a product's name
 * starts a run of its own, ruled off. */
function named(text, names) {
  const out = [];
  for (const s of text.split(SENTENCE)) {
    if (!out.length || names.some((n) => s.startsWith(n))) out.push(s);
    else out[out.length - 1] += ` ${s}`;
  }
  return out;
}

function column(nodes, names) {
  const body = nodes.map((n) => {
    const parts = n.k === 'p' ? named(n.t, names) : [n.t];
    return parts.length > 1
      ? runs('ab-named', parts.map((t) => ['', t])) : tagOf(n);
  }).join('\n');
  return `<div class="ab-is">\n${body}\n</div>`;
}

/** The first sentence large, the rest at reading size. */
function aim(nodes) {
  return nodes.map((n) => {
    if (n.k !== 'p') return tagOf(n);
    const [first, ...rest] = n.t.split(SENTENCE);
    return runs('ab-', [['first', first], ...(rest.length
      ? [['rest', rest.join(' ')]] : [])]);
  }).join('\n');
}

/** Where the Vision stands: the last section that states an aim, told by
 * the English, which the Arabic follows section for section. */
function aimAt(page) {
  const all = page.doc.en.sections;
  const at = all.findLastIndex((s) => s.some((n) => n.k === 'p'
    && /\baim/i.test(n.t)));
  return at < 0 ? all.length - 1 : at;
}

export function aboutBody(page, lang, ctx, linkOf) {
  const doc = page.doc[lang];
  const at = aimAt({ doc: { en: page.doc.en ?? doc } });
  const after = doc.sections.slice(at + 1).map((s) => `<div class=`
    + `"ab-note">\n${s.map((n) => tagOf(n)).join('\n')}\n</div>\n`).join('');
  const names = leadScreens(ctx).map((p) => (lang === 'en' ? p.name
    : ctx.first.groups.find((g) => g.product.en === p.name).product[lang]));
  const acts = [...new Set(page.copy.callsToAction.map((c) => `<a class=`
    + `"btn" href="${esc(linkOf(c.destination) ?? '')}">${
      esc(c.label[lang])}</a>`))].join('');
  return [opening(doc.lead, lang, ctx),
    `<section class="pl ab-spread">\n${doc.sections.slice(0, at)
      .map((s) => column(s, names)).join('\n')}\n</section>`,
    `<section class="pl ab-aim">\n${aim(doc.sections[at])}\n${after}`
      + `<div class="acts">${acts}</div>\n</section>`].join('\n');
}
