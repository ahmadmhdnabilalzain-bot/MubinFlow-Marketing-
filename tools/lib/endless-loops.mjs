// The loops with no end written in their head (`for (;;)`, `for (i; ; i)`,
// `while (true)`) that wait on something: each is listed with its stop.
import fs from 'node:fs';
import path from 'node:path';

const HEAD = new RegExp('\\b(for\\s*\\([^;()]*;\\s*;([^()]|\\([^()]*\\))*\\)'
  + '|while\\s*\\(\\s*(true|1)\\s*\\))', 'g');
const SOURCE = /\.(mjs|ts|tsx|js)$/;
const SKIP = /node_modules|\/dist\/|\/tests?\/|\.test\.|\.next\//;

function files(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const at = path.join(dir, e.name);
    if (SKIP.test(e.isDirectory() ? `${at}/` : at)) continue;
    if (e.isDirectory()) files(at, out);
    else if (SOURCE.test(at)) out.push(at);
  }
  return out;
}

/** The text of the loop that starts at `at`: its braces, matched. */
function bodyAt(src, at) {
  let depth = 0;
  for (let i = src.indexOf('{', at); i >= 0 && i < src.length; i++) {
    if (src[i] === '{') depth += 1;
    if (src[i] === '}' && --depth === 0) return src.slice(at, i + 1);
  }
  return src.slice(at);
}

const sources = (root) => ['tools', ...fs.readdirSync(path.join(root,
  'packages')).map((p) => `packages/${p}/src`)]
  .filter((r) => fs.existsSync(path.join(root, r)))
  .flatMap((r) => files(path.join(root, r)));

/** Where the parenthesis opened at `at` closes. */
function closes(src, at) {
  let depth = 0;
  for (let i = at; i < src.length; i++) {
    if (src[i] === '(') depth += 1;
    if (src[i] === ')' && --depth === 0) return i;
  }
  return src.length;
}

/** The loop's work after its head: a braced body, else one statement. */
const workAt = (src, at) => (/^\s*\{/.test(src.slice(at)) ? bodyAt(src, at)
  : src.slice(at, src.indexOf(';', at) + 1));

/** A `while` on a flag: no literal and no count compared in its head, so
 * only the work can end it, and may leave the flag as it was. Every one
 * that waits: { file, line, cond }. */
export function flagLoops(root) {
  return sources(root).flatMap((file) => {
    const src = fs.readFileSync(file, 'utf8');
    return [...src.matchAll(/\bwhile\s*\(/g)].flatMap((m) => {
      const open = m.index + m[0].length - 1;
      const end = closes(src, open);
      const cond = src.slice(open + 1, end).replace(/\s+/g, ' ').trim();
      const counted = /[<>]/.test(cond.replace(/=>/g, ''));
      if (/^(true|1)$/.test(cond) || counted) return [];
      if (!/\bawait\b/.test(`${cond} ${workAt(src, end + 1)}`)) return [];
      return [{ file: path.relative(root, file),
        line: src.slice(0, m.index).split('\n').length, cond }];
    });
  });
}

/** Every such loop under `root` that awaits: { file, line, body }. */
export function endlessLoops(root) {
  return sources(root).flatMap((file) => {
    const src = fs.readFileSync(file, 'utf8');
    return [...src.matchAll(HEAD)].map((m) => ({
      file: path.relative(root, file),
      line: src.slice(0, m.index).split('\n').length,
      body: bodyAt(src, m.index) }))
        .filter((l) => /\bawait\b/.test(l.body));
  });
}
