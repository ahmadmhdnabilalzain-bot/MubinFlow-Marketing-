// The GO list, computed again on any version from the readers' verdicts
// and the lead's rulings. Writes go.txt and totals.txt; deletes nothing.
//   node tools/clean-up-lists.mjs
import fs from 'node:fs';
import path from 'node:path';
import { openRefs } from './clean-up/refs.mjs';

const DIR = 'docs/verification/clean-up-code/joined';
const lines = (root, f) => fs.readFileSync(path.join(root, DIR, f), 'utf8')
  .split('\n').filter((l) => l && !l.startsWith('#'));

export function verdicts(root) {
  const out = new Map();
  for (const l of lines(root, 'verdicts.txt')) {
    const m = /^([A-Z]+) (\S+)$/.exec(l);
    if (m) out.set(m[2], m[1]);
  }
  return out;
}

function ruled(files, root, classes) {
  for (const l of lines(root, 'rulings.txt')) {
    const [to, , at] = l.split(' ');
    for (const f of files) {
      if (f === at || (at.endsWith('/') && f.startsWith(at))) {
        classes.set(f, to);
      }
    }
  }
}

// what a file that stays imports stays with it
function closure(refs, classes) {
  const stays = [...classes].filter(([, c]) => c !== 'GO').map(([f]) => f);
  for (const f of stays) {
    if (!refs.tree.set.has(f)) continue;
    for (const t of refs.imports(f)) {
      if (classes.get(t) !== 'GO') continue;
      classes.set(t, 'KEEP');
      stays.push(t);
    }
  }
}

export function lists(root) {
  const refs = openRefs(root);
  const classes = verdicts(root);
  ruled(refs.tree.files, root, classes);
  for (const f of classes.keys()) {
    if (!refs.tree.set.has(f)) classes.delete(f);
  }
  closure(refs, classes);
  return { classes, read: (f) => refs.tree.read(f) };
}

function write(root) {
  const { classes, read } = lists(root);
  const by = { GO: [] };
  for (const [f, c] of classes) (by[c] ??= []).push(f);
  const total = (c) => `${c}: ${by[c].length} files, ${by[c].reduce(
    (n, f) => n + read(f).split('\n').length - 1, 0)} lines`;
  const put = (f, rows) => fs.writeFileSync(path.join(root, DIR, f),
    `${rows.join('\n')}\n`);
  put('go.txt', ['# GO. Written by tools/clean-up-lists.mjs',
    ...by.GO.sort()]);
  const totals = Object.keys(by).sort().map(total);
  put('totals.txt', ['# Written by tools/clean-up-lists.mjs', ...totals]);
  console.log(totals.join('\n'));
}

if (import.meta.filename === process.argv[1]) write(process.cwd());
