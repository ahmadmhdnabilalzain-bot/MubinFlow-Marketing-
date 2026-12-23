// The shape of one page's copy (W-SITE-DOCS), as the page builder reads
// it: "# " heading first, the same "## " sections in both languages, an
// answer paragraph under every heading (LEDGER 4tc, the build's own
// gate; its length is an aim), and on the home page only, "---" before
// footer lines. Pure; every fault at once.
import { BLOCK } from './aims.mjs';
import { answerBlockFaults } from './answer-block-gate.mjs';
import { parseCopy } from './site-build/copy-parse.mjs';

const BREAK = /^-{3,}$/m;

/** The page as the HTML the build checks, so both judge alike. */
function asHtml(doc) {
  const nodes = [...doc.lead, ...doc.sections.flat()];
  return nodes.map((n) => `<${n.k}>${n.t.replace(/</g, '&lt;')}</${n.k}>`)
    .join('\n');
}

export const sectionsOf = (text) => parseCopy(text).sections.length;

/** `heading`: the H1 the field must open with, when it is fixed.
 * `count`: the "## " count the other language has. */
export function shapeFaults(text, { heading, count, home } = {}) {
  const s = String(text ?? '').trim();
  const doc = parseCopy(s);
  const out = [];
  const h1 = doc.lead.filter((n) => n.k === 'h1');
  if (!s.startsWith('# ') || h1.length !== 1) {
    out.push('must open with one "# " heading line');
  } else if (heading && h1[0].t !== heading) {
    out.push(`its "# " line must be exactly the heading "${heading}"`);
  }
  const n = doc.sections.length;
  if (n === 0) out.push('has no "## " section heading');
  if (count !== undefined && n !== count) {
    out.push(`has ${n} "## " sections, the English has ${count}`);
  }
  if (!home && BREAK.test(s)) out.push('only the home page ends with "---"');
  const heads = [...h1, ...doc.sections.map((x) => x[0])];
  if (heads.some((x) => /\bAI\b|artificial intelligence/i.test(x.t))) {
    out.push('names AI in a heading');
  }
  return [...out, ...answerBlockFaults(asHtml(doc))];
}

const [LOW, HIGH] = BLOCK;
/** What the writer is told, with one short example. */
export const SHAPE = 'Shape of the page text, exactly:\n'
  + '- first line "# " and the page heading;\n'
  + `- directly under it one paragraph, aim ${LOW} to ${HIGH} words;\n`
  + '- then sections (2 or 3 is usual), each a "## " heading line with '
  + `its own paragraph (aim ${LOW} to ${HIGH} words) directly under it;\n`
  + '- a blank line between blocks.\n'
  + 'Example:\n# Orders in one place\n\n(one paragraph)'
  + '\n\n## How a day runs\n\n(one paragraph)';
