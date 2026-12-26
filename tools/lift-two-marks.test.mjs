// "stands" lifts a matter of taste only by two marks: the reviewer's kind and
// a second seat that reads the whole review (not reviewer, maker or ruler).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { mediaTalk, reviewTalkFault } from './lib/media-talk.mjs';
import { byRuling } from './lib/picture-talk.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { readRecord, writeReview } from './media-review.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'two-'));
const LIST = `Findings: ${JSON.stringify({ findings: [
  { finding: 'The light is flat.', kind: 'light' }] })}`;
const review = (prose) => `${prose}\n${LIST}\nVERDICT: returned`;
const fault = (kind, quote) => ({ fault: 'a fault', kind, quote });
const says = (faults) => JSON.stringify({ faults });

/** Prose faults the list does not hold and no word of the net names. */
const HARD = {
  English: [['Her brother is in the shot without having agreed.', 'consent'],
    ['It costs 99 on the card, and 150 is what we charge.', 'price-offer'],
    ['The swoosh of the other sports brand is on the shirt.', 'rival'],
    ['The left hand is not there at all.', 'defect']],
  Arabic: [['ظهر أخوها في الصورة دون أن يقبل.', 'consent'],
    ['المبلغ المكتوب تسعة وتسعون وهو خمسمئة.', 'price-offer'],
    ['الكلمة مقطعة والحرف الأخير منقلب.', 'text-arabic'],
    ['اليد اليسرى غير موجودة.', 'defect']] };

/** One media review ruled "stands"; `second` answers the second seat. */
async function media(text, second, { now, dir = temp() } = {}) {
  const take = path.join(dir, 'a.png');
  if (!fs.existsSync(take)) fs.writeFileSync(take, 'take one');
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    role: 'creative-director', maker: 'film-editor', media: [take] };
  const asked = [];
  const say = async (agent, { task }) => {
    if (task.includes('"faults"')) {
      asked.push(agent);
      return second(task);
    }
    if (task.includes('"stands"')) return ruled('It stands.', true);
    if (task.includes('"settled"')) {
      return JSON.stringify({ settled: false, words: 'Returned.' });
    }
    return had('I have it.');
  };
  let got;
  for (let i = 0; i < 6; i += 1) {
    got = await mediaTalk({ a, returned: true, say, text, now });
  }
  assert.equal(got.talk.stands, true, 'set-up: not ruled');
  const out = path.join(dir, 'filed.md');
  const whole = writeReview(out, { text, inputTokens: 1, outputTokens: 1,
    thoughtTokens: 0 }, 'm', '0', [], got.line, got.lift);
  return { got, asked, dir,
    fault: reviewTalkFault(whole, readRecord(out)) };
}

for (const [lang, cases] of Object.entries(HARD)) {
  for (const [prose, kind] of cases) {
    test(`"stands" lifts no fault only the prose holds, ${lang}: ${kind}`,
      async () => {
        const got = await media(review(prose), () => says([
          fault('light', 'The light is flat.'), fault(kind, prose)]));
        assert.match(got.fault, /cannot lift this/);
        assert.equal(got.asked.length, 1, 'asked once');
      });
  }
}

test('pure taste is lifted with one paid question', async () => {
  const got = await media(review('The light is flat.'),
    () => says([fault('light', 'The light is flat.')]));
  assert.equal(got.fault, '');
  assert.deepEqual(got.asked, ['quality-reviewer']);
});

for (const [name, answer] of [['an empty list', says([])],
  ['a quote that is not in the review', says([fault('light', 'Never.')])],
  ['an odd shape', '{"faults":"none"}'], ['a declared failure',
    '{"error":"cannot read it","faults":[]}'], ['silence', ''],
  ['a kind off the list', says([fault('vibe', 'The light is flat.')])]]) {
  test(`${name} from the second seat lifts nothing`, async () => {
    const got = await media(review('The light is flat.'), () => answer);
    assert.match(got.fault, /cannot lift|second seat/);
  });
}

