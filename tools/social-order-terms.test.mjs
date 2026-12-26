// The first real post, 22 December: its Arabic called our product
// "MubinFlow - التسويق", and the finished, paid words were thrown away
// with the run. A name is now put right by code, another fault goes back
// to the writer, and words already paid for are used again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { inTerms, keptAnswer, latinNames }
  from './lib/social-order-terms.mjs';

const BOTH = { languages: ['en', 'ar'] };
const post = (ar, en = 'MubinFlow - Marketing is one system.') => ({
  kind: 'post', caption: { en, ar }, design: { copy: { ar: {
    headline: 'MubinFlow - التسويق' } } } });

test('a product name in Arabic letters is put right for free', async () => {
  let asked = 0;
  const a = inTerms({ write: async () => [
    post('بُني MubinFlow - التسويق لشركات الإمارات.')],
  repair: async (_b, w) => { asked += 1; return w; } });
  const [w] = await a.write(BOTH, ['d'], 'instagram', '');
  assert.equal(w.caption.ar,
    'بُني MubinFlow - Marketing لشركات الإمارات.');
  assert.equal(w.design.copy.ar.headline, 'MubinFlow - Marketing');
  assert.equal(asked, 0);
  assert.equal(latinNames('التسويق يهم شركتكم'), 'التسويق يهم شركتكم');
});

test('another fault goes back with its reason, then passes', async () => {
  const why = [];
  const two = 'MubinFlow - Marketing and MubinFlow - Legal.';
  const a = inTerms({ write: async () => [post('نص', two)],
    repair: async (_b, w, x) => { why.push(...x);
      return { ...w, caption: post('نص').caption }; } });
  const [w] = await a.write(BOTH, ['d'], 'instagram', '');
  assert.equal(w.caption.en, 'MubinFlow - Marketing is one system.');
  assert.equal(why.length, 1);
  assert.match(why[0], /own set.*Marketing and MubinFlow - Legal/);
});

test('a run that stopped later uses its paid words again', async () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kept-')),
    'words', 'p1.json');
  let paid = 0;
  const make = async () => { paid += 1; return [paid]; };
  assert.deepEqual(await keptAnswer(file, { a: 1 }, make), [1]);
  assert.deepEqual(await keptAnswer(file, { a: 1 }, make), [1]);
  assert.deepEqual(await keptAnswer(file, { a: 1 }, make), [2],
    'the third and last try of a job asks for new words');
  assert.deepEqual(await keptAnswer(file, { a: 2 }, make), [3],
    'a new question is asked');
});

test('a caption is corrected a paragraph at a time, none is lost',
  async () => {
    const { arabicPass } = await import('./lib/social-arabic.mjs');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'para-'));
    const w = { caption: { en: 'One.\n\nTwo.\n\nThree.',
      ar: 'واحد.\n\nاثنان.\n\nثلاثة.' } };
    const seen = [];
    await arabicPass(async (lines) => { seen.push(...lines);
      return { approved: true, lines: lines.map((l) => (l.en === 'Two.'
        ? { ...l, ar: 'اثنان صحيحان.' } : l)) }; })(w, { dir, id: 'p1' });
    assert.deepEqual(seen.map((l) => l.en), ['One.', 'Two.', 'Three.']);
    assert.equal(w.caption.ar, 'واحد.\n\nاثنان صحيحان.\n\nثلاثة.');
    await assert.rejects(arabicPass(async (lines) => ({ approved: false,
      lines, heldBecause: 'x', record: { n: 1 } }))(w,
    { dir, id: 'p2' }), /held: x/);
    assert.ok(fs.existsSync(path.join(dir, 'p2.arabic-held.json')));
  });
