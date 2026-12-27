// Code writes no words for an agent: the app's look talks and the place
// shot file what a seat itself said, or an event. Stand-ins only.
import { wordsOf } from './lib/refused-testkit.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openRows } from './lib/held-rows.mjs';
import { test } from 'node:test';
import { clearCarried } from './lib/app-look/carried.mjs';
import { lookSeats, pointsOf } from './lib/app-look/review.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { had, ruled, jobTalks, lifting }
  from './lib/had-testkit.mjs';
import { falDoor } from './lib/people-door.mjs';
import { peopleTalks, storeOf } from './lib/people-talk.mjs';
import { openGate } from './lib/pre-make.mjs';
import { shootJudged } from './lib/people-shoot.mjs';
import { looksRealDoor, shotsLookMade }
  from './lib/social-genfilm-people.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { mendTalk, upSeats } from './lib/talk-seats.mjs';

const yes = (words) => JSON.stringify({ settled: true, words });
const no = (words) => JSON.stringify({ settled: false, words });
const DIR = 'creative-director';
const MAKE = 'graphic-designer';

/** Seats that speak from a list each; `asked` keeps who was asked. */
function seats(said, asked = []) {
  return upSeats(async (who, task) => {
    asked.push(who);
    if (task.startsWith(TALK_FORM.rule)) return 'Keep it as made.';
    if (task.startsWith(TALK_FORM.have)) return `${who} has the ruling.`;
    const list = said[who];
    return list.length > 1 ? list.shift() : list[0];
  });
}
const spoke = (talk) => talk.turns.slice(1).filter((x) => x.kind !== 'event');
const mend = (talks, up, remade = []) => mendTalk(talks, { id: 'J/screens',
  channel: 'app-look', opener: DIR, answerer: MAKE, up, save: () => {},
  points: ['The title is cut.'], remake: async (l) => remade.push(l),
  look: async () => [] });

test('the maker and the director are filed in their own words',
  async () => {
    const talk = await mend([], seats({ [MAKE]: ['I widened the title.'],
      [DIR]: [yes('The title reads whole now.')] }));
    assert.deepEqual(talk.turns.slice(1).filter((x) => x.kind === 'event')
      .map((x) => x.text), ['The work was made again.']);
    assert.deepEqual(spoke(talk).map((x) => [x.by, x.text]), [
      [MAKE, 'I widened the title.'],
      [DIR, 'The title reads whole now.']]);
    assert.equal(talk.state, 'confirmed');
  });

test('a no closes nothing: the maker is sent those words', async () => {
  const remade = [];
  const talk = await mend([], seats({ [MAKE]: ['Done.'], [DIR]: [
    no('The logo is still low.'), yes('Both are right now.')] }), remade);
  assert.deepEqual(remade, [['The title is cut.'],
    ['The logo is still low.']]);
  assert.equal(talk.turns.at(-1).text, 'Both are right now.');
});

test('silence is asked twice, then the run stops and nothing closes',
  async () => {
    const asked = [];
    const talks = jobTalks();
    await assert.rejects(mend(talks, seats({ [MAKE]: ['Done.'],
      [DIR]: [''] }, asked)), /settled nor open|confirmation/);
    assert.equal(asked.filter((a) => a === DIR).length, 2);
    assert.notEqual(talks[0].state, 'confirmed');
  });

test('one silence, then words: the words are filed', async () => {
  const talk = await mend([], seats({ [MAKE]: ['', 'I widened it.'],
    [DIR]: [yes('It reads.')] }));
  assert.equal(spoke(talk)[0].text, 'I widened it.');
});

test('a mended point closes with the director\'s own words', async () => {
  const got = pointsOf(['a', 'b'], ['b'], { a: 'The ring is whole.' });
  assert.equal(got[0].answer, 'The ring is whole.');
  assert.equal(got[1].answer, undefined);
});

test('a held fault already mended closes only on the director\'s yes',
  async () => {
    const remade = [];
    let looks = 0;
    const points = await clearCarried(['clipped'], { id: 'J/held',
      talks: jobTalks(), save: () => {}, look: async () => [],
      remake: async (l) => { remade.push(l); looks += 1; },
      up: seats({ [MAKE]: ['I moved it.'], [DIR]: [
        no('It is still clipped.'), yes('Whole now.')] }) });
    assert.equal(looks, 1, 'the no went back to the maker');
    assert.equal(points[0].answer, 'Whole now.');
  });

const PNG = Buffer.from('89504e470d0a1a0a', 'hex');

