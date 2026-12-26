// The manager's ruling on a contact finding reaches the one who mends,
// whole, and the one who asked judges the changed page. Stand-in seats,
// USD 0.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { contactStep, lineOf } from './lib/contact-check.mjs';

const WORDS = 'RULING-WORDS: say the handle must be straight, in full.';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'arrives-'));
const fault = { page: 'en/index.html', problem: 'Vague call',
  evidence: 'Go', recommendation: 'Say Call us', owner: 'copywriter',
  kind: 'judgement' };

/** A site whose finding the manager rules against; `met`: what the one
 * who asked then says of a changed page. `asked` keeps that asking. */
function ruledSite(met = false) {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'b', 'en'), { recursive: true });
  const page = (word) => fs.writeFileSync(path.join(dir, 'b', 'en',
    'index.html'), '<meta charset="utf-8"><body>'
    + `<a href="tel:+97140000000">${word}</a></body>`);
  page('Go');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'o1', client: 'Sample',
    ownSite: true,
    records: [{ artifact: 'website-build', buildDir: 'b' }] }));
  const asked = [];
  const answers = { 'contact-sign': { sign: true },
    'contact-rule': { stands: false, words: WORDS },
    'contact-have': { confirmed: true, words: 'I have it' } };
  const ask = async (a) => {
    const meets = a.task.includes("--- the manager's ruling ---");
    if (meets) asked.push(a.task);
    const said = meets ? { settled: met, words: 'I have read it.' }
      : a.step === 'contact-confirm'
        ? { settled: false, words: 'still vague' } : answers[a.step]
          ?? (a.step === 'contact-word' ? { settled: true, words: 'ok' }
            : { summary: 'Read.', findings: [fault], leads: [] });
    return { costUsd: 0, model: 'fake',
      text: a.step === 'contact-word' && !a.task.includes('"settled"')
        ? '1. I will look again.' : JSON.stringify(said) };
  };
  const deps = { ask, jobsRoot: tmp() };
  const step = () => contactStep({ file, jobNumber: 'J-1', deps });
  const build = () => {
    const o = read(file);
    o.records.push({ artifact: 'website-build', buildDir: 'b' });
    fs.writeFileSync(file, JSON.stringify(o));
    return step();
  };
  const ruled = () => read(file).contactTalks.find((t) => t.stands === false);
  const toRuling = async () => {
    let last = await step();
    for (let n = 0; n < 5 && !ruled(); n += 1) last = await build();
    assert.ok(ruled(), 'no ruling was reached');
    return last;
  };
  return { page, build, toRuling, ruled, asked };
}

test('a ruled finding reaches the one who mends, whole', async () => {
  const w = ruledSite();
  await w.toRuling();
  const last = await w.build();
  // the writer is handed exactly these lines (sector-bar-step.mjs)
  assert.match(last.findings.map(lineOf).join('\n'), new RegExp(WORDS));
  assert.equal(w.ruled().stopped, undefined);
});

test('the refused words reach the one who mends', () => {
  assert.match(lineOf(fault), /"Go"/);
  assert.doesNotMatch(lineOf({ ...fault, evidence: undefined }), /undefined/);
});

test('an unchanged page is not put to the one who asked', async () => {
  const w = ruledSite(true);
  await w.toRuling();
  await w.build();
  await w.build();
  assert.deepEqual(w.asked, []);
  assert.equal(w.ruled().acted, undefined);
});

test('a changed page that meets the ruling closes it', async () => {
  const w = ruledSite(true);
  await w.toRuling();
  w.page('Call us, the handle is straight');
  await w.build();
  assert.equal(w.asked.length, 1);
  assert.match(w.asked[0], /RULING-WORDS[\s\S]*handle is straight/);
  assert.ok(w.ruled().acted);
});

test('a changed page that does not meet it stays owed', async () => {
  const w = ruledSite(false);
  await w.toRuling();
  w.page('Press');
  await w.build();
  await w.build();
  assert.equal(w.asked.length, 1, 'the same page is not asked about twice');
  assert.equal(w.ruled().acted, undefined);
  assert.equal(w.ruled().stopped, undefined);
});
