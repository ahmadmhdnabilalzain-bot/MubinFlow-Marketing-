// Frame rules for the fenced block of a template (hand-offs standard,
// section 3: a template and its examples are one contract).
import { problem, fencedBlocks, headings } from './util.mjs';

const KEYS = ['Client', 'Version', 'Author', 'Status'];

function needed(art) {
  const need = [[new RegExp(`^# .*\`${art.id}\``), 'title line']];
  for (const k of KEYS) need.push([new RegExp(`^- ${k}:`), `"- ${k}:"`]);
  if (art.signOff) need.push([/^- Sign-off:/, '"- Sign-off:"']);
  need.push([/^## Open items\s*$/, '"## Open items"']);
  need.push([/^## Hand-off\s*$/, '"## Hand-off"']);
  return need;
}

function outside(lines, block, art, bad) {
  const inside = new Set(block.lines.map((e) => e.n));
  return needed(art).flatMap(([re, what]) => {
    const hits = lines.map((t, i) => [t, i + 1]).filter(([t]) => re.test(t));
    if (!hits.length || hits.some(([, n]) => inside.has(n))) return [];
    return [bad(hits[0][1], `${what} is outside the fenced block`)];
  });
}

function sectionProblems(block, bad) {
  const hs = headings(block.lines);
  const seen = new Set();
  const out = [];
  for (const h of hs) {
    if (seen.has(h.key)) out.push(bad(h.n, `heading "${h.key}" repeats`));
    seen.add(h.key);
  }
  const tail = hs.slice(-2).map((h) => h.key);
  const open = hs.some((h) => h.key === '## Open items');
  if (open && tail[1] === '## Hand-off' && tail[0] !== '## Open items') {
    out.push(bad(null, 'Open items is not just before Hand-off at the end '
      + 'of the block'));
  }
  return out;
}

export function blockProblems(ctx, f, art) {
  const bad = (line, msg) => problem('frame', ctx.show(f.rel), line, msg);
  const blocks = fencedBlocks(f.lines);
  if (blocks.length !== 1) {
    return [bad(null, `${blocks.length} fenced blocks found; `
      + 'the structure must sit in exactly one')];
  }
  return [
    ...outside(f.lines, blocks[0], art, bad),
    ...sectionProblems(blocks[0], bad),
  ];
}
