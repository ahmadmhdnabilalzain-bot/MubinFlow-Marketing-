// The answer block under every H1 and H2 (LEDGER 4tc, item 21), as a
// check on a writer's output: Markdown (# and ##) or HTML (h1, h2). The
// same 40 to 60 words the site gate `bluf` enforces on a built page.
import { readSeoPage, words } from './seo-geo-page.mjs';

export const BLOCK = [40, 60];
const NOT_PARAGRAPH = /^(#|[-*+]\s|\d+[.)]\s|\||>|!\[|<(?!p\b))/;

function fault(label, n) {
  return n === null ? `${label}: no answer paragraph directly under it`
    : `${label}: the answer block is ${n} words, want ${BLOCK[0]} to `
      + `${BLOCK[1]}`;
}

function markdownFaults(text) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const out = [];
  blocks.forEach((b, i) => {
    const m = /^(#{1,2})\s+(.+)$/.exec(b.split('\n')[0]);
    if (!m) return;
    const rest = b.split('\n').slice(1).join(' ').trim();
    const next = rest || blocks[i + 1] || '';
    const label = `h${m[1].length} "${m[2].slice(0, 40)}"`;
    if (!next || NOT_PARAGRAPH.test(next)) out.push(fault(label, null));
    else {
      const n = words(next);
      if (n < BLOCK[0] || n > BLOCK[1]) out.push(fault(label, n));
    }
  });
  return out;
}

function htmlFaults(html) {
  return readSeoPage(html).headings.flatMap((h) => {
    const label = `h${h.level} "${h.text.slice(0, 40)}"`;
    if (h.answer === null) return [fault(label, null)];
    const n = words(h.answer);
    return n < BLOCK[0] || n > BLOCK[1] ? [fault(label, n)] : [];
  });
}

/** Faults of a written text, [] when every H1 and H2 has its block. */
export function answerBlockFaults(text) {
  const s = String(text ?? '');
  return /<h[12]\b/i.test(s) ? htmlFaults(s) : markdownFaults(s);
}
