// A thing started by name is used: paths written as text in a file.
import path from 'node:path';
import { isFinder } from './tree.mjs';

const P = path.posix;
const FILE = /[\w@.*\/\[\]-]*\.(tsx?|mts|cts|mjs|cjs|jsx?|py|sh|css|html)\b/g;
// the most files one star may stand for with no name to pick by
const SWEEP = 40;
// charts that name files as proof of a rule; naming is not starting
const CHARTS = /^tools\/lib\/flow-(map|graph)-reqs[\w-]*\.mjs$/;
const escape = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

// tools/lib/*.mjs: only the names the file itself holds fill the star;
// with none that fit, every match counts (rather used than lost)
function starred(tree, ctx, written) {
  const pat = written.replace(/^(\.\.?\/)+/, '');
  if (!/[\w-]{3,}|\//.test(pat.replace(/\*|\.[a-z]+$/g, ''))) return [];
  const re = new RegExp(`(^|/)${pat.split('*').map(escape)
    .join('[^/]*')}$`);
  const all = tree.files.filter((f) => re.test(f));
  const named = all.filter((f) => {
    const base = P.basename(f).replace(/\.[a-z]+$/, '');
    return ctx.words.has(base) || ctx.words.has(P.basename(f));
  });
  if (named.length) return named;
  // hundreds of files by one star is a sweep that reads, not a start
  return all.length > SWEEP ? [] : all;
}

function plain(tree, resolver, ctx, text) {
  const from = P.dirname(ctx.file);
  const pkg = resolver.owner(ctx.file)?.dir ?? '.';
  const clean = text.replace(/^(\.\.?\/)+|^\//, '');
  const hits = [P.join(from, text), text.replace(/^\//, ''),
    P.join(pkg, clean), clean].filter((f) => tree.set.has(f));
  if (hits.length) return [hits[0]];
  const same = tree.byBase.get(P.basename(clean)) ?? [];
  const fit = same.filter((f) => f === clean || f.endsWith(`/${clean}`));
  if (fit.length === 1) return fit;
  // index.html and the like name an output, not each file of that name
  const few = (list) => (list.length > 3 ? [] : list);
  const near = fit.filter((f) => pkg !== '.' && f.startsWith(`${pkg}/`));
  if (near.length) return few(near);
  const top = fit.filter((f) => f.startsWith(`${from.split('/')[0]}/`));
  return few(top.length ? top : fit.filter((f) => f.startsWith('tools/')));
}

// load('audio.ts') beside `packages/edit/src/${f}`: the folder and the name
function joinedUp(tree, ctx) {
  const dirs = new Set();
  const names = [];
  for (const s of ctx.strings) {
    if (s.length > 200) continue;
    const d = P.normalize(s).replace(/^(\.\.\/)+|\/(\*)?$/g, '');
    if (d.includes('/')) dirs.add(d);
    if (/^[\w./-]+\.(tsx?|mjs|js|py|sh)$/.test(s)) names.push(s);
  }
  // `${pkg}/live/bundle.ts` says names may also sit in the folder `live`
  const under = [...ctx.strings].filter((s) => /^\*\/[\w-]+\//.test(s))
    .map((s) => P.dirname(s.slice(2)));
  const all = [...dirs].flatMap((d) => [d, ...under.map((u) => P.join(d, u))]);
  return all.flatMap((d) => names.map((n) => P.join(d, n)))
    .filter((f) => tree.set.has(f) && f !== ctx.file);
}

// every file that the strings of `ctx` name
export function refsOf(tree, resolver, ctx) {
  const out = new Set();
  if (CHARTS.test(ctx.file) || isFinder(ctx.file)) return out;
  for (const f of joinedUp(tree, ctx)) out.add(f);
  for (const s of ctx.strings) {
    if (s.length > 4000) continue;
    for (const m of s.match(FILE) ?? []) {
      const found = m.includes('*') ? starred(tree, ctx, m)
        : plain(tree, resolver, ctx, m);
      for (const f of found) if (f !== ctx.file) out.add(f);
    }
  }
  return out;
}

// for files babel does not read: every word that looks like a path
export function textContext(file, text) {
  const strings = text.match(FILE) ?? [];
  const py = file.endsWith('.py') ? [...text.matchAll(
    /^\s*(?:from\s+\.?([\w.]+)\s+import|import\s+([\w.]+))/gm)]
    .map((m) => `${(m[1] ?? m[2]).replaceAll('.', '/')}.py`) : [];
  return { file, strings: new Set([...strings, ...py]),
    words: new Set(text.match(/[\w.-]+/g) ?? []) };
}
