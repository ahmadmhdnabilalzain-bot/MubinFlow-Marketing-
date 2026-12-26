import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { judgeTalk, ruledStop } from './lib/judge-talk.mjs';
import { mediaTalk, reviewTalkFault } from './lib/media-talk.mjs';
import { pageTalk } from './lib/page-review-talk.mjs';
import { had, ruled, jobTalks } from './lib/had-testkit.mjs';

test('a ruling to stop is not undone by judging again', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-ruling-'));
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    role: 'creative-director', maker: 'film-editor', media: ['a.png'],
    piece: 'item-1' };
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
    role: 'creative-director', maker: 'film-editor', media: [media],
    piece: 'item-1' };
  let accepts = false;
  const say = async (_agent, { task }) => {
    if (task.includes('"stands"')) return ruled('Show the shopfront.', false);
    if (task.includes('"settled"')) {
      return JSON.stringify({ settled: accepts, words: 'I have looked.' });
    }
    return had('I have it.');
  };
  const run = () => mediaTalk({ a, returned: true, say,
    text: 'Judged.\nFindings: {"findings":[{"finding":"Tight.",'
      + '"kind":"crop"}]}\nVerdict: returned' });
  let got;
  for (let i = 0; i < 6 && !got?.line.includes(' stopped'); i += 1) {
    got = await run();
  }
  assert.ok(!(await run()).talk.acted, 'the same file closes nothing');
  accepts = true;
  fs.writeFileSync(media, 'take two');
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
    role: 'creative-director', maker: 'film-editor', media: [media],
    piece: 'item-1' };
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

test('a no on the changed take holds the ruling for good', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-no-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const media = path.join(dir, 'a.png');
  fs.writeFileSync(media, 'take one');
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    role: 'creative-director', maker: 'film-editor', media: [media],
    piece: 'item-1' };
  let looks = 0;
  const say = async (_agent, { task }) => {
    if (task.includes('"stands"')) return ruled('Show the shop.', false);
    if (!task.includes('"settled"')) return had('I have it.');
    looks += 1;
    return JSON.stringify({ settled: looks > 1, words: 'Looked.' });
  };
  const run = () => mediaTalk({ a, returned: true, say,
    text: 'Judged.\nVerdict: returned' });
  let got;
  for (let i = 0; i < 6 && !got?.line.includes(' stopped'); i += 1) {
    got = await run();
  }
  for (const take of ['take two', 'take three']) {
    fs.writeFileSync(media, take);
    got = await run();
  }
  assert.ok(!got.talk.acted);
  assert.equal(looks, 1, 'nothing more is bought after a no');
  assert.match(reviewTalkFault(got.line), /stops the work/);
});

test('the whole ruling stands in the review for the maker', async (t) => {
  const words = `Show the shop front. ${'Keep the sign in full. '.repeat(9)
  }\nThen the price in dirhams.`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-words-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const media = path.join(dir, 'a.png');
  fs.writeFileSync(media, 'take one');
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    role: 'creative-director', maker: 'film-editor', media: [media],
    piece: 'item-1' };
  const text = `First line of the review.\n${'A note.\n'.repeat(9)
  }Verdict: returned`;
  const asked = [];
  const say = async (_agent, { task }) => {
    if (task.includes('"stands"')) return ruled(words, false);
    if (!task.includes('"settled"')) return had('I have it.');
    asked.push(task);
    return JSON.stringify({ settled: false, words: 'Not yet.' });
  };
  let got;
  for (let i = 0; i < 6 && !got?.line.includes(' stopped'); i += 1) {
    got = await mediaTalk({ a, returned: true, say, text });
  }
  assert.ok(got.line.includes(words), 'the maker reads it whole');
  assert.match(reviewTalkFault(got.line), /stops the work/);
  fs.writeFileSync(media, 'take two');
  await mediaTalk({ a, returned: true, say, text });
  assert.ok(asked.at(-1).includes('First line of the review.'));
});

test('a held ruling: the step refuses, the account manager has a row',
  async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-row-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const media = path.join(dir, 'a.png');
    fs.writeFileSync(media, 'take one');
    const order = path.join(dir, 'order.json');
    fs.writeFileSync(order, '{"approvals":[]}');
    const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's', order,
      role: 'creative-director', maker: 'film-editor', media: [media],
    piece: 'item-1' };
    const say = async (_agent, { task }) => (task.includes('"stands"')
      ? ruled('Show the shop.', false) : had('I have it.'));
    let got;
    for (let i = 0; i < 8; i += 1) {
      got = await mediaTalk({ a, returned: true, say,
        text: 'Judged.\nVerdict: returned' });
    }
    assert.match(reviewTalkFault(got.line), /stops the work/);
    const rows = JSON.parse(fs.readFileSync(order, 'utf8')).approvals;
    assert.deepEqual(rows.map((r) => [r.kind, r.to, r.seat, r.order]),
      [['held', 'account-manager', 'film-editor', 'INT-r']]);
  });

