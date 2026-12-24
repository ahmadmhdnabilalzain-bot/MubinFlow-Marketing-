// Reading the cases' tables, and whether what the finder or the
// standard cites from them is there.

export function section(text, n) {
  const at = text.search(new RegExp(`^## ${n}\\. `, 'm'));
  if (at < 0) return '';
  const rest = text.slice(at).replace(/^.*\n/, '');
  const next = rest.search(/^## /m);
  return next < 0 ? rest : rest.slice(0, next);
}

const cells = (line) => line.split('|').slice(1, -1).map((c) => c.trim());

export function tableRows(text) {
  return text.split('\n').filter((l) => l.startsWith('|'))
    .map(cells).filter((c) => !/^-+$/.test(c[0].replace(/[ :]/g, '')));
}

/** Every number of "6, 10" or "11-16", ranges filled in. */
export const numbers = (cell) => [...cell.matchAll(/(\d+)(?:\s*-\s*(\d+))?/g)]
  .flatMap((m) => Array.from({ length: +(m[2] ?? m[1]) - +m[1] + 1 },
    (_, i) => +m[1] + i));

export function pictures(text) {
  return new Set(tableRows(section(text, 3)).slice(1)
    .flatMap(([no]) => numbers(no)));
}

/** Whether `text` says `value` itself, not a longer number ending in it. */
export const says = (text, value) => new RegExp(
  `(?<![\\d.])${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\d)`)
  .test(text);

/** The cited pictures the case does not have. */
export function missing(where, data, slug, cell) {
  const have = pictures(data.cases[slug]);
  return numbers(cell).filter((n) => !have.has(n))
    .map((n) => `${where}: ${slug} has no picture ${n}`);
}

/** "name, pictures 3-5" written outside the tables. */
export function proseProblems(data, finder) {
  const cited = /([a-z0-9-]+),\s+pictures\s+(\d+(?:\s*-\s*\d+)?)/g;
  return [...finder.matchAll(cited)].flatMap(([, slug, nums]) => (
    data.cases[slug] ? missing('finder', data, slug, nums)
      : [`finder: no case "${slug}"`]));
}
