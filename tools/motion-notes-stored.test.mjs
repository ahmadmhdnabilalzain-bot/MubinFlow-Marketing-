// LEDGER 4ou: every stored motion note carries the full section list,
// and "none" stands only where code confirms it. Runs on the notes
// filed under org/motion-notes, and on a planted fault.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NOTES_DIR, SECTIONS, noteProblems, noneProblems }
  from './lib/motion-notes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const dir = path.join(root, NOTES_DIR);
const stored = () => fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
  .map((f) => [f, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]);

test('4ou: the rule file lists the fourteen sections of the breakdown',
  () => {
    for (const k of ['hook', 'shots', 'captions', 'transitions',
      'effects', 'sfx', 'music', 'voiceover', 'endingLoop']) {
      assert.ok(SECTIONS.includes(k), k);
    }
    assert.equal(SECTIONS.length, 14);
  });

test('4ou: every stored note has every section, none only where '
  + 'code confirms it', () => {
  const notes = stored();
  assert.ok(notes.length > 0);
  for (const [f, n] of notes) {
    for (const k of SECTIONS) {
      assert.ok(String(n.sections?.[k] ?? '').trim() !== '',
        `${f}: section ${k} is empty`);
    }
    assert.deepEqual(noneProblems(n), [], f);
    assert.deepEqual(noteProblems(n), [], f);
  }
  const [, good] = notes[0];
  const missing = structuredClone(good);
  delete missing.sections.cta;
  assert.match(noteProblems(missing).join(), /section cta is empty/);
  const bare = structuredClone(good);
  bare.measured.hasAudio = true;
  bare.sections.sfx = 'None';
  assert.match(noneProblems(bare).join(), /section sfx says none/);
});
