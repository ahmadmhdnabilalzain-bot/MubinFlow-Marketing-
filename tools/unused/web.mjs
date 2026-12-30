// The web app's and the pages' own lists: styles, messages and routes.
import { CODE, TEST, IN_TESTS, isFinder }
  from './tree.mjs';

const OUTSIDE = /^(lab|jobs|docs|skills|site-v2)\//;
const escape = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

// every string and name of the code, test files apart
function wordsOf(tree, read) {
  const words = new Set();
  const patterns = new Set();
  const tested = new Set();
  for (const f of tree.files) {
    if (!CODE.test(f) || OUTSIDE.test(f) || isFinder(f)
      || /\.css$/.test(f)) continue;
    const { js } = read(f);
    const test = TEST.test(f) || IN_TESTS.test(f);
    const strings = js ? js.strings : [tree.read(f)];
    for (const s of strings) {
      if (test) { tested.add(s); continue; }
      if (s.includes('*')) patterns.add(s);
      for (const w of s.match(/[\w-]+/g) ?? []) words.add(w);
      words.add(s);
    }
    if (js && !test) for (const i of js.ids.keys()) words.add(i);
  }
  return { words, patterns, tested };
}

const made = (patterns) => [...patterns].flatMap((p) => p.split(/\s+/))
  .filter((p) => p.includes('*') && /[A-Za-z]{2}/.test(p))
  .map((p) => new RegExp(`^${p.split('*').map(escape).join('[\\w-]*')}$`));

function unusedStyles(tree, read, { words, patterns }) {
  const out = [];
  const shapes = made(patterns);
  for (const f of tree.files.filter((x) => x.endsWith('.css')
    && !OUTSIDE.test(x) && !IN_TESTS.test(x))) {
    const text = tree.read(f).replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/url\([^)]*\)|(['"]).*?\1/g, '');
    const names = new Set();
    for (const head of text.match(/[^{};]+(?=\{)/g) ?? []) {
      for (const m of head.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) {
        names.add(m[1]);
      }
    }
    for (const n of names) {
      if (words.has(n) || shapes.some((r) => r.test(n))) continue;
      out.push({ path: `${f}#.${n}`, why: 'style class no code names',
        size: '1 rule', searched: 'class words and templates of all code' });
    }
  }
  return out;
}

const leaves = (o, at = []) => Object.entries(o).flatMap(([k, v]) =>
  (v && typeof v === 'object' ? leaves(v, [...at, k]) : [[...at, k]]));

function unusedMessages(tree, { words, patterns }) {
  const out = [];
  const shapes = made(patterns);
  for (const f of tree.files.filter((x) => /\/messages\/en\.json$/.test(x)
    && !OUTSIDE.test(x))) {
    for (const key of leaves(JSON.parse(tree.read(f)))) {
      const last = key.at(-1);
      // t() is given the key from any depth of its namespace on
      const ends = key.map((_, i) => key.slice(i).join('.'));
      const used = ends.some((e) => words.has(e)
        || shapes.some((r) => r.test(e)));
      if (!used) {
        out.push({ path: `${f}#${key.join('.')}`, size: '1 line each lang',
          why: 'message whose key no code holds',
          searched: 'key, last word and templates in all code' });
      }
    }
  }
  return out;
}

function routeOf(file) {
  const m = file.match(/^apps\/web\/src\/app(\/.*)?\/(page|route)\.tsx?$/);
  if (!m) return null;
  const parts = (m[1] ?? '').split('/')
    .filter((p) => p && !/^\(.*\)$/.test(p));
  const re = parts.map((p) => (p.startsWith('[') ? '([^/]+)'
    : escape(p))).join('/');
  return { url: `/${parts.join('/')}`,
    re: new RegExp(`(^|[*\\s"'=:])/${re}/?($|[?#\\s"'])`) };
}

function unusedRoutes(tree, read, { words, patterns, tested }) {
  const out = [];
  const text = [...words, ...patterns].filter((s) => s.includes('/'));
  for (const f of tree.files) {
    const r = routeOf(f);
    if (!r || r.url === '/' || text.some((s) => r.re.test(s))) continue;
    const test = [...tested].some((s) => r.re.test(s));
    out.push({ path: `${f}#${r.url}`, size: `${tree.size(f)} B`,
      why: `route nothing links or calls${test ? ' but tests' : ''}`,
      searched: 'its address in every string of the code (an outside '
        + 'caller such as a webhook or a typed address is not seen)' });
  }
  return out;
}

export const webLists = (tree, read) => {
  const w = wordsOf(tree, read);
  return { styles: unusedStyles(tree, read, w),
    messages: unusedMessages(tree, w),
    routes: unusedRoutes(tree, read, w), words: w };
};
