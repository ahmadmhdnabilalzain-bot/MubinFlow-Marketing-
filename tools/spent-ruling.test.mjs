// When the tries are spent the talk does not stay open: the manager rules,
// both sides confirm, and the work goes on or stops by that ruling
// (lettering, casting views).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import 'tsx';
import { upSeats } from './lib/judge-talk.mjs';
import { options } from './lib/lettering-draw.mjs';
import { letterName } from './lib/lettering-pick.mjs';
import { had, ruled, lifting, jobTalks } from './lib/had-testkit.mjs';
import { peopleTalks } from './lib/people-talk.mjs';

const put = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
};

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'spent-'));
const whole = (t, proceed) => {
  assert.equal(t.state, 'confirmed');
  const kinds = t.turns.map((x) => x.kind);
  assert.equal(kinds.filter((k) => k === 'ruling').length, 1);
  assert.equal(kinds.filter((k) => k === 'confirm').length, 2);
  assert.match(t.turns.find((x) => x.kind === 'ruling').text,
    /My ruling/);
  assert.equal(t.stands, proceed);
};
const says = (proceed) => (q) => ({ model: 'm', costUsd: 0,
  text: lifting(q.task) ?? (q.task.includes('"stands"')
    ? ruled('My ruling.', proceed)
    : q.task.includes('the ruling') ? had('I have it.')
      : '{"verdict":"differs","note":"the headline differs"}') });

const manager = (proceed) => upSeats(async (_, c) =>
  says(proceed)(c).text);
const letter = (talks, proceed) => {
  let n = 0;
  return letterName({ name: 'Zaytoon', face: 'inter', talks,
    up: manager(proceed),
    judge: async () => ({ ok: false, reasons: ['thin'] }),
    // one good drawing, then nothing that is on offer
    ask: async () => {
      n += 1;
      const id = n === 1 ? options('inter', 'Zaytoon')[0].id : 'none';
      return JSON.stringify({ choice: id,
        why: 'it belongs to this name' });
    } });
};

test('lettering: tries spent, the manager decides the drawing', async () => {
  for (const proceed of [true, false]) {
    const talks = jobTalks();
    const got = await letter(talks, proceed);
    assert.equal(got.ok, proceed, JSON.stringify(got.faults));
    whole(talks[0], proceed);
    if (proceed) assert.ok(got.lettering && got.change);
  }
});

test('casting view: takes spent, the manager rules', async () => {
  const dir = tmp();
  const talk = peopleTalks({ job: 'J1', dir, ask: async (q) => ({
    text: q.task.includes('"stands"') ? ruled('Stop this view.', false)
      : had('I have it.') }) });
  await talk.heard({ key: 'view a front', bytes: '1',
    verdict: { believed: false, change: 'hands' } });
  await talk.spent({ key: 'view a front' });
  const [t] = read(path.join(dir, 'people', 'talks.json'));
  assert.equal(t.state, 'confirmed');
  assert.equal(t.turns.filter((x) => x.kind === 'ruling').length, 1);
  // no take is left to act on it: the ruling holds the work
  assert.match(talk.problems(['view a front']).join(),
    /ruled and not acted on/);
});
