// Work made on a ruling is kept until the one who must check it has read
// it: never thrown away unread, never made a second time. Silence costs
// the maker no try; the asker is asked about that one work when due, and
// after four silences the manager reads it in their place.
import 'tsx';
import './lib/open-hold-for-tests.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { previewTalk } from './lib/preview-talk.mjs';
import { studyReport } from './lib/study-talk.mjs';
import { main } from './media-review.mjs';
import { questionDecided, workDecided } from './lib/ruling-model.mjs';

const RULING = 'Show the cup on its own.';
const SILENT = '{}';
const YES = '{"settled":true,"words":"That is what I asked."}';
const room = (name) => fs.mkdtempSync(path.join(os.tmpdir(), name));
const filed = (file) => {
  const got = JSON.parse(fs.readFileSync(file, 'utf8'));
  return (got.talks ?? got)[0];
};
const rulings = (t) => t.turns.filter((x) => x.kind === 'ruling').length;
const clock = (tc) => {
  tc.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  return (min = 361) => tc.mock.timers.tick(min * 60_000);
};
// what the manager's decision in hand is taken on, as the model door gets it
const decidedOn = () => {
  const work = workDecided();
  return [work?.text ?? String(work), ...(work?.files ?? [])
    .map((f) => (typeof f === 'string' ? fs.readFileSync(f, 'utf8')
      : String(f.bytes)))].join('\n');
};
// true where the manager is asked to read in the asker's place
const readsInPlace = () => /Read it in their place/
  .test(questionDecided() ?? '');
const swallow = (p) => p.catch((e) => {
  if (e.name !== 'TalkHeld') throw e;
});

/** A preview whose remakes are spent; `w.says` is the judge's word. */
async function preview() {
  const dir = room('kept-preview-');
  const w = { says: SILENT, stands: true, writes: 0, checks: [], manager: [] };
  const ask = async (q) => {
    const t = `${q.system}${q.task}`;
    if (/"confirmed"/.test(t)) return { text: had('I have it.') };
    if (/"stands"/.test(t)) {
      w.manager.push(decidedOn());
      // asked to read in the judge's place: yes
      return { text: readsInPlace() ? ruled('It does.', w.stands)
        : ruled(RULING, false) };
    }
    if (/"settled"/.test(q.task)) {
      w.checks.push(q.task);
      return { text: w.says };
    }
    if (!q.task.includes('which you follow')) return { text: 'I hold to it.' };
    w.writes += 1;
    return { text: 'A cup alone on a table.' };
  };
  // each run is a new process: nothing is held but what is on file
  const open = () => previewTalk({ dir, job: 'INT-x', concept: 'a', ask });
  const first = open();
  for (let round = 1; round <= 4; round += 1) {
    await first.heard({ bytes: Buffer.from(`p${round}`), round,
      passed: false, plain: ['cut off'], judged: 'The hand is cut off.',
      prompt: 'A hand holding a cup.' });
  }
  w.run = () => swallow(open().giveUp());
  w.talk = () => filed(path.join(dir, 'talks.json'));
  await w.run();
  return w;
}

test('preview: the words wait unread and are not written again',
  async (tc) => {
    const later = clock(tc);
    const w = await preview();
    await w.run();
    assert.deepEqual([w.writes, w.checks.length], [1, 1]);
    later(11);
    w.says = YES;
    await w.run();
    assert.deepEqual([w.writes, w.checks.length], [1, 2]);
    assert.match(w.checks[1], /A cup alone on a table\./);
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
  });

/** The manager's yes or no stands as the asker's: filed once in its own
 * name, with no second ruling. A yes applies the work. */
function readInPlace(talk, yes = true) {
  assert.equal(rulings(talk), 1, JSON.stringify(talk.turns));
  assert.deepEqual(talk.turns.filter((x) => x.takes)
    .map((x) => [x.by, x.kind, x.refusal]),
  [[talk.ruler, yes ? 'confirm' : 'again', yes ? undefined : true]]);
  assert.equal(Boolean(talk.acted), yes);
}

test('preview: after four silences the manager reads the words',
  async (tc) => {
    const later = clock(tc);
    const w = await preview();
    for (let n = 0; n < 3; n += 1) { later(); await w.run(); }
    const before = w.manager.length;
    later();
    await w.run();
    assert.equal(w.writes, 1);
    readInPlace(w.talk());
    assert.ok(w.manager.slice(before)
      .some((x) => x.includes('A cup alone on a table.')));
  });

test('preview: the manager\'s no stands as the asker\'s', async (tc) => {
  const later = clock(tc);
  const w = await preview();
  for (let n = 0; n < 3; n += 1) { later(); await w.run(); }
  later();
  w.stands = false;
  await w.run();
  readInPlace(w.talk(), false);
});

