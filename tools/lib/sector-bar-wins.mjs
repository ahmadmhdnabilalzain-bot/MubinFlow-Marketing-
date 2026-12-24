// The study wins over the pool (LEDGER 5ah): in a website call it
// stands above the other passages, and a pool card that
// org/bar-conflicts.json lists as beaten reaches no website call. A row
// is { "pool": { "file", "lines"? }, "beaten": true, ... }; `lines` is
// "12-20" or a number, and a row without it beats the whole file.
import fs from 'node:fs';
import path from 'node:path';
import { barRoot } from './sector-bar.mjs';
import { passageBlock } from './pool-retrieve.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
export const WINS = 'This study wins over a pool passage or guide on how '
  + 'a website looks, moves or is built. It never wins over the owner\'s '
  + 'rules, the client\'s brief or the order\'s own facts, and what it '
  + 'marks as their choice is not ours.';

function rangeOf(lines) {
  const m = /^\s*(\d+)(?:\s*-\s*(\d+))?\s*$/.exec(String(lines ?? ''));
  return m ? [Number(m[1]), Number(m[2] ?? m[1])] : null;
}

/** The beaten places: [{ file, range|null }]; none when no file. */
export function beaten(root = barRoot()) {
  const f = path.join(root, 'org/bar-conflicts.json');
  if (!fs.existsSync(f)) return [];
  const data = JSON.parse(fs.readFileSync(f, 'utf8'));
  return list(data.rows ?? data).filter((r) => r.beaten === true)
    .map((r) => ({ file: r.pool?.file ?? r.file,
      range: rangeOf(r.pool?.lines ?? r.pool?.line ?? r.line) }))
    .filter((r) => r.file);
}

const hit = (p, rows) => rows.some((r) => r.file === p.path
  && (!r.range || (p.from <= r.range[1] && p.to >= r.range[0])));

/** The beaten lines of a file, as they are written. */
function linesOf(root, rows) {
  const out = [];
  for (const r of rows.filter((x) => x.range)) {
    const f = path.join(root, r.file);
    if (!fs.existsSync(f)) continue;
    out.push(...fs.readFileSync(f, 'utf8').split('\n')
      .slice(r.range[0] - 1, r.range[1])
      .filter((l) => l.trim() !== '').map((l) => ({ file: r.file, l })));
  }
  return out;
}

/** The action guides with the beaten text taken out: a whole file only
 * where the row names no lines, else those lines alone. */
function guidesWithout(text, rows, root) {
  if (!text) return text;
  const whole = new Set(rows.filter((r) => !r.range).map((r) => r.file));
  const gone = linesOf(root, rows);
  return text.split(/(?=^### G\d+ from )/m).map((part) => {
    const file = /^### G\d+ from (\S+)/.exec(part)?.[1];
    if (!file) return part;
    if (whole.has(file)) return '';
    const lines = gone.filter((g) => g.file === file).map((g) => g.l);
    return part.split('\n').filter((l) => !lines.includes(l)).join('\n');
  }).join('');
}

const POINTS = '### The points, by number';

/** What the door packed, with the bar first and nothing beaten. */
export function barFirst(k, block, rows = beaten(), root = barRoot()) {
  const passages = list(k.passages).filter((p) => !hit(p, rows));
  const kept = k.passages ? passageBlock(passages) : k.passageBlock;
  // `passageBlock` is all of it, for the record and the checks. A call
  // sends the guides and studies (`barBlock`) in the cached system; the
  // points and how to answer them stay with the task (`taskPassages`).
  const at = block.indexOf(POINTS);
  const [guides, points] = at < 0 ? [block, '']
    : [block.slice(0, at).trimEnd(), block.slice(at)];
  return { ...k, passages, guides: guidesWithout(k.guides, rows, root),
    barBlock: `${guides}\n\n${WINS}`,
    taskPassages: [kept, points].filter(Boolean).join('\n\n'),
    passageBlock: [`${block}\n\n${WINS}`, kept].filter(Boolean)
      .join('\n\n') };
}
