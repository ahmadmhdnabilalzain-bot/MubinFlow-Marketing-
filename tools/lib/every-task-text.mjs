// Plain reading of the sources for tools/lib/every-task.mjs: no parser is
// installed, so object literals are cut out by their braces.
import fs from 'node:fs';
import path from 'node:path';

/** A reader of the repository; `overlay` replaces a file's text, which is
 * how the test plants a task. */
export function sourceOf(root, overlay = {}) {
  const read = (rel) => overlay[rel]
    ?? fs.readFileSync(path.join(root, rel), 'utf8');
  const json = (rel) => JSON.parse(read(rel));
  const files = (dir, ext) => fs.readdirSync(path.join(root, dir))
    .filter((f) => f.endsWith(ext) && !f.includes('.test.')
      && !f.includes('testkit'))
    .map((f) => `${dir}/${f}`).sort();
  const has = (rel) => overlay[rel] !== undefined
    || (fs.existsSync(path.join(root, rel))
      && fs.statSync(path.join(root, rel)).isFile());
  const walk = (dir, skip = /(^|\/)node_modules\//) => fs.readdirSync(
    path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
    // a hidden folder is a run's scratch, gone before it is read
    if (e.name.startsWith('.')) return [];
    const at = `${dir}/${e.name}`;
    if (e.isDirectory()) return skip.test(`${at}/`) ? [] : walk(at, skip);
    return e.isFile() && !skip.test(at) && !e.name.includes('.test.')
      ? [at] : [];
  }).sort();
  return { root, read, json, files, has, walk };
}

export const lineAt = (text, at) => text.slice(0, at).split('\n').length;

/** Comments blanked, every offset and line kept. */
const COMMENT_OR_STRING = new RegExp([
  /("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)/.source,
  /\/\/[^\n]*/.source, /\/\*[\s\S]*?\*\//.source].join('|'), 'g');
export const bare = (text) => text.replace(COMMENT_OR_STRING,
  (all, str) => str ?? all.replace(/[^\n]/g, ' '));

/** The closing quote of the string that opens at `at`; a template's
 * `${}` may hold strings and templates of its own. */
export function stringEnd(text, at) {
  const quote = text[at];
  for (let i = at + 1; i < text.length; i += 1) {
    if (text[i] === '\\') i += 1;
    else if (text[i] === quote) return i;
    else if (quote === '`' && text.startsWith('${', i)) {
      i = blockAt(text, i + 1).end;
    }
  }
  return text.length - 1;
}

/** The text of the brace or bracket that opens at `at`, to its partner,
 * and its own level only (what is nested is left out). */
export function blockAt(text, at) {
  let depth = 0, own = '';
  for (let i = at; i < text.length; i += 1) {
    const c = text[i];
    if ('{[('.includes(c)) { depth += 1; continue; }
    if ('}])'.includes(c)) {
      depth -= 1;
      if (depth === 0) return { all: text.slice(at, i + 1), own, end: i };
      continue;
    }
    const end = c === '"' || c === "'" || c === '`' ? stringEnd(text, i) : i;
    if (depth === 1) own += text.slice(i, end + 1);
    i = end;
  }
  throw new Error(`no closing bracket from line ${lineAt(text, at)}`);
}

const KEYS = /(?<![\w.])(agent|seat|owner|producer)\s*:\s*/g;

/** A value as the source writes it: a string, a list of strings, or a
 * constant of the same file. */
function valuesAt(all, at, file) {
  const rest = all.slice(at);
  const lit = /^["']([^"']*)["']/.exec(rest);
  if (lit) return [lit[1]];
  if (rest.startsWith('[')) {
    return [...blockAt(rest, 0).all.matchAll(/["']([^"']*)["']/g)]
      .map((m) => m[1]);
  }
  const name = /^([A-Z][A-Z0-9_]*)\b/.exec(rest)?.[1];
  const set = name && new RegExp(
    `\\b${name}\\s*=\\s*["']([^"']+)["']`).exec(file);
  return set ? [set[1]] : [];
}

/** The agents an object literal declares at its own level. */
export function declared(block, file) {
  const out = [];
  for (const m of block.all.matchAll(KEYS)) {
    const from = m.index + m[0].length;
    const before = block.all.slice(1, m.index);
    const open = (before.match(/[{[(]/g)?.length ?? 0)
      - (before.match(/[}\])]/g)?.length ?? 0);
    if (open === 0) out.push(...valuesAt(block.all, from, file));
  }
  return out;
}

/** The literal that `const NAME ... =` opens. */
export function constBlock(text, name) {
  const m = new RegExp(`\\bconst ${name}\\b[^;]*?=\\s*(?=[\\[{])`).exec(text);
  if (!m) throw new Error(`no const ${name}`);
  const at = m.index + m[0].length;
  return { at, ...blockAt(text, at) };
}
