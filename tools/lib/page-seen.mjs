// What a visitor can see of a built folder, so that ruled work counts as
// new only when that changes: from the pages a visitor lands on, the
// files they really use; comments, spacing and invisible characters left
// out by the one rule (really-changed.mjs); pictures, films and fonts by
// their content, so a new file name alone is nothing.
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { laid } from './really-changed.mjs';

const { parse } = createRequire(new URL('../../package.json',
  import.meta.url))('@babel/parser');
const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');
const PAGE = /\.html?$/i;
const ENTRIES = ['index.html', '404.html'];
const UNSEEN = /&(?:#x?0*([0-9a-f]+)|(zwn?j|lrm|rlm|shy));/gi;

/** A character written as a number is that character; a named mark that
 * shows as nothing is nothing. */
const decoded = (t) => t.replace(UNSEEN, (all, n, named) => (named ? ''
  : String.fromCodePoint(parseInt(n, /&#x/i.test(all) ? 16 : 10)
    % 0x110000)));
const bare = (t) => t.replace(/\p{Cf}/gu, '');

/** The file of the folder `ref` names from `from`, else null. */
function fileAt(dir, from, ref) {
  const clean = ref.split(/[?#]/)[0];
  // a long or many-lined string (a shader, a paragraph) names no file
  if (!clean || clean.length > 200 || /[\n\r\0]/.test(clean)
    || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(clean)) return null;
  let name = clean;
  try { name = decodeURIComponent(clean); } catch { /* as written */ }
  const rel = path.posix.join(name.startsWith('/') ? '.' : from, name);
  if (rel.startsWith('..')) return null;
  const is = (f) => fs.statSync(path.join(dir, f),
    { throwIfNoEntry: false });
  if (is(rel)?.isFile()) return rel;
  const index = path.posix.join(rel, 'index.html');
  return is(index)?.isFile() ? index : null;
}

/** A reference as it counts: a page is followed and keeps its address, a
 * file it uses stands as its own content. */
function refer(walk, from, ref) {
  const file = fileAt(walk.dir, from, ref)
    ?? fileAt(walk.dir, '.', ref);
  if (!file) return ref;
  if (PAGE.test(file)) { walk.queue.push(file); return ref; }
  return `@${seen(walk, file)}`;
}

const cssRefs = (walk, from, css) => css
  .replace(/\/\*[\s\S]*?\*\//g, ' ')
  .replace(/(url\(\s*|@import\s+)(["']?)([^"')\s;]+)\2/gi,
    (_, head, q, ref) => `${head}${q}${refer(walk, from, ref)}${q}`)
  .replace(/\s*([{};])\s*/g, '$1').trim();

/** A script as its tokens, comments and spacing gone. A string naming a
 * folder of the build brings in every file there. */
function jsRefs(walk, from, code) {
  let tokens;
  try {
    tokens = parse(code, { sourceType: 'unambiguous', tokens: true,
      errorRecovery: true }).tokens;
  } catch { return code; }
  const out = [];
  for (const t of tokens) {
    if (/^Comment/.test(t.type) || t.type.label === 'eof') continue;
    const text = code.slice(t.start, t.end);
    if (!['string', 'template'].includes(t.type.label)) {
      out.push(text);
    } else if (String(t.value).endsWith('/')) {
      out.push(text, folder(walk, from, t.value));
    } else {
      const ref = String(t.value);
      const got = refer(walk, from, ref);
      out.push(got === ref ? text : got);
    }
  }
  return out.join(' ');
}

function folder(walk, from, ref) {
  if (ref.length > 200 || /[\n\r\0]/.test(ref)) return '';
  const rel = path.posix.join(ref.startsWith('/') ? '.' : from, ref);
  const at = path.join(walk.dir, rel);
  if (rel === './' || rel === '.' || rel.startsWith('..')
    || !fs.existsSync(at) || !fs.statSync(at).isDirectory()) return '';
  return fs.readdirSync(at).sort()
    .filter((n) => fs.statSync(path.join(at, n)).isFile() && !PAGE.test(n))
    .map((n) => `@${seen(walk, path.posix.join(rel, n))}`).join(' ');
}

/** Markup: the references inside its tags; the words between them stay. */
function tagRefs(walk, from, html) {
  const one = (v) => (fileAt(walk.dir, from, v) ? refer(walk, from, v)
    : v.replace(/[^\s,()'"]+/g, (t) => refer(walk, from, t)));
  return decoded(html).replace(/<[a-z][^<>]*>/gi, (tag) => tag.replace(
    /=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g,
    (_, a, b, c) => `="${one(a ?? b ?? c)}"`));
}

function htmlRefs(walk, from, html) {
  const parts = html.split(
    /(<!--[\s\S]*?-->|<(?:script|style)\b[\s\S]*?<\/(?:script|style)\s*>)/i);
  return parts.map((p) => {
    if (p.startsWith('<!--')) return '';
    const raw = /^(<(script|style)\b[^>]*>)([\s\S]*)(<\/\2\s*>)$/i.exec(p);
    if (!raw) return tagRefs(walk, from, p);
    const [, open, kind, body, shut] = raw;
    const inner = kind.toLowerCase() === 'style'
      ? cssRefs(walk, from, body) : jsRefs(walk, from, body);
    return `${tagRefs(walk, from, open)}${inner}${shut}`;
  }).join('');
}

const READ = { html: htmlRefs, htm: htmlRefs, css: cssRefs, js: jsRefs,
  mjs: jsRefs, svg: htmlRefs };

/** The mark of one used file, read once; a file that uses itself round
 * stands as its name there. */
function seen(walk, file) {
  if (walk.files.has(file)) return walk.files.get(file) ?? file;
  walk.files.set(file, null);
  const bytes = fs.readFileSync(path.join(walk.dir, file));
  const read = READ[path.extname(file).slice(1).toLowerCase()];
  const mark = sha(read ? laid(read(walk, path.posix.dirname(file),
    bare(bytes.toString('utf8')))) : bytes);
  walk.files.set(file, mark);
  return mark;
}

const pagesIn = (dir) => {
  const found = ENTRIES.filter((f) => fs.existsSync(path.join(dir, f)));
  if (found.length) return found;
  return fs.readdirSync(dir, { recursive: true }).map(String)
    .filter((f) => PAGE.test(f)).map((f) => f.split(path.sep).join('/'));
};

/** { mark, files } of what a visitor can see of the folder: one mark to
 * compare with any earlier one, and each used file's own. Null where the
 * folder shows no page. */
export function seenOf(dir) {
  if (!fs.existsSync(dir)) return null;
  const walk = { dir, files: new Map(), queue: pagesIn(dir) };
  const pages = new Set();
  while (walk.queue.length) {
    const page = walk.queue.shift();
    pages.add(page);
    seen(walk, page);
  }
  if (!pages.size) return null;
  const files = Object.fromEntries([...walk.files].sort());
  return { mark: sha(JSON.stringify([...pages].sort()
    .map((p) => [p, files[p]]))), files };
}

/** The used files added, removed and changed from one to the other. */
export function seenDiff(was, now) {
  const [a, b] = [was.files, now.files];
  return { added: Object.keys(b).filter((f) => !(f in a)),
    removed: Object.keys(a).filter((f) => !(f in b)),
    changed: Object.keys(b).filter((f) => f in a && a[f] !== b[f]) };
}
