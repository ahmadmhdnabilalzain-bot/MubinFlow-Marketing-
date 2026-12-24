// LEDGER 5bf, 4rh and the ruling of 24 December: a dialect the client
// asks for is passed to the writer, the rules and the gate. The gate
// cannot judge one yet, so the order is held with that reason and never
// written in formal Arabic. No generated voice speaks Emirati dialect.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { arabicPass } from './lib/social-arabic.mjs';
import { dialectAsked, dialectHold } from './lib/social-dialect.mjs';
import { loopWriter, rulesFor } from './lib/social-loop.mjs';
import { briefFaults } from './social-briefing-check.mjs';
import { GRADE_SYSTEM } from './social-briefing-prompts.mjs';

test('a dialect is read from the client\'s own words', () => {
  for (const [t, want] of [
    ['Arabic, in Emirati dialect', 'Emirati dialect'],
    ['both, the Arabic in khaleeji slang', 'khaleeji slang'],
    ['Egyptian Arabic please', 'Egyptian Arabic'],
    ['عربي باللهجة الإماراتية', 'لهجة'],
    ['Arabic, colloquial', 'colloquial'],
  ]) {
    const got = dialectAsked(t);
    assert.ok(got && got.includes(want), `${t}: ${got}`);
  }
  for (const t of ['English', 'Arabic and English; our buyers are Emirati',
    'Arabic, formal, no dialect', 'Modern Standard Arabic, not Emirati '
    + 'dialect', '', undefined]) {
    assert.equal(dialectAsked(t), undefined, String(t));
  }
});

test('the rules and the writer hold a dialect order before any call',
  async () => {
    assert.match(dialectHold('Emirati dialect'), /held/);
    assert.equal(dialectHold(undefined), undefined);
    assert.throws(() => rulesFor(['ar'], 'Emirati dialect'), /held/);
    assert.match(rulesFor(['en'], 'Emirati dialect'), /caption in English/);
    let asked = 0;
    const write = loopWriter(async () => { asked += 1; });
    await assert.rejects(write({ languages: ['en', 'ar'],
      dialect: 'Emirati dialect' }, ['mon'], 'instagram'), /held/);
    assert.equal(asked, 0);
  });

test('the gate holds a dialect piece and never gates it as formal',
  async () => {
    let gated = 0;
    const pass = arabicPass(async () => { gated += 1; });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dialect-'));
    await assert.rejects(pass({ caption: { ar: 'مرحبا' } },
      { dir, id: 'p1', dialect: 'Emirati dialect' }), /held/);
    assert.equal(gated, 0);
  });

test('the graded briefing refuses an Emirati voice a client names', () => {
  assert.match(GRADE_SYSTEM, /no Emirati voice/);
  assert.doesNotMatch(GRADE_SYSTEM, /whatever dialect the client named/);
  const truth = { dialect: 'emirati' };
  assert.equal(briefFaults(truth, { voice: { dialect: 'none' } }).length, 0);
  assert.match(briefFaults(truth, { voice: { dialect: 'Emirati Arabic' } })
    .join(), /Emirati voice/);
});
