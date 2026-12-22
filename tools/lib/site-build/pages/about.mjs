// About: what the company is, then the Vision large on a horizon of
// light. The Vision is an aim: a sentence that states it as fact is
// refused.
import { esc } from '../html.mjs';
import { wordsOf } from './words-of.mjs';

const VISION = /[^.!?]*\bstrongest\b[^.!?]*/gi;

export function aboutFaults(page) {
  const bad = (String(page.copy.english).match(VISION) ?? [])
    .filter((s) => !/\baim/i.test(s));
  const short = page.doc.en.sections.length < 2
    ? [`website-copy page "${page.name}": it needs what the company is, `
      + 'then the Vision'] : [];
  return [...short, ...bad.map((s) => `website-copy page "${page.name}": `
    + `the Vision is worded as a fact, not an aim: "${s.trim()}"`)];
}

export function aboutBody(page, lang, ctx, linkOf) {
  const doc = page.doc[lang];
  const facts = doc.sections.slice(0, -1);
  const vision = doc.sections.at(-1);
  const acts = page.copy.callsToAction.map((c) => `<a class="btn" href="${
    esc(linkOf(c.destination) ?? '')}">${esc(c.label[lang])}</a>`).join('');
  return [`<section class="pl ab-open">\n${wordsOf(doc.lead)}\n</section>`,
    ...facts.map((nodes) => `<section class="pl ab-is">\n${
      wordsOf(nodes)}\n</section>`),
    `<section class="pl ab-aim">\n${wordsOf(vision)}\n<div class="acts">${
      acts}</div>\n</section>`].join('\n');
}
