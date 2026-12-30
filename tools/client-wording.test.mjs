// A client's change to approved words is filed once and read everywhere,
// through the Arabic gate, and the approved design is not paid for again.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { standInGate } from './lib/arabic-headlines.mjs';
import { withWording } from './lib/client-wording.mjs';
import { signedScreenOf } from './lib/signed-screen.mjs';
import { fileWording } from './client-wording.mjs';

const from = { en: 'See fresh bread every day.', ar: 'شاهدوا خبزًا طازجًا.' };
const to = { en: 'Fresh bread every day.', ar: 'خبز طازج.' };
const change = { from, to, by: 'client', said: 'Remove the word "see"' };
const copy = { firstScreen: { headline: from, lead: { en: 'L', ar: 'م' } },
  pages: [{ path: '/', heading: from.en,
    text: { en: { body: `# ${from.en}\n\nL` } } }] };

function orderFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wording-'));
  const doc = path.join(dir, 'website-copy.json');
  fs.writeFileSync(doc, JSON.stringify({ body: copy }));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ records: [
    { artifact: 'website-copy', files: [doc] }] }));
  return file;
}
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

test('the new words stand on every page and in the signed screen',
  async () => {
    const file = orderFile();
    assert.deepEqual(await fileWording(file, change, standInGate),
      { ok: true, faults: [] });
    const order = read(file);
    const now = withWording(copy, order);
    assert.ok(!JSON.stringify(now).includes('See fresh'));
    assert.match(now.pages[0].text.en.body, /^# Fresh bread every day\./);
    const concept = { headline: `${from.en} / ${from.ar}`, message: 'L' };
    assert.equal(signedScreenOf(withWording(concept, order),
      now.firstScreen).length, 2, 'still the signed screen');
    assert.equal(withWording(copy, {}), copy);
  });

test('a phrase is judged in its sentence, unchanged Arabic is not',
  async () => {
    const file = orderFile();
    const seen = [];
    const gate = async (lines) => { seen.push(...lines.map((l) => l.ar));
      return standInGate(); };
    const arOnly = { ...change, to: { ar: from.ar.replace('طازجًا',
      'ساخنًا'), en: from.en } };
    assert.ok((await fileWording(file, { ...arOnly, from: { ...from,
      ar: 'طازجًا' }, to: { ...arOnly.to, ar: 'ساخنًا' } }, gate)).ok);
    assert.deepEqual(seen, ['شاهدوا خبزًا ساخنًا.']);
    const same = { ...change, to: from };
    assert.match((await fileWording(orderFile(), same,
      gate)).faults[0], /nothing/);
  });

test('a change over two sentences reaches the gate whole', async () => {
  let seen;
  const gate = async (lines) => { seen = lines; return standInGate(); };
  const two = { ...change, to: { ...to, ar: 'خبز طازج. كل يوم.' } };
  assert.ok((await fileWording(orderFile(), two, gate)).ok);
  assert.ok(seen.length && seen.every((l) => l.ar.includes(two.to.ar)));
});

test('words not in the text, or Arabic not approved, are refused',
  async () => {
    const file = orderFile();
    const wrong = { ...change, from: { ...from, en: 'Not there.' } };
    assert.match((await fileWording(file, wrong, standInGate)).faults[0],
      /does not hold/);
    const no = async () => ({ approved: false, heldBecause: 'a fault' });
    no.say = () => async () => JSON.stringify({ settled: true,
      words: 'I accept the refusal.', open: [] });
    assert.match((await fileWording(file, change, no)).faults[0],
      /did not approve.*a fault/);
    assert.equal(read(file).wording, undefined);
  });

test('a change the Arabic talk stops on is held on the order\'s number, '
  + 'and the row goes when new words for the passage pass', async () => {
  const file = orderFile();
  const held = path.join(path.dirname(file), 'docs', 'arabic-talk',
    'held.json');
  const gate = async (lines) => ({ approved: true, models: ['claude-x'],
    lines: lines.map((l) => ({ ...l, ar: `${l.ar} نعم` })) });
  gate.say = () => async () => { throw new Error('no answer'); };
  await assert.rejects(fileWording(file, change, gate), /no answer/);
  const [row] = read(held);
  assert.equal(row.order, path.basename(path.dirname(file)));
  assert.equal(row.piece, 'client-wording');
  assert.ok((await fileWording(file, { ...change, to: { ...to,
    ar: 'خبز اليوم.' } }, standInGate)).ok);
  assert.deepEqual(read(held), []);
});