test('the maker gets the whole ruling once and writes the next ask',
  async (t) => {
    const words = `Show the shop front. ${'Keep the sign. '.repeat(9)}`;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-ask-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const media = path.join(dir, 'a.png');
    fs.writeFileSync(media, 'take one');
    const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
      role: 'creative-director', maker: 'film-editor', media: [media],
    piece: 'item-1' };
    const made = [];
    const channels = new Set();
    const say = async (agent, { task, channel }) => {
      channels.add(channel);
      if (task.includes('"stands"')) return ruled(words, false);
      if (task.includes('"settled"')) {
        return '{"settled":false,"words":"Not yet."}';
      }
      if (!task.includes('next take')) return had('I have it.');
      made.push([agent, task]);
      return 'A new take: the shop front, sign in full.';
    };
    let got;
    for (let i = 0; i < 8; i += 1) {
      got = await mediaTalk({ a, returned: true, say,
        text: 'Judged.\nVerdict: returned' });
    }
    assert.equal(made.length, 1);
    assert.equal(made[0][0], 'film-editor');
    assert.ok(made[0][1].includes(words.trim()));
    assert.ok(got.line.includes('A new take: the shop front'));
    assert.ok(!got.talk.acted, 'words are no new take');
    fs.writeFileSync(media, 'take two');
    await mediaTalk({ a, returned: true, say,
      text: 'Judged.\nVerdict: returned' });
    assert.deepEqual([...channels], ['media-review'], 'every call is named');
  });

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
  const talks = jobTalks();
  // as upSeats gives them with no rework: the ruling is held
  const up = { act: async () => null,
    material: () => 'the draft',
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

test('a page talk files no words under a seat that did not say them',
  async () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pg-')),
      'order.json');
    fs.writeFileSync(file, JSON.stringify({ orderId: 'p1', records: [
      { artifact: 'website-build', buildDir: 'site' }] }));
    const built = path.join(path.dirname(file), 'site');
    fs.mkdirSync(built);
    const see = (page) => {
      fs.writeFileSync(path.join(built, 'index.html'), page);
      return pageTalk({ file, jobNumber: 'P-1' }, { outcome: 'return',
        returns: ['the first screen'],
        words: 'The first screen is still weak.' }, async () => ({}));
    };
    await see('one');
    await see('two');
    const [talk] = JSON.parse(fs.readFileSync(file, 'utf8')).talks;
    // only the reviewer speaks: its returns, then its reading of build 2
    const said = talk.turns.filter((x) => x.kind !== 'event');
    assert.deepEqual(said.map((x) => x.by === talk.asker), [true, true]);
    assert.deepEqual(said.map((x) => x.text),
      ['the first screen', 'The first screen is still weak.']);
    assert.ok(talk.turns.some((x) => x.kind === 'event'
      && /^New \[build sha256:[0-9a-f]+\+[0-9a-f]+\]\.$/.test(x.text)));
  });

test('a second ruling on the step is not met by the take it was made on, '
  + 'and gets its own ask', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rev-two-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const media = path.join(dir, 'a.png');
  fs.writeFileSync(media, 'take one');
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    role: 'creative-director', maker: 'film-editor', media: [media],
    piece: 'item-1' };
  let words = 'Show the shop.';
  const say = async (_agent, { task }) => {
    if (task.includes('"stands"')) return ruled(words, false);
    if (task.includes('"settled"')) {
      return JSON.stringify({ settled: true, words: 'I have looked.' });
    }
    if (task.startsWith('The manager ruled')) {
      return `Ask made for: ${task.split('\n')[1]}`;
    }
    return had('I have it.');
  };
  const run = () => mediaTalk({ a, returned: true, say,
    text: 'Judged.\nVerdict: returned' });
  const toRuling = async () => {
    let got;
    for (let i = 0; i < 8 && !got?.line.includes(' stopped'); i += 1) {
      got = await run();
    }
    return got;
  };
  await toRuling();
  fs.writeFileSync(media, 'take two');
  assert.ok((await run()).talk.acted);
  words = 'Take the price off.';
  const first = (await run()).talk.id;
  const second = await toRuling();
  assert.match(second.line, /Ask made for: Take the price off\./);
  assert.doesNotMatch(second.line, /Ask made for: Show the shop/);
  const again = await run();
  assert.ok(!again.talk.acted, `untouched take closed ${first}`);
  assert.match(reviewTalkFault(again.line), /stops the work/);
});
