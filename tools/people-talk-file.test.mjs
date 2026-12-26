// The people talks live on file only: what another hand writes there (a
// release) stands after the next save, and one piece's open talk is not
// closed by another piece that passes.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { had } from './lib/had-testkit.mjs';
import { peopleTalks, storeOf } from './lib/people-talk.mjs';

const no = { believed: false, words: 'The skin is waxy.' };
const yes = { believed: true, words: 'Real.' };

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-file-'));
  const talk = peopleTalks({ job: 'J-9', dir,
    ask: async () => ({ text: had('Real.') }) });
  const file = path.join(dir, 'people', 'talks.json');
  const talks = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const hear = (key, verdict, take) => talk.heard({ key, verdict,
    bytes: Buffer.from(take), carried: null, prompt: 'p' });
  return { talk, file, talks, hear };
}

test('a release written to the file stands after another picture saves, '
  + 'and is seen', async () => {
  const w = order();
  await w.hear('a', no, 'a1');
  const rows = w.talks();
  const [a] = rows;
  a.turns.push({ by: 'account-manager', kind: 'event', text: 'Released.',
    at: '2026-12-26T00:00:00.000Z', released: true });
  fs.writeFileSync(w.file, JSON.stringify(rows));
  await w.hear('b', no, 'b1');
  const kept = w.talks().find((t) => t.id === a.id);
  assert.equal(kept.turns.at(-1).text, 'Released.');
  assert.equal(storeOf(path.dirname(path.dirname(w.file))).talks
    .find((t) => t.id === a.id).turns.at(-1).text, 'Released.');
  assert.equal(w.talks().length, 2);
});

for (const [how, run] of [['one after the other', async (all) => {
  for (const f of all) await f();
}], ['side by side', (all) => Promise.all(all.map((f) => f()))]]) {
  test(`two pieces ${how}: the refused one stays open and refused`,
    async () => {
      const w = order();
      await run([() => w.hear('a', no, 'a1'), () => w.hear('b', yes, 'b1')]);
      const [a] = w.talks().filter((t) => t.turns.some((x) =>
        x.text === no.words));
      assert.notEqual(a.state, 'confirmed');
      assert.equal(w.talk.problems(['a']).length, 1);
      assert.equal(w.talk.problems(['b']).length, 0);
    });
}

test('two pieces refused side by side both stay on file', async () => {
  const w = order();
  await Promise.all([w.hear('a', no, 'a1'), w.hear('b', no, 'b1')]);
  assert.equal(w.talks().length, 2);
  assert.equal(w.talk.problems(['a', 'b']).length, 2);
});

test('a save over a talk that moved since it was read is refused', async () => {
  const w = order();
  await w.hear('a', no, 'a1');
  const dir = path.dirname(path.dirname(w.file));
  const [one, two] = [storeOf(dir), storeOf(dir)];
  const turn = (text) => ({ by: 'x', kind: 'event', text, at: 'a' });
  // a release changes the talk's course: it is not written over
  one.talks[0].turns.push({ ...turn('first'), released: true });
  await one.save();
  two.talks[0].turns.push(turn('second'));
  await assert.rejects(two.save(), /moved since it was read/);
  assert.equal(w.talks()[0].turns.at(-1).text, 'first');
});

test('two readings of one talk side by side: both turns stay', async () => {
  const w = order();
  await Promise.all([w.hear('a', no, 'a1'), w.hear('a', no, 'a2')]);
  assert.equal(w.talks().length, 1);
  const filed = w.talks()[0].turns.filter((t) => /filed/.test(t.text));
  assert.equal(filed.length, 1, JSON.stringify(w.talks()[0].turns
    .map((t) => `${t.kind} ${t.text}`)));
  assert.equal(w.talks()[0].turns.filter((t) => t.text === no.words).length,
    2);
});
