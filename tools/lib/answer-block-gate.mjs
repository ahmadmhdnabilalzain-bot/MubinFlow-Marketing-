// The answer block under every H1 and H2 (LEDGER 4tc, item 21), as a
// check on a writer's output: Markdown (# and ##) or HTML (h1, h2). Its
// 40 to 60 words are an aim told to the writer (aims.mjs, 4za); only a
// heading with no answer paragraph under it is refused.
import { opensQuestions, readSeoPage } from './seo-geo-page.mjs';
import { isSignedScreen } from './signed-screen.mjs';

export { BLOCK } from './aims.mjs';
const NOT_PARAGRAPH = /^(#|[-*+]\s|\d+[.)]\s|\||>|!\[|<(?!p\b))/;

const fault = (label) => `${label}: no answer paragraph directly under it`;

function markdownFaults(text) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return blocks.flatMap((b, i) => {
    const m = /^(#{1,2})\s+(.+)$/.exec(b.split('\n')[0]);
    if (!m) return [];
    const rest = b.split('\n').slice(1).join(' ').trim();
    const next = rest || blocks[i + 1] || '';
    return !next || NOT_PARAGRAPH.test(next)
      ? [fault(`h${m[1].length} "${m[2]}"`)] : [];
  });
}

function htmlFaults(html, signed) {
  const all = readSeoPage(html).headings;
  const home = /<body[^>]*class="p-home"/.test(html);
  return all.flatMap((h, i) => {
    if (i === 0 && home && isSignedScreen(all, signed)) return [];
    if (opensQuestions(h)) return [];
    return h.answer === null || !String(h.answer).trim()
      ? [fault(`h${h.level} "${h.text}"`)] : [];
  });
}

/** Faults of a written text, [] when every H1 and H2 has its answer.
 * `signed`: the client's signed first screen, which needs none. */
export function answerBlockFaults(text, signed) {
  const s = String(text ?? '');
  return /<h[12]\b/i.test(s) ? htmlFaults(s, signed) : markdownFaults(s);
}