/** A study whose first sheets are refused and ruled on. */
function study() {
  const dir = room('kept-study-');
  const w = { says: SILENT, stands: true, watched: [], checks: [],
    manager: [] };
  const sheets = async (why) => {
    w.watched.push(why);
    const seen = why?.includes('Look at') ? 'for the ruling' : why && 'again';
    return [{ title: 'Reel 1', text: `watch ${seen || 'first'}` }];
  };
  const claude = async ({ task }) => {
    if (task.includes('you have this ruling')) {
      return { text: had('I have it.') };
    }
    if (task.includes('did not agree') || task.includes('"stands"')) {
      w.manager.push(decidedOn());
      return { text: readsInPlace() ? ruled('It does.', w.stands)
        : ruled('Look at the hook.', false) };
    }
    if (task.includes('The ruling on the reel sheets')) {
      w.checks.push(task);
      return { text: w.says === YES ? `The report.\nSHEETS: ${YES}`
        : 'A draft with no verdict.' };
    }
    return { text: 'Draft.\nSHEETS: {"settled":false,"words":"Hook?"}' };
  };
  w.run = () => swallow(studyReport({ dir, stills: [], claude, sheets,
    task: (parts) => `report on ${parts.map((p) => p.text)}` }));
  w.talk = () => filed(path.join(dir, 'talks.json'));
  w.bought = () => w.watched.filter((x) => x?.includes('Look at')).length;
  return w;
}

test('study: the new sheets wait unread and are not watched again',
  async (tc) => {
    const later = clock(tc);
    const w = study();
    await w.run();
    await w.run();
    assert.deepEqual([w.bought(), w.checks.length], [1, 1]);
    later(11);
    w.says = YES;
    const got = await w.run();
    assert.deepEqual([w.bought(), w.checks.length], [1, 2]);
    assert.match(w.checks[1], /watch for the ruling/);
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
    assert.match(got.text, /^The report\./);
  });

test('study: after four silences the manager reads the new sheets',
  async (tc) => {
    const later = clock(tc);
    const w = study();
    for (let n = 0; n < 4; n += 1) { await w.run(); later(); }
    const before = w.manager.length;
    await w.run();
    assert.equal(w.bought(), 1);
    readInPlace(w.talk());
    assert.ok(w.manager.slice(before)
      .some((x) => x.includes('watch for the ruling')));
  });

test('study: the manager\'s no stands as the asker\'s', async (tc) => {
  const later = clock(tc);
  const w = study();
  for (let n = 0; n < 4; n += 1) { await w.run(); later(); }
  w.stands = false;
  await w.run();
  readInPlace(w.talk(), false);
});

/** A media review ruled "does not stand", its next take handed in. */
async function media() {
  const dir = room('kept-media-');
  process.env.MF_JOBS_ROOT = dir;
  process.env.MF_SPEND_ROOT = path.join(dir, 'spend');
  const at = (n, body) => {
    const f = path.join(dir, n);
    if (body !== undefined) fs.writeFileSync(f, body);
    return f;
  };
  const w = { says: '{"settled":false,"words":"Still drags."}', checks: 0,
    ruled: false, stands: true,
    manager: [] };
  const ask = async (q) => {
    const say = (text) => ({ text, costUsd: 0, model: 'claude-opus-5-6',
      units: { tokensIn: 1, tokensOut: 1 } });
    if (q.task.includes('"stands"')) {
      w.manager.push(decidedOn());
      return say(readsInPlace() ? ruled('It does.', w.stands)
        : ruled('Recut it.', false));
    }
    if (q.task.includes('this ruling')) {
      w.ruled = true;
      return say(had('I have it.'));
    }
    if (q.task.includes('--- the new take')) {
      w.checks += 1;
      return say(w.says);
    }
    if (q.files && !q.task.includes('Confirm or not')) {
      return say('The cut drags.\nVerdict: returned');
    }
    return say('{"settled":false,"words":"Still drags."}');
  };
  const argv = ['--role', 'creative-director', '--maker', 'film-editor',
    '--task', at('task.md', 'Judge the pictures.'), '--out',
    at('review.md'), '--job', 'J1', '--order',
    at('order.json', '{"jobNumber":"J1"}'), '--step', 'pictures',
    '--piece', 'p1', '--media', at('a.png', 'take one')];
  w.run = async () => {
    await swallow(main(argv, { ask }));
    process.exitCode = 0;
  };
  for (let i = 0; i < 6 && !w.ruled; i += 1) {
    at('a.png', `take ${i}`);
    await w.run();
  }
  assert.ok(w.ruled, 'no ruling');
  w.talk = () => filed(at('J1-pictures.talks.json'));
  w.says = SILENT;
  at('a.png', 'the next take');
  w.checks = 0;
  return w;
}

test('media: a silent asker is asked again about the same take',
  async (tc) => {
    const later = clock(tc);
    const w = await media();
    await w.run();
    await w.run();
    assert.equal(w.checks, 1);
    assert.ok(!w.talk().turns.some((x) => /No further take/.test(x.text)),
      'silence cost the maker a take');
    later(11);
    w.says = YES;
    await w.run();
    assert.equal(w.checks, 2);
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
  });

test('media: after four silences the manager reads the same take',
  async (tc) => {
    const later = clock(tc);
    const w = await media();
    for (let n = 0; n < 4; n += 1) { await w.run(); later(); }
    const before = w.manager.length;
    await w.run();
    readInPlace(w.talk());
    assert.ok(w.manager.slice(before)
      .some((x) => x.includes('the next take')));
  });

test('media: the manager\'s no stands as the asker\'s', async (tc) => {
  const later = clock(tc);
  const w = await media();
  for (let n = 0; n < 4; n += 1) { await w.run(); later(); }
  w.stands = false;
  await w.run();
  readInPlace(w.talk(), false);
});