/** The place way, the age reading taking `people[n]` for take n. */
async function place(people, judge,
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'place-')), stands = false) {
  const asked = [];
  let take = 0;
  const model = fakeModel({});
  const door = falDoor({ job: 'INT-place', dir, check: {},
    media: { makeUpload: (_k, l) => ({ label: l }),
      planFalEndpoint: () => ({}) },
    config: config(false), premake: openGate(),
    look: async () => (people[take - 1] === 'unreadable'
      ? { ok: false, youngest: null }
      : { ok: true, youngest: people[take - 1] ? 40 : 'nobody' }),
    small: async () => ({ text: '{"people":false,"under21":false}' }),
    ask: async (c) => {
      asked.push(c);
      if (c.step !== 'talk') {
        return model({ ...c, segments: [...String(c.carried).matchAll(
          /## segment (\S+)/g)].map((m) => ({ id: m[1] })) });
      }
      if (c.task.startsWith(TALK_FORM.rule)) {
        return { text: ruled('No person.', stands) };
      }
      if (c.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
      // the two seats: flat light is taste, anything else is hard
      const lift = lifting(c.task, { 'Flat light': 'light' });
      if (lift) return { text: lift };
      return { text: c.task.includes('"settled"') ? judge(c)
        : 'I took them out.' };
    },
    run: async () => (take += 1, { ok: true, cost: 1,
      files: [Buffer.concat([PNG, Buffer.from([take])])] }) });
  let error = null;
  const shot = await door.edit({ prompt: 'a shop shelf', ratio: '4:5',
      piece: 'p1 cover',
    people: false, refs: [] }).catch((e) => { error = e; });
  const talks = storeOf(dir).talks;
  return { talks, asked, error, dir, shot, bought: take };
}

const shownTo = (got) => got.asked.filter((c) => c.step === 'talk'
  && c.files?.length === 1).length;

test('the judge is shown a take the age reading passed, and no other',
  async () => {
    const got = await place([true, false], () => yes('Nobody is in it.'));
    assert.equal(got.error, null, got.error?.message);
    assert.equal(shownTo(got), 1);
    assert.deepEqual(got.talks, []);
  });

test('the judge\'s no is a talk that only the judge\'s yes ends',
  async () => {
    const said = [no('A hand is at the edge.'), yes('The edge is clean.')];
    const got = await place([false, false], () => said.shift());
    assert.equal(got.error, null, got.error?.message);
    const [talk] = got.talks;
    assert.equal(talk.turns[0].kind, 'event');
    assert.match(talk.turns[1].text, /A hand is at the edge\.$/);
    assert.match(talk.turns.at(-1).text, /The edge is clean\.$/);
    assert.equal(talk.state, 'confirmed');
    assert.equal(got.bought, 2);
  });

/** The stop without the words on how a person releases a take. */
const said = (got) => got.error?.message.split(' No further take')[0];

// a person where none may be is a hard rule: the take is out, unargued
test('a place shot with people twice stops, with no talk and no ruling',
  async () => {
    const got = await place([true, true], () => no('People again.'));
    assert.equal(said(got),
      'The scene asked with nobody in it still shows people.');
    assert.match(got.error.message, /may release one in .*releases\.json/);
    assert.deepEqual(got.talks, []);
    assert.equal(got.bought, 2);
  });

test('two takes in all for one view: a new run never buys again',
  async () => {
    const first = await place([true, true], () => no('People.'));
    const again = await place([true, true], () => no('People.'), first.dir);
    assert.equal(again.bought, 0, 'a take already bought was bought again');
    assert.match(again.error.message, /still shows people/);
  });

test('4k: a ruling words the second take and the stop: two takes',
  async () => {
    const asked = [];
    const no = { believed: false, change: 'waxy skin' };
    const take = async () => ({ bytes: PNG, prompt: 'p' });
    let heard = 0;
    await assert.rejects(shootJudged({ first: take, fresh: take,
      faceless: take, judge: async () => no,
      change: async (_, words) => (asked.push(words), take()),
      heard: async () => ((heard += 1) === 1 ? 'Hands only.' : undefined),
    }), /ruled: Hands only\./);
    assert.equal(asked[0], 'Hands only.');
    assert.equal(heard, 2, 'no take was added');
  });

test('a film held on its people says what was ruled', async () => {
  const file = path.join(os.tmpdir(), `ruled-${process.pid}.mp4`);
  fs.writeFileSync(file, 'take');
  const got = await shotsLookMade([{ id: 's1', file, seconds: 5 }], {
    looksReal: async () => ({ believed: false, change: 'waxy skin' }),
    talk: { heard: async () => 'Use no person.', problems: () => [] } });
  fs.rmSync(file);
  assert.match(got, /ruled: Use no person\./);
});

test('the director confirms a picture only with it in front of them',
  async () => {
    const shown = [];
    const ctx = { order: { job: 'INT-look' }, spent: { usd: 0, calls: 0 },
      loop: { models: { review: 'claude-opus-5-6' } },
      cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'look-')),
      jobsRoot: fs.mkdtempSync(path.join(os.tmpdir(), 'look-job-')),
      log: () => {}, ask: async (c) => {
        shown.push(c.files?.length ?? 0);
        return { text: yes('It reads.'), costUsd: 0, model: c.model };
      } };
    const matter = { asker: DIR, channel: 'app-look', turns: [],
      question: 'The title is cut.' };
    await assert.rejects(lookSeats(ctx).reread(matter), /no picture/);
    await assert.rejects(lookSeats(ctx, async () => []).reread(matter),
      /no picture/);
    assert.deepEqual(shown, []);
    const up = lookSeats(ctx, async () => [{ name: 's.jpg', bytes: PNG }]);
    assert.equal((await up.reread(matter)).settled, true);
    assert.deepEqual(shown, [1]);
  });

test('a silent judge stops the place shot after two asks', async () => {
  const got = await place([false, false], () => '');
  assert.match(got.error.message, /neither settled nor open/);
  assert.equal(got.asked.filter((c) => c.step === 'talk').length, 2);
});

test('a judge\'s no on the last take goes to the manager, no third take',
  async () => {
    const got = await place([false, true], () => no('A hand at the edge.'));
    const { id } = got.talks[0];
    const why = `Talk ${id} is held: talk ${id}: quality-reviewer with `
      + 'generation-specialist is ruled and not acted on: the ruling is "No '
      + 'person.". the judge did not confirm the scene; ruled: No person.';
    assert.equal(said(got), why);
    assert.deepEqual(openRows(path.join(got.dir, 'order.json'))
      .map((r) => r.why), [why]);
    assert.equal(got.talks[0].state, 'confirmed');
    assert.equal(got.bought, 2);
    const again = await place([false, true], () => no('x'), got.dir);
    assert.equal(again.error.message, got.error.message);
    assert.equal(again.bought, 0);
    assert.equal(shownTo(again), 0, 'the judge was asked again');
  });

test('heard gives the manager\'s ruling back to whoever makes the take',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'heard-'));
    const talk = peopleTalks({ job: 'J-h', dir, ask: async (c) => ({ text:
      c.task.startsWith(TALK_FORM.rule) ? ruled('Show hands only.', false)
        : c.task.startsWith(TALK_FORM.have) ? had('I have it.') : 'No.' }) });
    const got = [];
    for (let n = 1; n <= 3; n += 1) {
      got.push(await talk.heard({ key: 'k', bytes: `${n}`,
        verdict: { believed: false, words: `Tell ${n}.` } }));
    }
    assert.deepEqual(got.map((x) => x && wordsOf(x)),
      [undefined, undefined, 'Show hands only.']);
  });

