#!/usr/bin/env node
// One-shot (LEDGER 4me): moves the client-facing Arabic strings of TS
// sources into the gated store. Each Arabic string expression becomes
// `marketingArabicOr("<group>.<key>", <its English>, { slots })`; the
// Arabic goes to org/client-arabic/groups/<group>.json (en and ar). A
// string with no English beside it is left in place and reported.
//   node tools/arabic-move.mjs <file>... [--dry]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const swcDir = fs.readdirSync(path.join(ROOT, 'node_modules/.pnpm'))
  .find((d) => d.startsWith('@swc+core@'));
const swc = createRequire(import.meta.url)(path.join(ROOT,
  'node_modules/.pnpm', swcDir, 'node_modules/@swc/core'));
const AR = /[\u0600-\u06FF]/;
const kids = (n) => Object.values(n).flatMap((v) => (Array.isArray(v)
  ? v : [v]).filter((x) => x && typeof x === 'object'));
const keyOf = (p) => p.key?.value ?? p.key?.name;

/** The pieces of a string expression, or null if it is not one. */
export function pieces(n) {
  if (n.type === 'StringLiteral') return [{ text: n.value }];
  if (n.type === 'TemplateLiteral') {
    return n.quasis.flatMap((q, i) => [{ text: q.cooked ?? q.raw },
      ...(n.expressions[i] ? [{ slot: n.expressions[i] }] : [])]);
  }
  if (n.type === 'ParenthesisExpression') return pieces(n.expression);
  if (n.type === 'BinaryExpression' && n.operator === '+') {
    const [l, r] = [pieces(n.left), pieces(n.right)];
    if (l && r) return [...l, ...r];
    return [...(l ?? [{ slot: n.left }]), ...(r ?? [{ slot: n.right }])];
  }
  return null;
}
const hasAr = (ps) => ps.some((p) => p.text !== undefined
  && AR.test(p.text));
const isStr = (n) => n.type === 'StringLiteral'
  && /[A-Za-z]{2}/.test(n.value) && !AR.test(n.value);

/** The node found by following `via` steps down from `at`. */
const descend = (at, steps) => steps.reduce((x, v) => (!x ? null
  : v.idx !== undefined ? x.elements?.[v.idx]?.expression
    : x.properties?.find((p) => keyOf(p) === v.key)?.value), at);

/** The English node beside the Arabic node ending `chain`: an array
 * of { node, via } from the root, `via` being the key or index by
 * which each hangs off its parent. */
export function englishOf(chain, top = {}) {
  const n = chain[chain.length - 1].node;
  for (let i = chain.length - 1; i > 0; i--) {
    const d = chain[i - 1].node;
    const name = d.type === 'VariableDeclarator' && chain[i].via?.prop
      === 'init' ? d.id?.value : null;
    if (!name || !/ar$/i.test(name)) continue;
    const twin = top[name.replace(/AR$/, 'EN').replace(/ar$/, 'en')
      .replace(/Ar$/, 'En')] ?? top[name.replace(/_?AR$/, '')];
    const got = twin && descend(twin, chain.slice(i + 1).map((c) => c.via));
    if (got) return got;
  }
  for (let i = chain.length - 1; i > 0; i--) {
    const k = chain[i].via?.key;
    const obj = chain[i - 1].node;
    if (k === undefined || obj.type !== 'ObjectExpression') continue;
    const sib = /^ar$/i.test(k) ? ['en'] : /.Ar$/.test(k)
      ? [k.replace(/Ar$/, 'En'), k.replace(/Ar$/, '')] : null;
    const hit = sib && obj.properties.find((p) => sib.includes(keyOf(p)));
    if (!hit) continue;
    const got = descend(hit.value, chain.slice(i + 1).map((c) => c.via));
    if (got) return got;
  }
  const par = chain[chain.length - 2]?.node;
  if (par?.type === 'ConditionalExpression') {
    const o = par.consequent === n ? par.alternate : par.consequent;
    if (pieces(o) && !hasAr(pieces(o))) return o;
  }
  const own = chain[chain.length - 1].via;
  if (own?.quoted && /^[A-Z][a-z]+( |$)/.test(own.key) && !AR.test(own.key)
    && n.type === 'StringLiteral') return { synthetic: own.key };
  const args = par?.type === 'CallExpression' ? par.arguments
    .map((a) => a.expression) : par?.type === 'ArrayExpression'
    ? par.elements.map((a) => a?.expression) : null;
  if (!args) return null;
  const at = args.indexOf(n);
  const near = [...args.slice(0, at).reverse(), ...args.slice(at + 1)]
    .find((a) => a && isStr(a));
  return near ?? null;
}

