// A probe names the code that does one thing 4lm, 4lo or 4lu asks for
// (LEDGER 4ln): a file and an exported name, or a lifecycle row key,
// and the test file that proves it. The checker below reads the
// repository and says what is missing; nothing is taken on trust.
import fs from 'node:fs';
import path from 'node:path';

const texts = new Map();

/** A file's text, read once per run; null when it is not a file. */
const read = (root, f) => {
  const p = path.join(root, f);
  if (!texts.has(p)) {
    texts.set(p, fs.existsSync(p) && fs.statSync(p).isFile()
      ? fs.readFileSync(p, 'utf8') : null);
  }
  return texts.get(p);
};

/** Forget what was read (a test that changes files under a root). */
export const forgetFiles = () => {
  texts.clear(); cache.clear(); consumedMemo.clear(); codeOf.clear();
};

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Does the file text export this name (function, const, class, type,
 * interface, enum, or a name in an export list)? */
export function exportsName(text, name) {
  const n = esc(name);
  const decl = new RegExp('export\\s+(declare\\s+)?(async\\s+)?'
    + `(function\\*?|const|let|class|type|interface|enum)\\s+${n}\\b`);
  const list = new RegExp(`export\\s*(type\\s*)?\\{[^}]*\\b${n}\\b`
    + '[^}]*\\}');
  return decl.test(text) || list.test(text);
}

const cache = new Map();
const SKIP = new Set(['node_modules', 'tests', 'dist', '.next', 'lab']);

/** The source files of the flow: tools, packages and apps, no tests. */
function sources(root) {
  if (cache.has(root)) return cache.get(root);
  const out = [];
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(f); continue; }
      if (/\.(ts|tsx|mjs)$/.test(e.name) && !/\.test\./.test(e.name)
        && !/^flow-(map|graph)/.test(e.name) && !e.name.endsWith('.d.ts')) {
        out.push(path.relative(root, f));
      }
    }
  };
  for (const d of ['tools', 'packages', 'apps']) walk(path.join(root, d));
  cache.set(root, out);
  return out;
}

const NOT_CODE = /^\s*(import|export\s*(\*|type)?\s*[{*]|\/\/|\*|\/\*)/;
const FROM = /\bfrom\s*["'][^"']+["'];?/;
const MODULE_LISTS = new RegExp(
  `(^|\\n)\\s*(import|export)\\s[^;]*?${FROM.source}`, 'g');
const EXPORT_LISTS = /(^|\n)\s*export\s*(type\s*)?\{[^}]*\};?/g;

/** The lines of code: no import, re-export list (even over several
 * lines), comment. */
const codeOf = new Map();
const codeLines = (t) => {
  if (!codeOf.has(t)) {
    codeOf.set(t, t.replace(MODULE_LISTS, '\n').replace(EXPORT_LISTS, '\n')
      .split('\n').filter((l) => !NOT_CODE.test(l)).join('\n'));
  }
  return codeOf.get(t);
};

/** The source files, apart from its own, that use a probe's export
 * in code (not in an import, a re-export or a comment). */
export const UNWIRED = 'no code of the flow calls it, only tests';
export const NOT_CARRIED = 'roles on the path do not list it: ';
export const isUnwired = (why) => why.endsWith(UNWIRED)
  || why.includes(NOT_CARRIED);

const pkgOf = (f) => /^packages\/[^/]+/.exec(f)?.[0] ?? null;
const isRoot = (f) => f.startsWith('tools/') || f.startsWith('apps/');

/** Is code of this package reached from the flow? Some source outside
 * the package names it (by package name or folder) and is itself
 * reached: a tool or an app, or code of a package that is. A tool
 * written only to run one package is not the flow. */
const consumedMemo = new Map();

function consumed(root, files, pkg, seen) {
  if (seen === undefined) {
    const k = `${root}\0${pkg}`;
    if (!consumedMemo.has(k)) {
      consumedMemo.set(k, consumed(root, files, pkg, new Set()));
    }
    return consumedMemo.get(k);
  }
  if (seen.has(pkg)) return false;
  seen.add(pkg);
  const pj = read(root, `${pkg}/package.json`);
  const name = pj ? JSON.parse(pj).name : null;
  const wrapper = `tools/${path.basename(pkg)}.mjs`;
  return files.some((f) => {
    if (f.startsWith(`${pkg}/`) || f === wrapper) return false;
    const t = read(root, f) ?? '';
    if (!((name && t.includes(`"${name}"`)) || t.includes(`${pkg}/`))) {
      return false;
    }
    return isRoot(f) || consumed(root, files, pkgOf(f), seen);
  });
}

const reached = (root, files, f) => isRoot(f)
  || consumed(root, files, pkgOf(f));

export function usedBy(root, p) {
  // a tool's own command line is not the flow calling it
  const files = sources(root).filter((f) => !f.startsWith(
    'tools/lib/flow-') && !/(^|\/)cli\.(ts|mjs)$/.test(f));
  // a name re-exported under another (`fn as alias`) is used by the alias
  const alias = new RegExp(`\\b${esc(p.fn)}\\s+as\\s+(\\w+)`, 'g');
  const withFn = files.filter((f) => (read(root, f) ?? '').includes(p.fn));
  const names = [p.fn, ...withFn.flatMap((f) => [...(read(root, f) ?? '')
    .matchAll(alias)].map((m) => m[1]))];
  const w = new RegExp(`\\b(${names.map(esc).join('|')})\\b`);
  const hit = (f) => (names.some((n) => (read(root, f) ?? '').includes(n))
    ? codeLines(read(root, f) ?? '').split('\n').filter((l) =>
      w.test(l)).length : 0);
  const others = files.filter((f) => f !== p.file && hit(f) > 0
    && reached(root, files, f));
  if (others.length > 0 || hit(p.file) < 2) return others;
  // called inside its own file (not just its declaration or a type):
  // counts when the file itself is reached from the flow
  const code = codeLines(read(root, p.file) ?? '');
  const calls = (code.match(new RegExp(`\\b${esc(p.fn)}\\s*\\(`, 'g'))
    ?? []).length;
  const decl = (code.match(new RegExp(
    `function\\*?\\s+${esc(p.fn)}\\s*\\(`, 'g')) ?? []).length;
  return calls > decl && reached(root, files, p.file) ? [p.file] : [];
}

