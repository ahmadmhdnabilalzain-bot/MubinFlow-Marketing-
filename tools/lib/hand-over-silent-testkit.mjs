// A hand-over order whose seats a test scripts, and its clock.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { had, ruled } from './had-testkit.mjs';
import { clockHandOvers } from './hand-over-clock.mjs';
import { later } from './hand-over-later-testkit.mjs';
import { runHandOvers } from './hand-over.mjs';
import { directorSignOff } from './visual-flow-records.mjs';

export const NEW = 'The hero line, for phones.';
export const doc = (document) => JSON.stringify({ kind: 'document', document });
const no = JSON.stringify({ 'website-design':
  { usable: false, words: 'Which screen?' } });
const kind = (t) => (t.includes('cannot stay as it is') ? 'make'
  : t.includes('Confirm or not') ? 'check'
    : t.includes('Rule on it') ? 'rule'
      : t.includes('"confirmed"') ? 'have'
        : t.includes('Answer the open') ? 'answer' : 'read');
export const GOOD = { read: () => no, answer: () => 'For phones.',
  rule: () => ruled('Name it.', false), have: () => had('I have it.'),
  make: () => doc(NEW), check: () => '{"settled":true,"words":"I take it."}' };
const boom = () => { throw new Error('boom'); };

export function world(over) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'silent-'));
  fs.writeFileSync(path.join(dir, 'doc.md'), 'The hero line.');
  const file = path.join(dir, 'order.json');
  const made = { artifact: 'website-design', role: 'graphic-designer',
    round: 1, files: ['doc.md'] };
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J-1', records: [
    { ...made, kind: 'make' },
    { artifact: 'website-build', role: 'web-developer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'stand-in' })] }));
  const w = { dir, file, calls: [], seats: { ...GOOD, ...over },
    order: () => JSON.parse(fs.readFileSync(file, 'utf8')) };
  w.ask = async ({ task }) => {
    w.calls.push(kind(task));
    return { text: await w.seats[kind(task)]() };
  };
  w.run = () => runHandOvers(file, { 'job-number': 'J-1' }, { ask: w.ask })
    .catch(() => {});
  w.clock = () => clockHandOvers(file, 'J-1', { ask: w.ask });
  w.rows = () => (w.order().approvals ?? []).filter((r) => r.kind === 'held');
  w.later = (minutes) => later(file, minutes);
  return w;
}
