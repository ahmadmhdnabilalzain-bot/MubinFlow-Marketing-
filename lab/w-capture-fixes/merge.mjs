#!/usr/bin/env node
// Puts the entries composed by run.mjs into org/visual-evidence.json,
// and sets the reasons of the references that stay notSeen.
//   node lab/w-capture-fixes/merge.mjs <work-dir> <id> ...
import fs from 'node:fs';
import { wrap } from './wrap.mjs';

const FILE = 'org/visual-evidence.json';
const NOT_SEEN = {
  'vowels.ae': 'Behind a bot check: the page shows only "One moment, '
    + 'please..." and the capture tool, on a second and longer wait, '
    + 'was given nothing else. Not got round.',
  'onemedical.com': 'The site answers 403 to a plain visit (bot check); '
    + 'tried again on 2026-12-17 with the same answer. Not got round.',
};
const [work, ...ids] = process.argv.slice(2);
const ev = JSON.parse(fs.readFileSync(FILE, 'utf8'));
for (const id of ids) {
  const at = ev.entries.findIndex((e) => e.id === id);
  if (at < 0) throw new Error(`no entry ${id}`);
  const old = ev.entries[at];
  if (NOT_SEEN[id]) {
    ev.entries[at] = { ...old, notSeen: { reason: [].concat(
      wrap(NOT_SEEN[id], 58)) } };
    continue;
  }
  const e = JSON.parse(fs.readFileSync(`${work}/${id}/entry.json`, 'utf8'));
  ev.entries[at] = { id, source: old.source, category: old.category, ...e };
}
fs.writeFileSync(FILE, `${JSON.stringify(ev, null, 1)}\n`);
console.log(`merged ${ids.join(', ')}`);
