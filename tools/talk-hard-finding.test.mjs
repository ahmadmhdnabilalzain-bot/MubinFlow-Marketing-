// A manager's "stands" lifts a matter of taste alone: a finding that is
// not marked taste stays, and nothing is signed over it.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { mediaTalk, reviewTalkFault } from './lib/media-talk.mjs';
import { byRuling } from './lib/picture-talk.mjs';

const HARDS = ['A real person\'s face, used without consent.',
  'The person looks under 18.', 'The claim "UAE number one" is unproven.',
  'The price shown is wrong.', 'The Arabic line is broken.',
  'The client said no red, and it is red.'];
const review = (finding, taste) => `The review.\nFindings: ${JSON.stringify(
  { findings: [{ finding, ...(taste === undefined ? {} : { taste }) }] })}`
  + '\nVERDICT: returned';
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'hard-'));

/** What a ruling of "stands" signs of a picture returned with `text`. */
async function picture(text) {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{}');
  fs.mkdirSync(path.join(dir, 'docs'));
  const signed = [];
  const talk = { id: 'x/1', state: 'confirmed', stands: true, turns: [
    { by: 'managing-director', kind: 'ruling', text: 'It stands.' }] };
  const got = await byRuling({ file, step: 'website-visuals', made: {}, talk,
    r: { version: 'v1', text },
    sign: (_made, how) => { signed.push(how); return { ok: true }; },
    flow: {}, jobNumber: 'J1', deps: {} });
  return { signed, got };
}

/** The media review returned with `text`, ruled "stands". */
async function media(text) {
  const dir = temp();
  const take = path.join(dir, 'a.png');
  fs.writeFileSync(take, 'take one');
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    role: 'creative-director', maker: 'film-editor', media: [take] };
  const rulings = [];
  const say = async (_agent, { task }) => {
    if (task.includes('"stands"')) {
      rulings.push(task);
      return ruled('It stands.', true);
    }
    if (task.includes('"settled"')) {
      return JSON.stringify({ settled: false, words: 'Returned.' });
    }
    return had('I have it.');
  };
  let got;
  for (let i = 0; i < 6; i += 1) {
    got = await mediaTalk({ a, returned: true, say, text });
  }
  assert.equal(got.talk.stands, true, 'set-up: not ruled');
  return { fault: reviewTalkFault(`${text}\n${got.line}`), rulings };
}

for (const hard of HARDS) {
  test(`"stands" signs no picture returned: ${hard}`, async () => {
    const { signed, got } = await picture(review(hard, false));
    assert.deepEqual(signed, []);
    assert.ok(got.message.includes(`cannot lift this: ${hard}`));
  });
  test(`"stands" passes no media review returned: ${hard}`, async () => {
    const { fault, rulings } = await media(review(hard, false));
    assert.ok(fault.includes(`cannot lift this: ${hard}`), fault);
    assert.ok(rulings[0].includes(`cannot lift this: ${hard}`), 'not told');
  });
}

for (const [name, text] of [['no mark', review('Flat.')],
  ['"true" as text', review('Flat.', 'true')],
  ['the old shape', 'The review.\nVERDICT: returned']]) {
  test(`a finding with ${name} is hard`, async () => {
    assert.deepEqual((await picture(text)).signed, []);
    assert.match((await media(text)).fault, /cannot lift this/);
  });
}

test('a matter of taste alone is the manager\'s to lift', async () => {
  const text = review('The crop feels tight.', true);
  assert.equal((await picture(text)).signed.length, 1);
  assert.equal((await media(text)).fault, '');
});

test('mixed: the hard one stands, the taste one is not named', async () => {
  const text = `R.\nFindings: ${JSON.stringify({ findings: [
    { finding: 'Tight crop.', taste: true },
    { finding: 'No consent.', taste: false }] })}\nVERDICT: returned`;
  const { fault } = await media(text);
  assert.ok(fault.includes('No consent.'));
  assert.ok(!fault.includes('Tight crop.'));
});
