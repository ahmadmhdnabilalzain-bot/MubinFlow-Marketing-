// A ruled hand-over has one road (LEDGER 5dp): a website document is left
// to make; another is filed by its maker as an unsigned next round, which
// nobody uses before sign-off.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { handOverProblems, runHandOvers } from './lib/hand-over.mjs';
import { remade, ruledOn } from './lib/site-ruled.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';

const OLD = 'The hero line.';
const NEW = 'The hero line, for phones.';

function seats(again, seen = { makes: [] }, taken = true) {
  const ask = async ({ task }) => {
    if (task.includes('cannot stay as it is')) {
      seen.makes.push(task);
      return { text: JSON.stringify({ kind: 'document', document: again }) };
    }
    if (task.includes('Confirm or not')) {
      return { text: JSON.stringify({ settled: taken, words: 'My word.' }) };
    }
    if (task.includes('Rule on it')) return { text: ruled('Name it.', false) };
    if (task.includes('"confirmed"')) return { text: had('I have it.') };
    if (task.includes('Answer the open')) return { text: 'For phones.' };
    const no = { usable: false, words: 'Which screen?' };
    return { text: JSON.stringify({ 'website-design': no,
      'website-copy': no }) };
  };
  return { ask, seen };
}

/** An order with `artifact` signed, and a user of it already made. */
function signed(artifact, maker, user, by) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-road-'));
  fs.writeFileSync(path.join(dir, 'doc.md'), OLD);
  const file = path.join(dir, 'order.json');
  const made = { artifact, role: maker, round: 1, files: ['doc.md'] };
  fs.writeFileSync(file, JSON.stringify({ records: [
    { ...made, kind: 'make' },
    { artifact: user, role: by, kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'stand-in' })] }));
  const order = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  return { dir, file, order };
}

const design = () => signed('website-design', 'graphic-designer',
  'website-build', 'web-developer');

test('another document: round 2 is filed unsigned and used by nobody',
  async () => {
    const { dir, file, order } = design();
    const { ask, seen } = seats(NEW);
    const open = await runHandOvers(file, {}, { ask });
    assert.equal(seen.makes.length, 1);
    assert.ok(seen.makes[0].includes(OLD));
    const made = order().records.filter((r) => r.kind === 'make'
      && r.artifact === 'website-design');
    assert.deepEqual(made.map((r) => r.round), [1, 2]);
    assert.equal(fs.readFileSync(path.join(dir, made[1].files[0]), 'utf8'),
      NEW);
    assert.equal(fs.readFileSync(path.join(dir, 'doc.md'), 'utf8'), OLD);
    assert.match(open.join(' '), /v2 awaits sign-off/);
    // signed again, the new round is handed over like any other
    const was = order();
    was.records.push(directorSignOff({}, { ...made[1],
      role: 'creative-director' }, { version: 1, model: 'stand-in' }));
    assert.doesNotMatch(handOverProblems(was).join(' '), /awaits sign-off/);
    assert.match(handOverProblems(was).join(' '), /website-design v2/);
  });

test('another document given back unchanged holds; nothing is filed',
  async () => {
    const { file, order } = design();
    const { ask } = seats(OLD);
    await runHandOvers(file, {}, { ask }).catch(() => {});
    assert.equal(order().records.filter((r) => r.kind === 'make').length, 2);
    assert.equal(order().talks[0].acted, undefined);
  });

test('another document the reader does not take is not filed', async () => {
  const { file, order } = design();
  const { ask, seen } = seats(NEW, { makes: [] }, false);
  await runHandOvers(file, {}, { ask }).catch(() => {});
  assert.ok(seen.makes.length >= 1);
  assert.equal(order().records.filter((r) => r.kind === 'make').length, 2);
  assert.equal(order().talks[0].acted, undefined);
});

test('a website document: the hand-over leaves it to make, and the tries'
  + ' over both roads stay within the one count', async () => {
  const { file, order } = signed('website-copy', 'copywriter',
    'website-design', 'graphic-designer');
  const { ask, seen } = seats(NEW);
  const hand = () => runHandOvers(file, {}, { ask }).catch(() => {});
  await hand();
  const tries = (talks) => talks[0].turns
    .filter((x) => /^A try at the ruled work/.test(x.text)).length;
  assert.equal(order().talks[0].stands, false);
  assert.equal(tries(order().talks), 0);
  assert.equal(seen.makes.length, 0);
  // make's own road: the writer gives the same body every time
  const was = order();
  const body = { line: OLD };
  let makes = 0;
  for (let n = 0; n < 4; n += 1) {
    await remade({ ctx: { order: was, save: () => {} },
      due: ruledOn(was, 'website-copy'),
      read: async () => ({ envelope: { version: 1 }, body }),
      make: async () => { makes += 1; return {}; } });
  }
  assert.ok(makes <= 2 && tries(was.talks) <= 2, `${makes} makes`);
  fs.writeFileSync(file, JSON.stringify(was));
  await hand();
  assert.equal(tries(order().talks), tries(was.talks));
  assert.equal(seen.makes.length, 0);
});
