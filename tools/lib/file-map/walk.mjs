// From the starting points to every file they reach (LEDGER 5dr). Only
// a file that is loaded, run or named is followed: a data record that
// writes a path down, or a list, is no use of it. A folder that used code
// names, and no ruling covers, leaves its files "not decided".
import { DIRECT, FOLDER, edgesOf, isTest } from './edges.mjs';
import { tests } from './tests.mjs';

const HOLDS = /\.(ts|tsx|mts|mjs|cjs|jsx?|py|sh|yml|yaml)$|^script:/;
const inside = (file, holder) => {
  const dir = holder.split('/').slice(0, -1).join('/');
  return dir !== '' && file.startsWith(`${dir}/`);
};

/** In the holder's own folder: naming that folder says no file. */
const beside = (by, file) => by.includes('/')
  && by.slice(0, by.lastIndexOf('/')) === file.slice(0,
    file.lastIndexOf('/'));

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

/** Breadth first, one starting point after another: the first road to a
 * file is the one kept. */
function reach(edges, starts, mark) {
  const done = new Map();
  const queue = [...starts];
  for (let i = 0; i < queue.length; i += 1) {
    const { to, names, via } = queue[i];
    const first = !done.has(to);
    const wanted = fresh(done, to, names ?? '*');
    if (wanted === null) continue;
    if (first) mark(to, via);
    const found = edges(to);
    const next = [...(first ? found.out : []),
      ...passed(edges, found, wanted)];
    for (const e of next) {
      if ((isTest(e.to) && !e.code)
        || (e.strength ?? DIRECT) > DIRECT) continue;
      // a script node is a step on the road, not a file
      queue.push({ ...e, via: to.startsWith('script:') ? via : to });
    }
  }
}

/** What the seeds import, and so cannot go while they stay. */
export function needs(edges, seeds) {
  const out = new Set(seeds);
  for (const f of out) {
    const found = edges(f);
    for (const e of found.out) if (e.code) out.add(e.to);
    for (const p of found.passes ?? []) out.add(p.to);
  }
  return out;
}

/** A file's ruling: its own, else its folder's ("dir/**"). */
const ruleFor = (ruled, f) => ruled[f] ?? Object.entries(ruled)
  .find(([k]) => k.endsWith('/**') && f.startsWith(k.slice(0, -2)))?.[1];

/** Files that a used folder name may or may not load. */
function doubts(edges, holders, files, ruled) {
  const out = new Map();
  for (const by of holders) {
    if (ruleFor(ruled, by) || !HOLDS.test(by)) continue;
    for (const e of edges(by).out) {
      if (e.strength === FOLDER && !files.has(e.to) && !isTest(e.to)
        && !inside(by, e.to) && !out.has(e.to)
        && (!inside(e.to, by) || (e.built && !beside(by, e.to)))) {
        out.set(e.to, by);
      }
    }
  }
  return out;
}

// roots: { part, files: patterns } per starting point. ruled: by holder,
// { list } or { opens: patterns }.
export function mapOf(repo, roots, ruled = {}, cut = () => false) {
  const cache = new Map();
  const edges = (f) => {
    if (!cache.has(f)) {
      cache.set(f, cut(f) ? { out: [] } : edgesOf(repo, f, ruleFor(ruled, f)));
    }
    return cache.get(f);
  };
  const files = new Map();
  const unfollowed = new Set();
  const reached = new Set();
  const starts = roots.flatMap(({ part, files: patterns }) => patterns
    .flatMap((p) => repo.glob(p)).filter((p) => !isTest(p))
    .map((to) => ({ to, via: part })));
  reach(edges, starts, (to, via) => {
    reached.add(to);
    if (to.startsWith('script:')) return;
    files.set(to, { tier: 'direct', via });
    for (const line of edges(to).unfollowed ?? []) {
      unfollowed.add(`${to}:${line}`);
    }
  });
  // a cut file is no user: nothing is sound for leaning on it
  for (const f of files.keys()) if (cut(f)) files.delete(f);
  tests({ ...repo, paths: repo.paths.filter((p) => !cut(p)) }, edges, files);
  const undecided = doubts(edges, reached, files, ruled);
  // a line that passes a file on has to go before the file can
  for (const f of files.keys()) {
    for (const p of edges(f).passes ?? []) {
      if (!files.has(p.to)) undecided.set(p.to, 'barrel line');
    }
  }
  for (const f of needs(edges, undecided.keys())) {
    if (!files.has(f) && !undecided.has(f)) undecided.set(f, 'imported');
  }
  return { edges, files, undecided, unfollowed: [...unfollowed].sort(),
    unused: repo.paths.filter((p) => !files.has(p) && !undecided.has(p)) };
}