test('the film judge\'s turn is the judge\'s own, never the adults line',
  async () => {
    const got = await looksRealDoor({ model: 'm',
      watch: async () => ({ youngest: 19, seen: ['a face'] }),
      ask: async () => ({ text: JSON.stringify({ believed: true, tells: [],
        change: 'The face reads as very young.' }) }) })('shot.mp4');
    assert.equal(got.words, 'The face reads as very young.');
    assert.equal(got.believed, false);
  });

test('an age answer nobody can read: the take is not used', async () => {
  const got = await place(['unreadable', 'unreadable'], () => yes('Fine.'));
  assert.match(got.error.message, /may show someone under age/);
  assert.equal(shownTo(got), 0);
  assert.deepEqual(got.talks, []);
});

test('a judge with no words for a refusal is asked twice, then it stops',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mute-'));
    let asked = 0;
    const talk = peopleTalks({ job: 'J-m', dir,
      ask: async () => (asked += 1, { text: '' }) });
    await assert.rejects(talk.heard({ key: 'k', bytes: 'b',
      verdict: { believed: false } }), /gave no words/);
    assert.equal(asked, 2);
  });

const taste = (words) => JSON.stringify({ settled: false, words,
  taste: true });

test('a no of taste on both takes: the manager may let one stand',
  async () => {
    const got = await place([false, false], () => taste('Flat light.'),
      undefined, true);
    assert.equal(got.error, null, got.error?.message);
    assert.equal(got.shot.bytes.at(-1), 2, 'the later take serves');
    assert.equal(got.talks[0].work.refusal, 'taste');
    assert.equal(got.talks[0].state, 'confirmed');
    assert.equal(got.bought, 2);
  });

test('a no that is not of taste is never lifted by a ruling', async () => {
  const got = await place([false, false], () => no('A hand at the edge.'),
    undefined, true);
  assert.match(got.error?.message ?? '', /is ruled "stands", not lifted/);
  assert.equal(got.talks[0].work.refusal, 'hard');
  const rows = openRows(path.join(got.dir, 'order.json'));
  assert.deepEqual(rows.map((x) => x.talk), [got.talks[0].id]);
});

test('a take refused for taste serves when the other shows a person',
  async () => {
    const got = await place([false, true], () => taste('Flat light.'),
      undefined, true);
    assert.equal(got.error, null, got.error?.message);
    assert.equal(got.shot.bytes.at(-1), 1);
  });
