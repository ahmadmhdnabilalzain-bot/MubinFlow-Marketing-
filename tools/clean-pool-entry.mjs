#!/usr/bin/env node
// The register of the clean pool (5cs).
//   check [--draft]     fails on any file that may not be in the pool
//   add [file...] --writer S [--tried P | --from COMMIT:PATH]
//       [--used P --looker WHO]
//       [--read S --mended TEXT]   with no file: carry moved rows
//   status              how many are tried, used, read and served
//   list                writes and prints one line a file
//   uses ORDER JOBDIR   files the accepted uses of a flow's order
// --draft lists records not yet made and passes. It is for the time
// before the pool is confirmed: the lead removes it, here and where it
// is called, with the confirmation.
import { parseArgs } from 'node:util';
import { add, faults, gaps, REPO, status }
  from './lib/clean-pool-entry.mjs';
import { listText, writeList } from './lib/clean-pool-list.mjs';
import { exportUses, USED_MEANS } from './lib/clean-pool-use.mjs';

const text = { type: 'string' };
const OPTIONS = { draft: { type: 'boolean' }, writer: text, tried: text,
  used: text, looker: text, read: text, mended: text, from: text };

function check(draft) {
  const found = faults(REPO, { draft });
  if (found.length) {
    console.log(found.join('\n'));
    console.log(`clean pool entry: ${found.length} faults`);
    process.exitCode = 1;
    return;
  }
  const open = draft ? gaps(REPO) : [];
  if (open.length) console.log(open.join('\n'));
  console.log(`clean pool entry ok${
    open.length ? `, draft: ${open.length} files not yet proven` : ''}`);
}

const { values, positionals } = parseArgs(
  { options: OPTIONS, allowPositionals: true });
const [command, ...files] = positionals;
if (command === 'check') check(values.draft);
else if (command === 'add') add(REPO, files, values);
else if (command === 'status') {
  console.log(status(REPO));
  console.log(USED_MEANS);
}
else if (command === 'uses') console.log(exportUses(REPO, ...files));
else if (command === 'list') {
  console.log(listText(REPO));
  console.log(`written: ${writeList(REPO)}`);
} else {
  console.error('use: check [--draft] | add [file...] | status | list | uses');
  process.exitCode = 1;
}