/** Short unique group names: package and file, then more of the path
 * for files that would share one. */
export function groupNames(files) {
  const parts = (f) => f.replace(/\.[a-z]+$/, '').split('/')
    .filter((x) => !['packages', 'apps', 'src'].includes(x));
  const name = (f, d) => parts(f).slice(-d).join('-').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const out = {};
  for (const f of files) {
    let d = 2;
    while (files.some((g) => g !== f && name(g, d) === name(f, d))) d++;
    out[f] = name(f, d);
  }
  return out;
}
const asText = (ps, name) => ps.map((p) => (p.text !== undefined ? p.text
  : `{${name()}}`)).join('');

/** Calls `cb(node, chain)` for every expression node, outer first;
 * `cb` returns true to say the node was taken (children skipped). */
function walk(node, chain, cb) {
  if (!node || typeof node !== 'object' || node.type === 'RegExpLiteral') {
    return;
  }
  if (node.type && cb(node, chain)) return;
  for (const [k, v] of Object.entries(node)) {
    if (k === 'span' || !v || typeof v !== 'object') continue;
    const sub = (x, via) => walk(x, [...chain, { node: x, via }], cb);
    if (!Array.isArray(v)) {
      if (v.type) sub(v, { prop: k });
      continue;
    }
    v.forEach((x, idx) => {
      if (!x || typeof x !== 'object') return;
      if (x.type === 'KeyValueProperty') {
        walk(x.value, [...chain.slice(0, -0 || undefined), {
          node: x.value, via: { key: keyOf(x),
            quoted: x.key.type === 'StringLiteral' } }], cb);
      } else if (x.expression) sub(x.expression, { idx });
      else if (x.type) sub(x, { idx });
    });
  }
}

const lineStart = (bytes, at) => bytes.lastIndexOf(10, at - 1) + 1;

/** A string literal chain of `text`, wrapped to fit after `col`. */
function wrapLit(text, col) {
  const room = Math.max(24, 78 - col - 4), out = [];
  let cur = '';
  for (const w of text.match(/\S+\s*/g) ?? ['']) {
    if (cur && JSON.stringify(cur + w).length > room) {
      out.push(cur); cur = '';
    }
    cur += w;
  }
  out.push(cur);
  return out.map((c) => JSON.stringify(c)).join(`\n${' '.repeat(col)}+ `);
}

/** A template literal chain of `text` (slots `${...}` kept whole). */
function wrapTpl(text, col) {
  const room = Math.max(24, 70 - col), out = [];
  let cur = '';
  for (const w of text.match(/\$\{[^}]*\}\S*\s*|\S+\s*/g) ?? ['']) {
    if (cur && cur.length + w.length > room) { out.push(cur); cur = ''; }
    cur += w;
  }
  out.push(cur);
  return out.map((c) => `\`${c}\``).join('\n      + ');
}

/** The call text. It sits on its own lines when the line it stands
 * on would pass 80 characters: a break goes before it (unless a
 * `return` precedes) and after a comma that follows it. */
