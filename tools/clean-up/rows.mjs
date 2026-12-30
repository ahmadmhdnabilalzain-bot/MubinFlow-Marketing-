// The rows that name a removed file, in JSON and in the list modules.
import { astOf, walk, cut, tidyJson } from './cut.mjs';

const textOf = (n) => (n?.type === 'StringLiteral' ? n.value
  : n?.type === 'TemplateLiteral' && !n.expressions.length
    ? n.quasis[0].value.cooked : null);
const isList = (n) => n?.type === 'ArrayExpression';
const isProp = (n) => n?.type === 'ObjectProperty';

// what leaves with a string that names a removed file
function entryOf(node, path, dead) {
  let at = node;
  let i = path.length - 1;
  for (; i >= 0; i -= 1) {
    const up = path[i];
    if (isList(up)) {
      const left = up.elements.filter((e) => e !== at && !dead.has(e));
      if (left.length) return at;
      const holder = path[i - 1];
      if (!holder || holder.type === 'VariableDeclarator') return at;
    } else if (isProp(up) && up.key === at) return up;
    at = up;
    if (at.type === 'VariableDeclarator') break;
  }
  const prop = path.findLast(isProp);
  return prop ?? null;
}

// a script in an argument list is run: cutting it would pass unseen
const RUNS = /^(exec|execFile|spawn|fork)(Sync)?$/;
const isRun = (path) => {
  const i = path.findLastIndex(isList);
  const c = path[i - 1]?.callee;
  return i > 0 && RUNS.test(c?.property?.name ?? c?.name ?? '');
};

// `names(string)` says whether a string points at a removed file
export function dropRows(file, text, names, inTest) {
  const hits = [];
  walk(astOf(file, text), (n, path) => {
    const s = textOf(n);
    if (s !== null && names(s)) hits.push([n, path]);
  });
  const dead = new Set();
  const unhandled = [];
  for (const [node, path] of hits) {
    // in a test the whole case goes later, with its script
    if (inTest && isRun(path)) continue;
    const entry = isRun(path) ? null : entryOf(node, path, dead);
    if (entry) dead.add(entry);
    else unhandled.push(textOf(node));
  }
  let out = text;
  if (dead.size) out = cut(text, [...dead]);
  if (dead.size && /\.json$/.test(file)) out = tidyJson(out);
  return { text: out,
    rows: dead.size, unhandled };
}

// a matrix table row in a standards paper
export function dropTableRows(text, paths) {
  const keep = text.split('\n').filter((l) => !(l.startsWith('|')
    && paths.some((p) => l.includes(p))));
  return { text: keep.join('\n'),
    rows: text.split('\n').length - keep.length, unhandled: [] };
}
