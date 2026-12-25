import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { judgeTalk, ruledStop } from './lib/judge-talk.mjs';
import { mediaTalk, reviewTalkFault } from './lib/media-talk.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

test('a ruling to stop is not undone by judging again', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-ruling-'));
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    role: 'creative-director', maker: 'film-editor', media: ['a.png'] };
  const say = async (_agent, { task }) => (task.includes('"stands"')
    ? ruled('It goes to our team.', false) : had('I have it.'));
  const run = (returned) => mediaTalk({ a, returned, say,
    text: `Judged.\nVerdict: ${returned ? 'returned' : 'pass'}` });
  let got;
  for (let i = 0; i < 6 && !got?.line.includes(" stopped"); i += 1) {
    got = await run(true);
  }
  assert.match(reviewTalkFault(got.line), /stops the work/);
  // no new take can be shown to meet it: held, never recorded as acted
  assert.ok(!got.talk.acted);
  const after = await run(false);
  assert.match(reviewTalkFault(after.line), /stops the work/);
});

test('a changed take meets the ruling once the asker says so', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-take-'));
  const media = path.join(dir, 'a.png');
  fs.writeFileSync(media, 'take one');
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    role: 'creative-director', maker: 'film-editor', media: [media] };
  let accepts = false;
  const say = async (_agent, { task }) => {
    if (task.includes('"stands"')) return ruled('Show the shopfront.', false);
    if (task.includes('"settled"')) {
      return JSON.stringify({ settled: accepts, words: 'I have looked.' });
    }
    return had('I have it.');
  };
  const run = () => mediaTalk({ a, returned: true, say,
    text: 'Judged.\nVerdict: returned' });
  let got;
  for (let i = 0; i < 6 && !got?.line.includes(' stopped'); i += 1) {
    got = await run();
  }
  assert.ok(!(await run()).talk.acted, 'the same file closes nothing');
  fs.writeFileSync(media, 'take two');
  assert.match((await run()).line, / stopped/);
  accepts = true;
  fs.writeFileSync(media, 'take three');
  got = await run();
  assert.ok(got.talk.acted);
  assert.equal(reviewTalkFault(got.line), '');
  assert.ok(got.talk.turns.some((x) => x.text === 'I have looked.'));
});

/** A media review ruled to be redone, its asker accepting every take;
 * `onYes` runs as the asker says so. */
async function ruledMedia(t, onYes = () => {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-yes-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const media = path.join(dir, 'a.png');
  fs.writeFileSync(media, 'take one');
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    role: 'creative-director', maker: 'film-editor', media: [media] };
  const file = path.join(dir, 'INT-r-s.talks.json');
  const say = async (_agent, { task }) => {
    if (task.includes('"stands"')) return ruled('Show the shop.', false);
    if (!task.includes('"settled"')) return had('I have it.');
    onYes(file);
    return JSON.stringify({ settled: true, words: 'I have looked.' });
  };
  const run = () => mediaTalk({ a, returned: true, say,
    text: 'Judged.\nVerdict: returned' });
  let got;
  for (let i = 0; i < 6 && !got?.line.includes(' stopped'); i += 1) {
    got = await run();
  }
  return { run, media, file };
}

test('the same file is not met, whatever the asker would say', async (t) => {
  const { run } = await ruledMedia(t);
  assert.ok(!(await run()).talk.acted);
});

test('a run that dies on an accepted take still closes it', async (t) => {
  let kept;
  const { run, media, file } = await ruledMedia(t, (talks) => {
    if (kept) return;
    kept = fs.readFileSync(talks);
    fs.rmSync(talks);
    fs.mkdirSync(talks);
  });
  fs.writeFileSync(media, 'take two');
  await assert.rejects(run(), /EISDIR|directory/);
  fs.rmdirSync(file);
  fs.writeFileSync(file, kept);
  assert.ok((await run()).talk.acted);
});

test('no judged channel opens a new talk over a ruling to stop', async () => {
  const talks = [];
  // as upSeats gives them with no rework: the ruling is held
  const up = { act: async () => null,
    rule: async () => ruled('It goes to our team.', false),
    have: async () => had('I have it.') };
  const run = (settled) => judgeTalk(talks, { base: 'INT-r/module/x',
    channel: 'module-review', opener: 'quality-reviewer',
    answerer: 'web-developer', about: 'the module', answer: 'code', up,
    remake: async () => {},
    look: async () => ({ settled, words: settled ? 'passed' : 'faulted' }) });
  assert.ok(ruledStop(await run(false)));
  assert.ok(ruledStop(await run(true)));
  assert.equal(talks.length, 1);
});