function call(id, staticEn, enSrc, vars, ctx) {
  const { ind, before, rest } = ctx;
  const one = `arIn("${id}", ${enSrc}${vars ? `, ${vars}` : ''})`;
  const comma = /^\s*,\s*/.exec(rest);
  const tail = comma ? 1 : rest.length;
  const flat = !one.includes('\n');
  if (flat && before.length + one.length + tail <= 80) {
    return { text: one, eat: 0, back: 0 };
  }
  const moved = before.trim() !== '' && !/return\s*$/.test(before);
  const at = moved ? ind + 2 : before.length;
  let text = one;
  if (!flat || at + one.length + tail > 80) {
    const pad = ' '.repeat(Math.max(ind, at) + 2);
    const en = staticEn !== null ? wrapLit(staticEn, pad.length) : enSrc;
    text = `arIn("${id}",\n${pad}${en}${vars
      ? `,\n${pad}${vars}` : ''})`;
  }
  const lead = moved ? `\n${' '.repeat(ind + 2)}` : '';
  const back = moved ? /\s*$/.exec(before)[0].length : 0;
  if (comma && (moved || text.includes('\n'))) {
    const more = rest.slice(comma[0].length).trim() !== '';
    return { text: `${lead}${text},${more ? `\n${' '.repeat(ind + 2)}`
      : ''}`, eat: comma[0].length, back };
  }
  return { text: `${lead}${text}`, eat: 0, back };
}

/** Moves the Arabic of one file; returns the edits and the store. */
export function moveFile(file, src, group, twinSrc = null) {
  // a sentinel statement gives the file's own byte origin (spans run on
  // across files and start after leading comments)
  const m = swc.parseSync(`0;\n${src}`, { syntax: 'typescript',
    tsx: file.endsWith('x'), target: 'es2022' });
  const bytes = Buffer.from(`0;\n${src}`), base = m.body[0].span.start;
  const cut = (nd) => bytes.subarray(nd.span.start - base,
    nd.span.end - base).toString();
  const edits = [], store = { en: {}, ar: {} }, left = [];
  const top = {};
  for (const st of m.body) {
    const decl = st.declaration ?? st;
    for (const d of decl.declarations ?? []) top[d.id?.value] = d.init;
  }
  if (twinSrc) {
    const t = swc.parseSync(`0;\n${twinSrc}`, { syntax: 'typescript',
      tsx: false, target: 'es2022' });
    const tb = Buffer.from(`0;\n${twinSrc}`), tbase = t.body[0].span.start;
    const tcut = (nd) => tb.subarray(nd.span.start - tbase,
      nd.span.end - tbase).toString();
    const mark = (n) => { if (n && typeof n === 'object') {
      if (n.type) n.__cut = tcut;
      Object.values(n).forEach(mark); } };
    for (const st of t.body) {
      for (const d of (st.declaration ?? st).declarations ?? []) {
        mark(d.init); top[d.id?.value] ??= d.init;
      }
    }
  }
  let count = 0;
  walk(m, [{ node: m, via: null }], (node, chain) => {
    const ps = pieces(node);
    if (!ps || !hasAr(ps)) return false;
    // an English written by hand for a text with none beside it
    const man = MANUAL[ps.map((x) => x.text ?? '{}').join('')];
    const e = man ? { synthetic: man, manual: true }
      : englishOf(chain, top);
    const eps0 = e && (e.synthetic ? [{ text: e.synthetic }] : pieces(e));
    const enText = (eps0 ?? []).map((p) => p.text ?? '').join('');
    // a language-switch label is not a translation of its twin
    const plain = eps0 && !hasAr(eps0) && /[A-Za-z]/.test(enText)
      && (man || !/^(Read this page in |Switch to |View in )?(Arabic|English)$/
        .test(enText.trim()));
    if (!plain) {
      left.push(ps.map((x) => x.text ?? '{}').join(''));
      return true;
    }
    const key = `k${String(++count).padStart(3, '0')}`;
    const slots = ps.filter((p) => p.slot);
    let i = 0, j = 0;
    store.ar[key] = asText(ps, () => `s${i++}`);
    const eps = e.synthetic ? [{ text: e.synthetic }] : pieces(e);
    let enSrc = e.synthetic ? JSON.stringify(e.synthetic)
      : (e.__cut ?? cut)(e);
    store.en[key] = eps ? asText(eps, () => `s${j++}`) : '';
    if (e.manual && slots.length) {
      let q = 0, w = 0;
      const tpl = e.synthetic.replace(/\{\}/g, () => `\${${cut(
        slots[q++].slot)}}`);
      enSrc = wrapTpl(tpl, 6);
      store.en[key] = e.synthetic.replace(/\{\}/g, () => `{s${w++}}`);
    }
    const vars = slots.length ? `{ ${slots.map((x, k) => `s${k}: `
      + cut(x.slot)).join(', ')} }` : '';
    const ls = lineStart(bytes, node.span.start - base);
    const le = bytes.indexOf(10, node.span.end - base);
    const restText = bytes.subarray(node.span.end - base, le < 0
      ? undefined : le).toString();
    const ind = /^ */.exec(bytes.subarray(ls).toString())[0].length;
    const c = call(key, eps && !eps.some((p) => p.slot) && !(e.manual
      && slots.length)
      ? eps.map((p) => p.text).join('') : null, enSrc, vars,
    { ind, before: bytes.subarray(ls, node.span.start - base).toString(),
      rest: restText });
    edits.push([node.span.start - base - c.back,
      node.span.end - base + c.eat, c.text]);
    return true;
  });
  const last = m.body.filter((x) => x.type === 'ImportDeclaration').pop();
  return { edits, store, left, bytes, group, base,
    importAt: last ? last.span.end - base : null,
    firstAt: (m.body.find((x) => x !== m.body[0]) ?? m.body[0]).span
      .start - base };
}

