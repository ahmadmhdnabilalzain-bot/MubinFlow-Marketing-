// The answer block under every H1 and H2 (LEDGER 4tc, item 21), as a
// check on a writer's output: Markdown (# and ##) or HTML (h1, h2). The
// same 40 to 60 words the site gate `bluf` enforces on a built page.
import { opensQuestions, readSeoPage, words } from './seo-geo-page.mjs';
import { isSignedScreen } from './signed-screen.mjs';

export const BLOCK = [40, 60];
// The first screen of a landing page (4qj) is exempt: a headline of 4 to
// 7 words and a lead of 20 to 35 words. Every heading after it needs its
// block. In Markdown a horizontal rule starts a new page, so the first
// heading after one is a first screen too (a second language page).
export const HEADLINE = [4, 7];
export const LEAD = [20, 35];
const within = (n, [lo, hi]) => n >= lo && n <= hi;
export const isFirstScreen = (headline, lead) =>
  within(words(headline), HEADLINE) && within(words(lead), LEAD);
const NOT_PARAGRAPH = /^(#|[-*+]\s|\d+[.)]\s|\||>|!\[|<(?!p\b))/;

function fault(label, n) {
  return n === null ? `${label}: no answer paragraph directly under it`
    : `${label}: the answer block is ${n} words, want ${BLOCK[0]} to `
      + `${BLOCK[1]}`;
}

function markdownFaults(text) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const out = [];
  let seen = false;
  blocks.forEach((b, i) => {
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(b)) seen = false;
    const m = /^(#{1,2})\s+(.+)$/.exec(b.split('\n')[0]);
    if (!m) return;
    const first = !seen;
    seen = true;
    const rest = b.split('\n').slice(1).join(' ').trim();
    const next = rest || blocks[i + 1] || '';
    if (first && m[1] === '#' && next && !NOT_PARAGRAPH.test(next)
      && isFirstScreen(m[2], next)) return;
    const label = `h${m[1].length} "${m[2].slice(0, 40)}"`;
    if (!next || NOT_PARAGRAPH.test(next)) out.push(fault(label, null));
    else {
      const n = words(next);
      if (n < BLOCK[0] || n > BLOCK[1]) out.push(fault(label, n));
    }
  });
  return out;
}

function htmlFaults(html, exempt, signed) {
  const all = readSeoPage(html).headings;
  const home = /<body[^>]*class="p-home"/.test(html);
  return all.flatMap((h, i) => {
    if (i === 0 && home && isSignedScreen(all, signed)) return [];
    if (exempt && i === 0 && h.level === 1 && h.answer !== null
      && isFirstScreen(h.text, h.answer)) return [];
    if (opensQuestions(h)) return [];
    const label = `h${h.level} "${h.text.slice(0, 40)}"`;
    if (h.answer === null) return [fault(label, null)];
    const n = words(h.answer);
    return n < BLOCK[0] || n > BLOCK[1] ? [fault(label, n)] : [];
  });
}

/** Faults of a written text, [] when every H1 and H2 has its block.
 * `exemptFirst` false: the first screen is not exempt either, as the
 * site gate `bluf` reads a built page (the website maker uses it). */
export function answerBlockFaults(text, exemptFirst = true, signed) {
  const s = String(text ?? '');
  return /<h[12]\b/i.test(s) ? htmlFaults(s, exemptFirst, signed)
    : markdownFaults(s);
}
