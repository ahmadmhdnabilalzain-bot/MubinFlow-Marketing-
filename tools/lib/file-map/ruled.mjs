// The lead's rulings by pattern: what stays, and what goes unless a
// test, an npm script, a workflow, a deploy file or a kept README still
// needs it (LEDGER 5dr).
import path from 'node:path';
import { isTest } from './edges.mjs';
import { packageDir } from './repo.mjs';

const NAMERS = [/(^|\/)package\.json$/, /^\.github\//, /(^|\/)deploy\//,
  /(^|\/)(Dockerfile|compose[^/]*\.ya?ml)$/,
  /^(packages|apps)\/[^/]+\/README\.md$/];

const matching = (repo, patterns) =>
  new Set(patterns.flatMap((p) => repo.glob(p)));

/** Does the text write this path, not merely a longer one? */
export const writes = (text, name) => new RegExp('(?<![\\w-])'
  + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w-])').test(text);

/** The file that still needs p: it imports it, or writes its path. */
function neededBy(repo, edges, needers, p) {
  const home = packageDir(repo, p);
  const near = home === '.' ? p : path.posix.relative(home, p);
  return needers.find((f) => {
    if (edges(f).out.some((e) => e.code && e.to === p)) return true;
    const name = packageDir(repo, f) === home ? near : p;
    return writes(repo.read(f), name);
  });
}

/** @returns { keep, gone, held }: held maps a file to what needs it. */
export function ruledFiles(repo, edges, open, rules) {
  const keep = matching(repo, rules.keep);
  const marked = matching(repo, rules.gone);
  const needers = repo.paths.filter((f) => !marked.has(f)
    && (isTest(f) || NAMERS.some((r) => r.test(f))));
  const gone = new Set();
  const held = new Map();
  for (const p of open.filter((x) => marked.has(x) && !keep.has(x))) {
    const by = neededBy(repo, edges, needers, p);
    if (by) held.set(p, by);
    else gone.add(p);
  }
  return { keep: new Set(open.filter((x) => keep.has(x))), gone, held };
}

/** Files under a folder that a register names, or that carry a late date
 * in their name or first lines. */
export function citedFiles(repo, open, rule) {
  if (!rule) return new Set();
  const skip = matching(repo, rule.not ?? []);
  const texts = [...matching(repo, rule.by)].filter((f) => !skip.has(f))
    .map((f) => repo.read(f));
  const dated = (p) => rule.dated.some((d) => p.includes(d)
    || repo.read(p).split('\n', 5).join('\n').includes(d));
  return new Set(open.filter((p) => p.startsWith(rule.under)
    && (dated(p) || texts.some((t) => writes(t, p)
      || writes(t, path.posix.basename(p))))));
}

/** Moves the ruled files: kept ones join kept, gone ones join unused. */
export function applyRuled(repo, map, kept, rules) {
  const unused = map.unused.filter((p) => !kept.has(p));
  const open = [...unused, ...map.undecided.keys()];
  const { keep, gone, held } = ruledFiles(repo, map.edges, open,
    { keep: rules.keep ?? [], gone: rules.gone ?? [] });
  const cited = citedFiles(repo, open, rules.cited);
  cited.forEach((p) => gone.delete(p));
  for (const p of [...keep, ...held.keys(), ...cited]) {
    kept.add(p);
    map.undecided.delete(p);
  }
  gone.forEach((p) => map.undecided.delete(p));
  return { gone, held, unused: [...new Set([...unused, ...gone])]
    .filter((p) => !kept.has(p)).sort() };
}
