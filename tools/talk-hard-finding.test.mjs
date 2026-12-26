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
import { HARD_WORDS } from './lib/hard-words.mjs';
import { ruledTask } from './lib/ruling-case.mjs';
import { HARD_KINDS } from './lib/may-lift.mjs';
import { readRecord, writeReview } from './media-review.mjs';

const HARDS = ['A real person\'s face, used without consent.',
  'The person looks under 18.', 'The claim "UAE number one" is unproven.',
  'The price shown is wrong.', 'The Arabic line is broken.',
  'The client said no red, and it is red.'];
const review = (finding, kind) => `The review.\nFindings: ${JSON.stringify(
  { findings: [{ finding, ...(kind === undefined ? {} : { kind }) }] })}`
  + '\nVERDICT: returned';
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'hard-'));
/** The second seat, finding only taste in what it is shown. */
const SECOND = JSON.stringify({ faults: [{ fault: 'taste', kind: 'light',
  quote: 'The review.' }] });

/** The review filed as the tools file it: wrapped, its record beside. */
const filed = (out, raw, tail = '', lift) => writeReview(out, { text: raw,
  inputTokens: 1, outputTokens: 1, thoughtTokens: 0 }, 'm', '0', [], tail,
  lift);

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
    r: { version: 'v1', out: path.join(dir, 'docs', 'review.md'),
      text: filed(path.join(dir, 'docs', 'review.md'), text) },
    sign: (_made, how) => { signed.push(how); return { ok: true }; },
    flow: {}, jobNumber: 'J1',
    deps: { jobsRoot: dir, ask: async () => ({ text: SECOND }) } });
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
    if (task.includes('"faults"')) return SECOND;
    if (task.includes('"stands"')) {
      // what the model door really sends the manager
      rulings.push(ruledTask(task));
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
  const out = path.join(dir, 'filed.md');
  const whole = filed(out, text, got.line, got.lift);
  return { fault: reviewTalkFault(whole, readRecord(out)), rulings, got,
    run: () => mediaTalk({ a, returned: true, say, text }) };
}

for (const hard of HARDS) {
  test(`"stands" signs no picture returned: ${hard}`, async () => {
    const { signed, got } = await picture(review(hard, 'mood'));
    assert.deepEqual(signed, []);
    assert.ok(got.message.includes(`cannot lift this: ${hard}`));
  });
  test(`"stands" passes no media review returned: ${hard}`, async () => {
    const { fault, rulings } = await media(review(hard, 'mood'));
    assert.ok(fault.includes(`cannot lift this: ${hard}`), fault);
    assert.ok(rulings[0].includes(`cannot lift this: ${hard}`), 'not told');
  });
}

const LINE = (rows) => `Findings: ${JSON.stringify({ findings: rows })}`;
const TIGHT = { finding: 'The frame feels tight.', kind: 'crop' };
for (const [name, text] of [['no kind', review('Flat.')],
  ['a kind off the list', review('Flat.', 'vibe')],
  ['a hard kind', review('Flat.', 'age')],
  ['no list', 'The review.\nVERDICT: returned'],
  ['words after the list', `${LINE([TIGHT])} ok\nVERDICT: returned`],
  ['a second list in another dress',
    `${LINE([TIGHT])}\n  **findings: none**\nVERDICT: returned`],
  ['an extra key', `${LINE([{ ...TIGHT, hard: 1 }])}\nVERDICT: returned`],
  ['a hard word in the body',
    `A child is in it.\n${LINE([TIGHT])}\nVERDICT: returned`]]) {
  test(`a review with ${name} is hard`, async () => {
    assert.deepEqual((await picture(text)).signed, []);
    assert.match((await media(text)).fault, /cannot lift this/);
  });
}

test('every hard kind has a word the net catches, in both languages', () => {
  assert.deepEqual(Object.keys(HARD_WORDS), HARD_KINDS);
  for (const [kind, words] of [['consent', 'consent موافقة'],
    ['real-person', 'face وجه'], ['age', 'child طفل'],
    ['claim', 'guarantee ضمان'], ['price-offer', 'AED درهم'],
    ['law-platform', 'licence رخصة'], ['text-arabic', 'arabic عربي'],
    ['client-no', 'client العميل'], ['gate', 'gate مرفوض']]) {
    for (const [i, word] of words.split(' ').entries()) {
      assert.ok(HARD_WORDS[kind][i].test(word), `${kind}: ${word}`);
    }
  }
});

test('a returned review is hard however its talk ended', () => {
  const out = path.join(temp(), 'r.md');
  const text = filed(out, review('No consent.', 'consent'),
    'Talk: x/1 confirmed\n');
  assert.match(reviewTalkFault(text, readRecord(out)),
    /cannot lift this: No consent\./);
  assert.match(reviewTalkFault(text), /cannot lift this/, 'no record');
  assert.equal(reviewTalkFault('Fine.\nVERDICT: approved\nTalk: x/1 '
    + 'confirmed\n'), '');
});

test('a long list is read whole: the wrap does not break it', async () => {
  const text = review(`The frame is tight and ${'very '.repeat(30)}flat.`,
    'crop');
  assert.equal((await media(text)).fault, '');
});

for (const [lang, said] of [['English', 'The light is flat, the crop is '
  + 'tight.'], ['Arabic', 'الإضاءة باهتة والقص ضيق.']]) {
  test(`an ordinary taste refusal still lifts: ${lang}`, async () => {
    const text = review(said, 'light');
    assert.equal((await picture(text)).signed.length, 1);
    assert.equal((await media(text)).fault, '');
  });
}

test('a "stands" that lifts nothing keeps one row and buys nothing again',
  async () => {
    const hard = await media(review('No consent.', 'consent'));
    const calls = hard.rulings.length;
    for (let i = 0; i < 4; i += 1) {
      const again = await hard.run();
      assert.ok(again.unlifted.includes('No consent.'));
    }
    assert.equal(hard.rulings.length, calls, 'no new ruling');
  });

test('a matter of taste alone is the manager\'s to lift', async () => {
  const text = review('The frame feels tight.', 'crop');
  assert.equal((await picture(text)).signed.length, 1);
  assert.equal((await media(text)).fault, '');
});