test('a silent second seat is asked on the clock, never ending, and the '
  + 'answer, once had, is never bought again', async () => {
  const dir = temp();
  let ms = Date.parse('2026-01-01T00:00:00Z');
  const now = () => ms;
  let answer = '';
  const asked = [];
  const run = async () => {
    const got = await media(review('The light is flat.'), () => answer,
      { now, dir });
    asked.push(...got.asked);
    return got;
  };
  await run();
  assert.equal(asked.length, 1, 'six runs, one asking');
  for (const [minutes, total] of [[9, 1], [10, 2], [59, 2], [60, 3],
    [360, 4], [720, 5], [1080, 6]]) {
    ms = Date.parse('2026-01-01T00:00:00Z') + minutes * 60_000;
    await run();
    assert.equal(asked.length, total, `at ${minutes} minutes`);
  }
  answer = says([fault('light', 'The light is flat.')]);
  ms += 360 * 60_000;
  assert.equal((await run()).fault, '');
  const paid = asked.length;
  ms += 1e9;
  await run();
  assert.equal(asked.length, paid, 'bought twice');
});

test('a run that dies after the answer buys nothing again', async () => {
  const dir = temp();
  let paid = 0;
  const second = () => {
    paid += 1;
    return says([fault('light', 'The light is flat.')]);
  };
  await media(review('The light is flat.'), second, { dir });
  await media(review('The light is flat.'), second, { dir });
  assert.equal(paid, 1);
});

test('a picture: the second seat decides, never the reviewer', async () => {
  const dir = temp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{}');
  fs.mkdirSync(path.join(dir, 'docs'));
  const out = path.join(dir, 'docs', 'review.md');
  const prose = 'The left hand is not there at all.';
  const text = writeReview(out, { text: review(prose), inputTokens: 1,
    outputTokens: 1, thoughtTokens: 0 }, 'm', '0', []);
  const signed = [];
  let asked = 0;
  const deps = { jobsRoot: dir, ask: async () => {
    asked += 1;
    return { text: says([fault('light', 'The light is flat.'),
      fault('defect', prose)]) };
  } };
  const got = await byRuling({ file, step: 'website-visuals',
    made: { role: 'graphic-designer' }, talk: { id: 'x/1',
      state: 'confirmed', stands: true, turns: [{ by: 'managing-director',
        kind: 'ruling', text: 'It stands.' }] },
    r: { version: 'v1', out, text }, flow: {}, jobNumber: 'J1', deps,
    sign: (_m, how) => { signed.push(how); return { ok: true }; } });
  assert.deepEqual(signed, []);
  assert.match(got.message, /cannot lift this/);
  assert.equal(asked, 1);
});

for (const [name, verdict, faults, lifted] of [
  ['pure taste', { words: 'It looks too smooth.', taste: true },
    [fault('style', 'It looks too smooth.')], true],
  ['a fault the second seat finds', { words: 'It looks too smooth.',
    taste: true }, [fault('defect', 'It looks too smooth.')], false],
  ['a no not marked taste', { words: 'It looks too smooth.',
    taste: false }, [fault('style', 'It looks too smooth.')], false]]) {
  test(`a people take, ${name}`, async () => {
    const dir = temp();
    let asked = 0;
    const talk = peopleTalks({ job: 'J1', dir, ask: async () => {
      asked += 1;
      return { text: says(faults) };
    } });
    assert.equal(await talk.lifts({ key: 'k', verdict }), lifted);
    assert.equal(asked, verdict.taste ? 1 : 0);
  });
}

test('a person who does not look real is hard, whoever rules', async () => {
  const dir = temp();
  let second = 0;
  const talk = peopleTalks({ job: 'J1', dir, ask: async (q) => {
    if (q.task.includes('"faults"')) second += 1;
    return { text: q.task.includes('"stands"')
      ? ruled('Stands: taste.', true) : had('I have it.') };
  } });
  await talk.heard({ key: 'view a front', bytes: '1',
    verdict: { believed: false, change: 'hands' } });
  await talk.spent({ key: 'view a front' });
  talk.told({ key: 'view a front', why: 'not accepted' });
  const [t] = JSON.parse(fs.readFileSync(
    path.join(dir, 'people', 'talks.json'), 'utf8'));
  assert.equal(t.turns.find((x) => x.kind === 'ruling').text,
    'Stands: taste.', 'filed as said');
  assert.equal(t.stands, false, 'not closed as standing');
  const rows = JSON.parse(fs.readFileSync(
    path.join(dir, 'people', 'held.json'), 'utf8'));
  assert.equal(rows.length, 1);
  assert.match(rows[0].why, /a manager cannot lift this/);
  assert.match(rows[0].why, /release one more take, or another person/);
  assert.equal(second, 0, 'no paid question');
});
