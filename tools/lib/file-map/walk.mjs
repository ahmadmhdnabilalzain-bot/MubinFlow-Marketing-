// From the starting points to every file they reach (LEDGER 5dr).
import { DIRECT, RECORD, edgesOf, isTest } from './edges.mjs';
import { tests } from './tests.mjs';

export const TIERS = ['direct', 'folder', 'record', 'test'];

/** The names a re-exporting file can give. */
function givenBy(edges, file, seen = new Set()) {
  if (seen.has(file)) return [];
  seen.add(file);
  const found = edges(file);
  return [...found.own ?? [], ...(found.passes ?? []).flatMap((p) =>
    (p.as ? [p.as] : givenBy(edges, p.to, seen)))];
}

/** Of a barrel's re-exports, those that give what was asked for. */
function passed(edges, found, wanted) {
  return (found.passes ?? []).flatMap((p) => {
    if (wanted === '*') return [{ to: p.to, names: '*' }];
    if (p.as) {
      return wanted.includes(p.as)
        ? [{ to: p.to, names: p.from === '*' ? '*' : [p.from] }] : [];
    }
    const has = givenBy(edges, p.to);
    const names = wanted.filter((w) => has.includes(w));
    return names.length ? [{ to: p.to, names }] : [];
  });
}

/** What of a visit is new, after noting it. */
function fresh(done, to, names) {
  const before = done.get(to);
  if (before === '*') return null;
  if (names === '*') { done.set(to, '*'); return '*'; }
  const set = before ?? new Set();
  const extra = names.filter((n) => !set.has(n));
  extra.forEach((n) => set.add(n));
  done.set(to, set);
  return before && !extra.length ? null : extra;
}

/** One part's walk: the strongest holds first, then the weaker. */
function reach(edges, starts, mark) {
  const done = new Map();
  const levels = [starts.map((to) => ({ to, names: '*' })), [], []];
  for (let level = DIRECT; level <= RECORD; level += 1) {
    const queue = levels[level];
    for (let i = 0; i < queue.length; i += 1) {
      const { to, names, via } = queue[i];
      const first = !done.has(to);
      const wanted = fresh(done, to, names ?? '*');
      if (wanted === null) continue;
      if (first) mark(to, level, via);
      const found = edges(to);
      const next = [...(first ? found.out : []),
        ...passed(edges, found, wanted)];
      for (const e of next) {
        if (isTest(e.to)) continue;
        levels[Math.max(level, e.strength ?? DIRECT)]
          .push({ ...e, via: to });
      }
    }
  }
}

/** @param roots [{ part, files: patterns }] */
export function mapOf(repo, roots) {
  const cache = new Map();
  const edges = (f) => {
    if (!cache.has(f)) cache.set(f, edgesOf(repo, f));
    return cache.get(f);
  };
  const files = new Map();
  const unfollowed = new Set();
  for (const { part, files: patterns } of roots) {
    const starts = patterns.flatMap((p) => repo.glob(p))
      .filter((p) => !isTest(p));
    reach(edges, starts, (to, level, via) => {
      if (to.startsWith('script:')) return;
      const row = files.get(to) ?? { level, parts: new Map() };
      if (level < row.level || row.via === undefined) row.via = via;
      row.level = Math.min(row.level, level);
      row.parts.set(part, level);
      files.set(to, row);
      for (const line of edges(to).unfollowed ?? []) {
        unfollowed.add(`${to}:${line}`);
      }
    });
  }
  tests(repo, edges, files);
  for (const row of files.values()) row.tier = TIERS[row.level];
  return { files, unfollowed: [...unfollowed].sort(),
    unused: repo.paths.filter((p) => !files.has(p)) };
}
