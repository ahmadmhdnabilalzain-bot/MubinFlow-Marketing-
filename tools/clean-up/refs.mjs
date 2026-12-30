// What one file of the tree reaches: imports, lazy loads, paths in text.
import path from 'node:path';
import { openTree, TEST, IN_TESTS, JS } from '../unused/tree.mjs';
import { makeResolver, packagesOf } from '../unused/resolve.mjs';
import { parseJs } from '../unused/parse.mjs';

const P = path.posix;
export const testish = (f) => TEST.test(f) || IN_TESTS.test(f)
  || /(testkit|test-kit|test-support)/.test(f);

export function openRefs(root) {
  const tree = openTree(root);
  const res = makeResolver(tree, packagesOf(tree));
  const read = (file, text) => {
    try {
      return parseJs(file, text ?? tree.read(file));
    } catch {
      return null;
    }
  };
  const cache = new Map();
  let edited = new Map();
  const js = (f) => {
    if (!cache.has(f)) {
      cache.set(f, JS.test(f) ? read(f, edited.get(f)) : null);
    }
    return cache.get(f);
  };
  // every file a name passes through on its way to who asks for it
  const chain = (file, name, seen = new Set()) => {
    const m = file && js(file);
    if (!m || seen.has(file)) return null;
    seen.add(file);
    if (m.exports.some((e) => e.name === name)) return [file];
    for (const r of m.reexports) {
      const to = res.spec(file, r.spec);
      if (r.as === name) return [file, ...chain(to, r.from, seen) ?? [to]];
      const rest = r.as === '*' && chain(to, name, seen);
      if (rest) return [file, ...rest];
    }
    return null;
  };
  const reach = (from, spec, name) => {
    const to = res.spec(from, spec);
    if (!to) return [];
    const via = name && name !== '*' && chain(to, name);
    return via || [to];
  };
  // the files a module (possibly edited) imports; re-exports apart
  const imports = (f, text) => {
    const m = text === undefined ? js(f) : read(f, text);
    const out = [];
    if (!m) return out;
    for (const i of m.imports) {
      const names = i.names.length ? i.names : [null];
      for (const n of names) out.push(...reach(f, i.spec, n));
    }
    for (const s of m.lazy) out.push(...reach(f, s));
    return [...new Set(out)].filter((t) => t && t !== f);
  };
  // does a string written in `from` point at one of `set`
  const points = (from, s, set) => {
    const clean = s.replace(/[:#]\d[\d-]*$/, '').replace(/^\.\//, '');
    const pkg = res.owner(from)?.dir ?? '.';
    return [clean, P.join(P.dirname(from), s), P.join(pkg, clean)]
      .some((p) => set.has(p));
  };
  // from here on the tree is read as it will be once rewritten
  const use = (edits) => {
    edited = edits;
    cache.clear();
  };
  return { tree, res, js, reach, imports, points, chain, use };
}