/** The source with the edits applied (from the end, by bytes). */
export function applyEdits(bytes, edits) {
  let out = bytes;
  for (const [a, b, t] of [...edits].sort((x, y) => y[0] - x[0])) {
    out = Buffer.concat([out.subarray(0, a), Buffer.from(t),
      out.subarray(b)]);
  }
  return out.toString().slice(3);
}

/** Breaks a line of code after commas until each piece fits 80. */
export function reflowLine(line) {
  if (line.length <= 80 || /^\s*(\/\/|\*|\/\*)/.test(line)) return [line];
  const ind = /^ */.exec(line)[0].length;
  const cuts = []; let q = null, esc = false, depth = 0;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === q) q = null;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') q = c;
    else if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (c === ',' && line[i + 1] === ' ') cuts.push(i + 1);
  }
  if (q || cuts.length === 0) return [line];
  const out = []; let from = 0, pad = ind;
  const last = (lim) => cuts.filter((c) => c > from && c - from + (from
    ? pad : 0) <= lim).pop();
  while (line.length - from + (from ? pad : 0) > 80) {
    const c = last(80);
    if (c === undefined) break;
    out.push((from ? ' '.repeat(pad) : '') + line.slice(from, c).trimEnd());
    from = c + 1; pad = ind + 2;
  }
  out.push((from ? ' '.repeat(pad) : '') + line.slice(from));
  return out;
}

/** The new source: edits applied and the reader added: the helper
 * import, the group's file and `arIn`, bound to this group. */
export function convert(file, src, contractFile, twin = null, group = file) {
  const r = moveFile(file, src, group, twin);
  if (r.edits.length === 0) return { ...r, text: src };
  const spec = contractFile ? `./${contractFile}`
    : '@payroll/contract/arabic-in';
  let rel = path.relative(path.dirname(path.join(ROOT, file)),
    path.join(ROOT, 'org/client-arabic/groups', `${group}.json`));
  if (!rel.startsWith('.')) rel = `./${rel}`;
  let head = `import { marketingArabicIn } from "${spec}";\n`
    + `import arGroup from\n  "${rel}";\n`
    + `const arIn = marketingArabicIn("${group}", arGroup);\n`;
  if (file.endsWith('.mjs')) {
    // a plain-node tool reads the store through tools/lib/client-arabic
    let lib = path.relative(path.dirname(path.join(ROOT, file)),
      path.join(ROOT, 'tools/lib/client-arabic.mjs'));
    if (!lib.startsWith('.')) lib = `./${lib}`;
    head = `import { arabicIn } from '${lib}';\n`
      + `const arIn = arabicIn('${group}');\n`;
  }
  const edits = [...r.edits];
  if (r.importAt !== null) {
    edits.push([r.importAt, r.importAt, `\n${head.trimEnd()}`]);
  } else edits.push([r.firstAt, r.firstAt, head]);
  const text = applyEdits(r.bytes, edits).split('\n').flatMap(reflowLine)
    .join('\n');
  return { ...r, text };
}

