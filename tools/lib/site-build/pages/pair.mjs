// Which screen stands beside which section: the one the section speaks
// of, by the words of the screen's own id ("company-fleet": fleet). The
// English copy decides, so both languages show the same pairs. A heading
// counts for more than the text under it.

const HEAD = 5;
const stem = (w) => w.toLowerCase().replace(/s$/, '');
const wordsOf = (t) => (t.match(/[A-Za-z]+/g) ?? []).map(stem);

function score(nodes, id) {
  const named = new Set(id.split(/[-_]+/).map(stem));
  const hits = (list) => list.filter((w) => named.has(w)).length;
  const [head, ...rest] = nodes;
  return hits(wordsOf(head.t)) * HEAD
    + hits(rest.flatMap((n) => wordsOf(n.t)));
}

/** The best pairs first; each section and screen is taken once. */
function matched(sections, ids) {
  const pairs = sections.flatMap((nodes, s) => ids.map((id) => ({ s, id,
    n: score(nodes, id) }))).filter((p) => p.n > 0)
    .sort((a, b) => b.n - a.n || a.s - b.s);
  const out = new Map();
  for (const p of pairs) {
    if (!out.has(p.s) && ![...out.values()].includes(p.id)) out.set(p.s, p.id);
  }
  return out;
}

/** [[screen ids] per section]. Unmatched sections take the screens left
 * in order (or go round again); screens left over join the last one. */
export function pairScreens(sections, ids) {
  const found = matched(sections, ids);
  const left = ids.filter((id) => ![...found.values()].includes(id));
  const out = sections.map((_, i) => [found.get(i) ?? left.shift()
    ?? ids[i % ids.length]]);
  out.at(-1)?.push(...left);
  return out;
}
