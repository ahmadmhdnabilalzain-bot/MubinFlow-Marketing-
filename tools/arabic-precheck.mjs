#!/usr/bin/env node
// The free half of the Arabic gate (LEDGER 4me), for a group that waits
// for the paid half (held, LEDGER 4sm): the engine's checks, the
// bilingual-terms check, the house rules (spoken words, punctuation),
// the dialect markers and slot parity. No seat is called, nothing is
// spent, and no record is filed.
//   node --import tsx tools/arabic-precheck.mjs <subject>...
// Subjects are those of tools/arabic-gate.mjs (client:<group>, ...).
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { linesOf } from './arabic-gate.mjs';
import { dialectIn } from './lib/dialect-markers.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const slots = (t) => (t.match(/\{\w+\}/g) ?? []).sort().join(',');

/** Faults of the lines, as { line, why } rows; [] when clean. */
export async function precheck(lines) {
  const gate = await import(pathToFileURL(path.join(ROOT,
    'packages/arabic-gate/src/index.ts')).href);
  const rows = gate.marketingEngineFaults(lines).map((f) => ({
    line: f.line, why: `${f.source}: ${f.message}${f.excerpt
      ? ` ("${f.excerpt}")` : ''}` }));
  for (const l of lines) {
    for (const d of dialectIn(l.ar)) rows.push({ line: l.id,
      why: `dialect marker ${d}` });
    if (l.en !== undefined && l.en !== '' && slots(l.ar)
      && !slots(l.ar).split(',').every((s) => slots(l.en).includes(s))) {
      rows.push({ line: l.id, why: 'slots differ from the English' });
    }
  }
  return rows;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let bad = 0;
  for (const subject of process.argv.slice(2)) {
    const lines = await linesOf(subject);
    const rows = await precheck(lines);
    console.log(`${subject}: ${lines.length} lines, ${rows.length} `
      + 'finding(s)');
    for (const r of rows) console.log(`  ${r.line}: ${r.why}`);
    bad += rows.length;
  }
  process.exit(bad === 0 ? 0 : 3);
}
