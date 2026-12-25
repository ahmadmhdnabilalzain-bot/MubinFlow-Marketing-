import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { judgeTalk, ruledStop } from './lib/judge-talk.mjs';
import { mediaTalk, reviewTalkFault } from './lib/media-talk.mjs';
import { pageTalk } from './lib/page-review-talk.mjs';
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
  const after = await run(false);
  assert.match(reviewTalkFault(after.line), /stops the work/);
});

test('no judged channel opens a new talk over a ruling to stop', async () => {
  const talks = [];
  const up = { rule: async () => ruled('It goes to our team.', false),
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

test('a page talk files no words under a seat that did not say them',
  async () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pg-')),
      'order.json');
    fs.writeFileSync(file, '{"orderId":"p1"}');
    const see = (record) => pageTalk({ file, jobNumber: 'P-1' },
      { record, outcome: 'return', returns: ['the first screen'],
        words: 'The first screen is still weak.' }, async () => ({}));
    await see(1);
    await see(2);
    const [talk] = JSON.parse(fs.readFileSync(file, 'utf8')).talks;
    // only the reviewer speaks: its returns, then its reading of build 2
    const said = talk.turns.filter((x) => x.kind !== 'event');
    assert.deepEqual(said.map((x) => x.by === talk.asker), [true, true]);
    assert.deepEqual(said.map((x) => x.text),
      ['the first screen', 'The first screen is still weak.']);
    assert.ok(talk.turns.some((x) => x.kind === 'event'
      && x.text === 'New [build 2].'));
  });