const chunk = (t, w = 62) => {
  if (t.length <= w) return t;
  const out = []; let cur = '';
  for (const x of t.match(/\S+\s*/g) ?? []) {
    if (cur && cur.length + x.length > w) { out.push(cur); cur = ''; }
    cur += x;
  }
  return [...out, cur];
};
const GROUPS = 'org/client-arabic/groups';
/** English for texts that have none beside them: `--manual file.json`
 * maps the Arabic text (slots written `{}`) to its English. */
let MANUAL = {};
/** Files whose English is the same-shaped object of another file. */
const TWINS = { 'packages/ui-library/src/samples-ar.ts':
  'packages/ui-library/src/samples.ts' };

/** The registry module: one static import for each group file. */
export function writeRegistry() {
  const names = fs.readdirSync(path.join(ROOT, GROUPS)).filter((n) =>
    n.endsWith('.json')).sort().map((n) => n.replace(/\.json$/, ''));
  const id = (n, i) => `g${i}`;
  const body = `// LEDGER 4me: client-facing text kept in the Arabic store
// as one group file per source (org/client-arabic/groups/<group>.json,
// each holding \`en\` and \`ar\`), merged into the store by
// marketing-client-arabic.ts so each group is gated on its own.
// Written by tools/arabic-move.mjs (the import list).

${names.map((n, i) => `import ${id(n, i)} from\n`
  + `  "../../../${GROUPS}/${n}.json";`).join('\n')}

type Group = Readonly<Record<string, string | readonly string[]>>;
type File = { readonly en: Group; readonly ar: Group };

const FILES: Readonly<Record<string, File>> = {
${names.map((n, i) => `  "${n}": ${id(n, i)},`).join('\n')}
};

/** The groups held as files, in one language. */
export const marketingClientGroupFiles = (lang: "en" | "ar"):
  Readonly<Record<string, Group>> => Object.fromEntries(
  Object.entries(FILES).map(([g, f]) => [g, f[lang]]));
`;
  fs.writeFileSync(path.join(ROOT,
    'packages/contract/src/marketing-client-groups.ts'), body);
}

/** Gives the package of `f` the contract it now imports. */
function addDep(f) {
  const dir = f.startsWith('apps/') ? f.split('/').slice(0, 2).join('/')
    : f.split('/').slice(0, 2).join('/');
  if (dir === 'packages/contract' || f.startsWith('tools/')) return;
  const pj = path.join(ROOT, dir, 'package.json');
  const j = JSON.parse(fs.readFileSync(pj, 'utf8'));
  if (j.dependencies?.['@payroll/contract']
    || j.devDependencies?.['@payroll/contract']) return;
  j.dependencies = { ...j.dependencies, '@payroll/contract': 'workspace:*' };
  j.dependencies = Object.fromEntries(Object.entries(j.dependencies)
    .sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(pj, `${JSON.stringify(j, null, 2)}\n`);
  console.log(`    added @payroll/contract to ${dir}/package.json`);
}

function main(files, dry) {
  const names = groupNames(files);
  for (const f of files) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const own = f.startsWith('packages/contract/src/')
      ? 'marketing-arabic-in' : null;
    const tw = TWINS[f] ? fs.readFileSync(path.join(ROOT, TWINS[f]),
      'utf8') : null;
    const r = convert(f, src, own, tw, names[f]);
    console.log(`${f}: ${r.edits.length} moved, ${r.left.length} left`);
    r.left.forEach((l) => console.log(`    left: ${l.slice(0, 50)}`));
    if (dry || r.edits.length === 0) continue;
    fs.writeFileSync(path.join(ROOT, f), r.text);
    addDep(f);
    const fit = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) =>
      [k, chunk(v)]));
    fs.writeFileSync(path.join(ROOT, GROUPS, `${r.group}.json`),
      `${JSON.stringify({ en: fit(r.store.en), ar: fit(r.store.ar) },
        null, 2)}\n`);
  }
  if (!dry) writeRegistry();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const mi = args.indexOf('--manual');
  if (mi >= 0) MANUAL = JSON.parse(fs.readFileSync(args[mi + 1], 'utf8'));
  main(args.filter((a, i) => !a.startsWith('--')
    && (mi < 0 || i !== mi + 1)),
    args.includes('--dry'));
}
