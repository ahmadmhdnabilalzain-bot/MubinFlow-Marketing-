// Loops only their own work can end, and that may leave it as it was: a
// flag in the head of a `while`, a `do … while` or a `for`, alone or beside
// a count, and a function that awaits itself.
import fs from 'node:fs';
import path from 'node:path';
import { bodyAt, closes, sources } from './endless-loops.mjs';

const flat = (s) => s.replace(/\s+/g, ' ').trim();
const waits = (s) => /\bawait\b/.test(s);
/** True unless the head is one count compared, or endless by a literal
 * (endless-loops.mjs lists those). */
const flag = (cond) => {
  const bare = cond.replace(/=>/g, '');
  if (/^(true|1|)$/.test(cond)) return false;
  return /\|\||&&/.test(bare) || !/[<>]/.test(bare);
};
/** The loop's work after its head: a braced body, else one statement. */
const workAt = (src, at) => (/^\s*\{/.test(src.slice(at)) ? bodyAt(src, at)
  : src.slice(at, src.indexOf(';', at) + 1));
const headAt = (src, m) => {
  const open = m.index + m[0].lastIndexOf('(');
  const end = closes(src, open);
  return { head: src.slice(open + 1, end), end };
};

/** `do { … } while (cond)`: where its tail starts, and the loop. */
const doWhiles = (src) => [...src.matchAll(/\bdo\s*\{/g)].flatMap((m) => {
  const work = bodyAt(src, m.index);
  const at = m.index + work.length;
  const tail = /^\s*while\s*\(/.exec(src.slice(at));
  if (!tail) return [];
  const { head } = headAt(src, { index: at, 0: tail[0] });
  return [{ at: m.index, tail: at + tail[0].indexOf('while'),
    cond: flat(head), work: `${head} ${work}` }];
});

const whiles = (src, tails) => [...src.matchAll(/\bwhile\s*\(/g)]
  .filter((m) => !tails.has(m.index)).map((m) => {
    const { head, end } = headAt(src, m);
    return { at: m.index, cond: flat(head),
      work: `${head} ${workAt(src, end + 1)}` };
  });

/** The parts of a `for` head, cut at its own semicolons. */
function parts(head) {
  const out = [''];
  let depth = 0;
  for (const c of head) {
    if ('([{'.includes(c)) depth += 1;
    if (')]}'.includes(c)) depth -= 1;
    if (c === ';' && !depth) out.push('');
    else out[out.length - 1] += c;
  }
  return out;
}

const fors = (src) => [...src.matchAll(/\bfor\s*(await\s*)?\(/g)]
  .flatMap((m) => {
    const { head, end } = headAt(src, m);
    const cut = parts(head);
    return cut.length === 3 ? [{ at: m.index, cond: flat(cut[1]),
      work: `${cut[1]} ${workAt(src, end + 1)}` }] : [];
  });

const NAMED = new RegExp('\\b(?:async\\s+function\\s+(\\w+)\\s*\\(|'
  + 'const\\s+(\\w+)\\s*=\\s*async\\s*\\()', 'g');

/** An async function whose own body awaits it again. */
const selfCalls = (src) => [...src.matchAll(NAMED)].flatMap((m) => {
  const name = m[1] ?? m[2];
  const after = closes(src, m.index + m[0].length - 1) + 1;
  const arrow = m[2] ? src.indexOf('=>', after) + 2 : after;
  const braced = !m[2] || /^\s*\{/.test(src.slice(arrow));
  const body = braced ? bodyAt(src, arrow)
    : src.slice(arrow, src.indexOf(';\n', arrow) + 1);
  return new RegExp(`\\bawait\\s+${name}\\s*\\(`).test(body)
    ? [{ at: m.index, cond: `${name}() awaits itself` }] : [];
});

/** Every such loop under `root`: { file, line, cond }. */
export function flagLoops(root) {
  return sources(root).flatMap((file) => {
    const src = fs.readFileSync(file, 'utf8');
    const dos = doWhiles(src);
    const loops = [...dos, ...whiles(src, new Set(dos.map((d) => d.tail))),
      ...fors(src)].filter((l) => flag(l.cond) && waits(l.work));
    return [...loops, ...selfCalls(src)].sort((a, b) => a.at - b.at)
      .map((l) => ({ file: path.relative(root, file),
        line: src.slice(0, l.at).split('\n').length, cond: l.cond }));
  });
}