/** What a probe names, for words: the file and name or row key. */
export function probeLabel(p) {
  return p.catalogue ? `catalogue ${p.catalogue} ${p.key} ${p.value}`
    : p.row ? `row ${p.row} ${p.key} ${p.value}`
    : p.pack ? `pack skills/${p.pack}` : `${p.file} ${p.fn}`;
}

const named = (t, n) => new RegExp(`\\b${esc(n)}\\b`).test(t);
const called = (t, n) => new RegExp(`\\b${esc(n)}\\s*[(.]`).test(t);
const importsName = (t, n) => new RegExp('import\\s[^;]*?\\b'
  + `${esc(n)}\\b[^;]*?from`).test(t);

/** Does this test text import the function (by name, or the file it
 * lives in) and call it? */
function usesFn(t, p) {
  const base = path.basename(p.file).replace(/\.[^.]+$/, '');
  const imported = importsName(t, p.fn) || t.includes(`/${base}`);
  return imported && called(t, p.fn);
}

/** A test proves a function when it imports and calls it, itself or
 * through one local helper file it imports (a kit). */
function proves(root, p, t) {
  if (usesFn(t, p)) return true;
  const dir = path.dirname(p.test);
  const kits = [...t.matchAll(/from\s+["'](\.[^"']+)["']/g)].map((m) => m[1]);
  return kits.some((k) => ['', '.ts', '.mjs', '.js'].some((ext) => {
    const f = path.join(dir, k + ext);
    const kt = read(root, f);
    return kt !== null && kt !== t && usesFn(kt, p);
  }));
}

function testProblems(root, p, needle) {
  if (!p.test) return [`${probeLabel(p)}: names no test file`];
  const t = read(root, p.test);
  if (t === null) return [`${probeLabel(p)}: test file ${p.test} is missing`];
  if (p.fn ? !proves(root, p, t) : !t.includes(needle)) {
    return [`${probeLabel(p)}: test file ${p.test} does not import and `
      + `call ${needle}`];
  }
  return [];
}

function rowProblems(p, life) {
  const row = life?.[p.row];
  if (!row) return [`${probeLabel(p)}: no lifecycle row ${p.row}`];
  const v = row[p.key];
  const held = Array.isArray(v) ? v.includes(p.value) : v === p.value;
  return held ? [] : [`${probeLabel(p)}: row ${p.row} does not hold it`];
}

/** Why a probe fails: [] when the code it names exists and a test
 * file names it. `life` is the lifecycle rows by artifact id. */
export function probeProblems(root, p, life, cat, extra = {}) {
  if (p.catalogue) return [...(cat?.get(p.catalogue)?.[p.key] === p.value
    ? [] : [`${probeLabel(p)}: the catalogue does not hold it`]),
  ...[`'${p.catalogue}'`, p.key, p.value].flatMap((n) =>
    testProblems(root, p, n))];
  if (p.row) return [...rowProblems(p, life),
    ...[`'${p.row}'`, p.key, p.value].flatMap((n) =>
      testProblems(root, p, n))];
  if (p.pack) {
    const dir = path.join(root, 'skills', p.pack);
    const miss = extra.guideMissing ?? [];
    return [...(fs.existsSync(dir) ? [] : [`${probeLabel(p)}: not built`]),
      ...(miss.length > 0 ? [`${probeLabel(p)}: ${NOT_CARRIED}`
        + miss.join(', ')] : []), ...testProblems(root, p, p.pack)];
  }
  const text = read(root, p.file);
  if (text === null) return [`${probeLabel(p)}: file ${p.file} is missing`];
  const out = exportsName(text, p.fn) ? []
    : [`${probeLabel(p)}: ${p.file} does not export ${p.fn}`];
  const wired = usedBy(root, p).length > 0 ? []
    : [`${probeLabel(p)}: ${UNWIRED}`];
  const says = p.says && !(read(root, p.test) ?? '').includes(p.says)
    ? [`${probeLabel(p)}: test file ${p.test} does not assert "${p.says}"`]
    : [];
  return [...out, ...testProblems(root, p, p.fn), ...says, ...wired];
}

/** A requirement with its probes checked: proven only when it has
 * probes and none fails. The gap is the ledger wording, or the
 * failing probes. A soft requirement names code still being built
 * elsewhere: its failing probes are a gap, not a problem. */
export function requirementInfo(root, r, life, cat, extra) {
  const probes = (r.probes ?? []).map((p) => ({
    ...p, label: probeLabel(p),
    problems: probeProblems(root, p, life, cat, extra) }));
  const bad = probes.flatMap((p) => p.problems);
  const proven = probes.length > 0 && bad.length === 0;
  const out = { id: r.id, ledger: r.ledger, text: r.text, proven,
    ...(r.soft ? { soft: true } : {}), probes };
  if (!proven) out.gap = probes.length === 0 ? r.gap
    : `${r.text}: ${bad.join('; ')}`;
  return out;
}
