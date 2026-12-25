// The shape of the clean website pool (LEDGER 5ct): one folder a subject,
// one matter a file, every file on the map, no blacklist number lost.
//   node tools/clean-pool-shape.mjs check
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX = 150;
// any page name in the text, with or without backticks or folders
const POINTER = /(?<![\w./<>*-])((?:[\w.-]+\/)*[a-z0-9][\w-]*\.md)\b/gi;

/** Every page of the pool, as paths from clean-pool/websites. The fetched
 * pictures (pictures/<site>/) are not pages. */
function pages(dir, at = '') {
  return fs.readdirSync(path.join(dir, at), { withFileTypes: true })
    .flatMap((e) => {
      const rel = at ? `${at}/${e.name}` : e.name;
      if (e.isDirectory()) return pages(dir, rel);
      return rel.endsWith('.md') ? [rel] : [];
    }).sort();
}

const isCase = (f) => /^cases\/(?!finder\.md|index\.md)[^/]+\.md$/.test(f);

/** The pages a map names: "`folder/` a b c" (the names may wrap onto
 * indented lines), or one on a "- `folder/a.md`" line. */
function mapped(map) {
  const joined = map.replace(/\n {2,}(?=\S)/g, ' ');
  const rows = [...joined.matchAll(
    /^- [^\n]*: `([\w-]+)\/`((?: [a-z0-9-]+)+)/gm)]
    .flatMap(([, d, names]) => names.trim().split(' ')
      .filter((n) => n !== 'and').map((n) => `${d}/${n}.md`));
  const lines = [...map.matchAll(/^- `([^`]+)`/gm)].map((m) => m[1]);
  const globs = map.includes('`cases/*.md`') ? ['cases/*.md'] : [];
  return [...new Set([...rows, ...lines, ...globs])];
}

function mapFaults(files, map) {
  const listed = mapped(map);
  const on = (f) => listed.includes(f)
    || (isCase(f) && listed.includes('cases/*.md'));
  return [
    ...files.filter((f) => f !== 'MAP.md' && !on(f))
      .map((f) => `${f}: not on the map`),
    ...listed.filter((f) => !f.includes('*') && !files.includes(f))
      .map((f) => `map: ${f} has no file`),
  ];
}

function fileFaults(texts) {
  const out = [];
  const matter = new Map();
  for (const [f, text] of texts) {
    if (!isCase(f) && text.trimEnd().split('\n').length > MAX) {
      out.push(`${f}: over ${MAX} lines`);
    }
    const first = text.split('\n')[0];
    if (!first.startsWith('# ')) out.push(`${f}: no first line saying it`);
    if (matter.has(first)) {
      out.push(`${f} and ${matter.get(first)}: one matter`);
    }
    matter.set(first, f);
    for (const [, to] of text.matchAll(POINTER)) {
      const near = path.posix.join(path.posix.dirname(f), to);
      if (!texts.has(to) && !texts.has(near)
        && !fs.existsSync(path.join(REPO, to))) {
        out.push(`${f}: points to ${to}, which is not there`);
      }
    }
  }
  return out;
}

/** B and C numbers: each from 1 to the index's count, once. */
function numberFaults(texts) {
  const count = /Count: B1 to B(\d+), C1 to C(\d+)\./
    .exec(texts.get('blacklist/index.md') ?? '');
  if (!count) return ['blacklist/index.md: no "Count:" line'];
  const seen = new Map();
  for (const [f, text] of texts) {
    if (!f.startsWith('blacklist/')) continue;
    for (const [, id] of text.matchAll(/^([BC]\d+)\. /gm)) {
      seen.set(id, (seen.get(id) ?? 0) + 1);
    }
  }
  const want = ['B', 'C'].flatMap((k, i) =>
    Array.from({ length: Number(count[i + 1]) }, (_, n) => `${k}${n + 1}`));
  return [
    ...want.filter((id) => !seen.has(id)).map((id) => `${id} is lost`),
    ...[...seen].filter(([, n]) => n > 1)
      .map(([id]) => `${id} stands twice`),
    ...[...seen.keys()].filter((id) => !want.includes(id))
      .map((id) => `${id} is past the count`),
  ];
}

function indexFaults(files) {
  const folders = new Map();
  for (const f of files.filter((x) => x.includes('/') && !isCase(x))) {
    const dir = path.dirname(f);
    folders.set(dir, [...folders.get(dir) ?? [], path.basename(f)]);
  }
  return [...folders].filter(([, f]) => f.length > 3
    && !f.includes('index.md')).map(([d]) => `${d}: no index.md`);
}

export function shapeProblems(root = REPO) {
  const dir = path.join(root, 'clean-pool', 'websites');
  const texts = new Map(pages(dir)
    .map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));
  const files = [...texts.keys()];
  return [...mapFaults(files, texts.get('MAP.md') ?? ''),
    ...fileFaults(texts), ...numberFaults(texts), ...indexFaults(files)];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] !== 'check') throw new Error('use: check');
  const out = shapeProblems();
  console.log(out.length ? out.join('\n') : 'clean pool shape ok');
  process.exitCode = out.length ? 1 : 0;
}
