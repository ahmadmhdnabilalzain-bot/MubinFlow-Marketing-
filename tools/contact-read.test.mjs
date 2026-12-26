// The contact check reads its judges by the one strict reading: a pass is
// said and clean, and each is asked for its own verdict. USD 0.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { auditOf, saidOf, signOf } from './lib/contact-read.mjs';
import { read, site } from './lib/contact-testkit.mjs';

const none = (read, list) => {
  for (const a of list) {
    const text = typeof a === 'string' ? a : JSON.stringify(a);
    assert.equal(read(text).got, undefined, text);
  }
};
const AUDIT = { summary: 'Read.', findings: [], leads: [] };
const ROW = { page: 'index.html', problem: 'Vague call', evidence: 'Go',
  recommendation: 'Say Call us', owner: 'copywriter', kind: 'judgement' };

test('an audit that contradicts itself or hides words is no pass', () => {
  assert.ok(auditOf(JSON.stringify(AUDIT)).got);
  assert.ok(auditOf(JSON.stringify({ ...AUDIT, findings: [ROW],
    verdict: 'fault' })).got);
  none(auditOf, [{ ...AUDIT, verdict: 'fault' },
    `I did not open the page. ${JSON.stringify(AUDIT)}`,
    { ...AUDIT, unable: 'no page was sent' },
    { ...AUDIT, note: 'I guessed' },
    { ...AUDIT, findings: [ROW], verdict: 'pass' }]);
});

test('a signature is a clean yes, or a no with its reason', () => {
  assert.deepEqual(signOf('{"sign":true}').got, { yes: true });
  assert.deepEqual(signOf('{"sign":false,"why":"A page is missed"}').got,
    { why: 'A page is missed' });
  none(signOf, [{ sign: true, unable: 'no audit' }, 'Fine. {"sign":true}',
    { sign: true, why: 'x', verdict: 'fault' }, { sign: 'true' },
    { sign: false, why: '...' }]);
});

test('"settled" from a seat that saw nothing settles nothing', () => {
  assert.equal(saidOf('{"settled":true,"words":"It does."}').got.settled,
    true);
  none(saidOf, [{ settled: true, words: 'I cannot see the page.' },
    { settled: true, words: 'It does.', verdict: 'fault' },
    'Yes. {"settled":true,"words":"It does."}',
    { settled: true, words: 'none' }]);
});

test('each judge is asked for its own verdict', async () => {
  const w = site({ findings: [{ ...ROW, page: 'en/index.html' }] });
  await w.toRuling();
  w.said['contact-confirm'] = { settled: true, words: 'It does.' };
  w.page('Call us');
  w.next();
  await w.step();
  for (const step of ['contact-check', 'contact-sign', 'ruled']) {
    const asked = w.calls.filter((c) => c.step === step);
    assert.ok(asked.length, step);
    assert.match(asked.at(-1).task, /"verdict": "pass \| fault"/, step);
  }
});

const QUOTED = 'I cannot read it. Form: ';

test('words beside a quoted answer are no answer, verdict or not', () => {
  none(signOf, [`${QUOTED}{"sign":true,"verdict":"pass"}`]);
  none(auditOf, [`${QUOTED}{"summary":"x","findings":[],"verdict":"pass"}`]);
  none(saidOf, [`${QUOTED}{"settled":true,"words":"x","verdict":"pass"}`]);
});

test('a ruling quoted beside words is no ruling', async () => {
  const w = site({ findings: [], said: {
    'contact-sign': { sign: false, why: 'a page was missed' },
    'contact-rule': `${QUOTED}{"stands":true,"words":"your ruling"}` } });
  const out = await w.run();
  assert.equal(out.code, 'held');
  assert.equal(read(w.file).contactChecks, undefined, 'a pass is filed');
  assert.equal(w.rows().length, 1);
});

test('a hard finding ruled to stand stays open with its row', async () => {
  const w = site({ findings: [{ ...ROW, page: 'en/index.html',
    kind: 'fact' }], said: { 'contact-rule': { stands: true,
    words: 'It may stay as it is.' } } });
  for (let n = 0; n < 6 && !w.talks().some((t) => t.stands === true
    && t.state === 'confirmed'); n += 1) {
    await w.run();
    w.next();
  }
  for (const n of [1, 2]) {
    await w.run();
    assert.equal(w.rows().length, 1, `run ${n}`);
  }
  w.said['contact-check'] = { summary: 'Read.', findings: [], leads: [] };
  w.said['contact-confirm'] = { settled: true, words: 'It does.' };
  w.page('Call us');
  w.next();
  assert.deepEqual(await w.run(), { ok: true });
  assert.equal(w.rows().length, 0);
});
