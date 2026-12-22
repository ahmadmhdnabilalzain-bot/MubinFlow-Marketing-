// What a home section after the opening holds, read from its shape: the
// products it speaks of and the actions it names. The words are never
// changed: sentences are only grouped, in their own order.
const SENTENCE = /(?<=[.!?؟])\s+/;

const paragraphs = (nodes) => nodes.slice(1).filter((n) => n.k === 'p');

export const sentencesOf = (nodes) => paragraphs(nodes)
  .flatMap((n) => n.t.split(SENTENCE)).filter(Boolean);

const namesIn = (text, groups, lang) => groups
  .map((g, i) => (text.includes(g.product[lang]) ? i : -1))
  .filter((i) => i >= 0);

/** Per paragraph, its sentences in runs: [[{ i, text }]]. A run belongs
 * to the product last named; `i` is null before the first name. A
 * sentence naming several keeps its place. */
export function runsOf(nodes, groups, lang) {
  let at = null;
  return paragraphs(nodes).map((n) => {
    const runs = [];
    for (const s of n.t.split(SENTENCE).filter(Boolean)) {
      const named = namesIn(s, groups, lang);
      if (named.length === 1) [at] = named;
      const last = runs.at(-1);
      if (last && last.i === at) last.text += ` ${s}`;
      else runs.push({ i: at, text: s });
    }
    return runs;
  });
}

/** The products the runs speak of, in order. */
export const spoken = (runs) => runs.flat().map((r) => r.i)
  .filter((i, n, all) => i !== null && all.indexOf(i) === n);

/** 'paths' (names two of the actions), 'places' (speaks of two
 * products), 'other' (holds a list or subheading) or 'words'. Read on the
 * English, so both languages take the same shape. */
export function shapeOf(nodes, groups) {
  if (nodes.slice(1).some((n) => n.k !== 'p')) return 'other';
  if (spoken(runsOf(nodes, groups, 'en')).length < 2) return 'words';
  const body = sentencesOf(nodes).join(' ');
  const acts = groups.filter((g) => g.action?.en
    && body.includes(g.action.en));
  return acts.length > 1 ? 'paths' : 'places';
}
