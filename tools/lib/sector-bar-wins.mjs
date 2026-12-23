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
export const WINS = 'This study wins: where anything else you are given '
  + 'differs from it, follow the study.';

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

/** The action guides with the blocks of beaten files taken out. */
function guidesWithout(text, rows) {
  if (!text) return text;
  const files = new Set(rows.map((r) => r.file));
  return text.split(/(?=^### G\d+ from )/m).filter((part) => {
    const m = /^### G\d+ from (\S+)/.exec(part);
    return !m || !files.has(m[1]);
  }).join('');
}

/** What the door packed, with the bar first and nothing beaten. */
export function barFirst(k, block, rows = beaten()) {
  const passages = list(k.passages).filter((p) => !hit(p, rows));
  const kept = k.passages ? passageBlock(passages) : k.passageBlock;
  return { ...k, passages, guides: guidesWithout(k.guides, rows),
    passageBlock: [`${block}\n\n${WINS}`, kept].filter(Boolean)
      .join('\n\n') };
}
