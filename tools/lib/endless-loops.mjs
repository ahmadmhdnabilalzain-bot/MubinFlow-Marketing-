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
export function bodyAt(src, at) {
  let depth = 0;
  for (let i = src.indexOf('{', at); i >= 0 && i < src.length; i++) {
    if (src[i] === '{') depth += 1;
    if (src[i] === '}' && --depth === 0) return src.slice(at, i + 1);
  }
  return src.slice(at);
}

export const sources = (root) => ['tools', ...fs.readdirSync(path.join(root,
  'packages')).map((p) => `packages/${p}/src`)]
  .filter((r) => fs.existsSync(path.join(root, r)))
  .flatMap((r) => files(path.join(root, r)));

/** Where the parenthesis opened at `at` closes. */
export function closes(src, at) {
  let depth = 0;
  for (let i = at; i < src.length; i++) {
    if (src[i] === '(') depth += 1;
    if (src[i] === ')' && --depth === 0) return i;
  }
  return src.length;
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
