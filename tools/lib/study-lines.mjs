// The studies as the card writers see them (LEDGER 4yg: one short sheet):
// one line each, its first principle and a move of its own with a figure,
// the sector's studies first. Cut from the filed study at every run.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './actions.mjs';
import { barData, barRoot, rowFor } from './sector-bar.mjs';

const DIR = 'skills/taste/library/websites';
const FIGURE = /\d+(?:\.\d+)? ?(?:s|ms|px|%|degrees)(?![a-z])/;
const flat = (s) => String(s).replace(/\s+/g, ' ').toLowerCase();

/** True when the study writes this figure. */
export const holds = (text, figure) => new RegExp(`(?<![\\d.,])${flat(figure)
  .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\d]|[.,]\\d)`)
  .test(flat(text));

const stems = (rows) => rows.flatMap((r) => [r.study,
  ...(r.moreStudies ?? [])]).filter(Boolean)
  .map((f) => path.basename(f, '.md'));

/** Short runs of the study that carry a figure. */
function moves(text) {
  return text.replace(/\s+/g, ' ').split(/(?<=[.;]) /)
    .filter((s) => FIGURE.test(s) && s.length >= 30 && s.length <= 120
      && !/sheet|\.mp4|frames a second|second/i.test(s)).slice(0, 2);
}

/** { text, studies: Map id -> whole text } for this order. */
export function studyIndex(order, root = ROOT) {
  const rows = barData(barRoot()).sectors;
  const own = new Set(stems(rows.find((s) => s.id === rowFor(order)?.id)
    ?.references ?? []));
  const all = [...new Set([...own, ...stems(rows.flatMap((s) => s
    .references))])];
  const studies = new Map();
  const lines = [];
  for (const id of all) {
    const text = fs.readFileSync(path.join(root, DIR, `${id}.md`), 'utf8');
    const idea = /^- Principle:((?:.*)(?:\n  .*)*)/m.exec(text)?.[1] ?? '';
    studies.set(id, text);
    lines.push(`${id}${own.has(id) ? ' (this sector)' : ''} - ${idea
      .replace(/\s+/g, ' ').trim().slice(0, 110)} | ${moves(text)
      .join(' ')}`);
  }
  return { studies, text: '## Studied sites (learn the principle, never '
    + `copy a scene, text or layout)\n${lines.join('\n')}` };
}
