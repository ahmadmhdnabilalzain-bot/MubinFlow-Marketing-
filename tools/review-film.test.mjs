// W-REVIEW film: bugs found reading the generated film cold. Fake doors;
// nothing is sent. Each test fails on the code as merged.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { StandInPlate } from './lib/review-film-support.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rvf-'));
const run = async (film, d, extra = {}) => {
  const dir = tmp();
  const r = await makeGenFilm({ w: { film }, plate: StandInPlate, id: 'p1',
    dir, d: { madeRecord: (i) => ({ record: { made: true,
      bytes: i.made.bytes.length } }), ...d }, ...extra });
  return { r, dir };
};

test('a dub whose mouth was not re-timed is not recorded as re-timed',
  async () => {
    const log = [];
    const d = fakePorts(log);
    d.dubRelip = async () => ({ bytes: Buffer.from('dub'), costUsd: 1.4,
      retimed: false, reason: 'relip failed' });
    const { r, dir } = await run({ ...SPOKEN, dub: 'ar',
      speaker: { ...SPOKEN.speaker } }, d);
    assert.equal(r.error, undefined);
    assert.equal(r.records?.error, undefined);
    assert.equal(r.dub.retimed, false);
    const rec = JSON.parse(fs.readFileSync(path.join(dir,
      'p1-s1-ar.record.json'), 'utf8'));
    assert.ok(!rec.edits.some((e) => /re-timed/.test(e)
      && !/not re-timed/.test(e)), JSON.stringify(rec.edits));
  });

test('no cap stops a film whose voice runs long: it is made and its '
  + 'spend recorded (4ys)', async () => {
  const log = [];
  const d = fakePorts(log, { voiceSeconds: 8, cap: 0.5 });
  const { r } = await run(SPOKEN, d);
  assert.equal(r.error, undefined, r.error);
  assert.ok(log.some((l) => l.name === 'shot'));
  assert.ok(r.spendUsd > 0.5, `spendUsd ${r.spendUsd}`);
});

test('a music bed that was paid for but could not be laid still counts '
  + 'in the spend', async () => {
  const d = fakePorts([]);
  d.music = async () => ({ bytes: Buffer.from('mp3'), costUsd: 0.3 });
  d.mix = async () => { throw new Error('mix failed'); };
  const { r } = await run({ ...SPOKEN, score: { prompt: 'Calm oud' } }, d);
  assert.equal(r.finish.score.verdict, 'not run');
  assert.equal(r.finish.score.costUsd, 0.3);
  assert.ok(r.spendUsd >= 0.3, `spendUsd ${r.spendUsd}`);
});

test('a second take refused (cap or fal) keeps the first take and the '
  + 'film, and says so', async () => {
  const log = [];
  const p = fakePorts(log);
  let n = 0;
  const d = { ...p, ladder: () => ({ step: 'rewrite-one-thing' }),
    shot: async (a) => { n += 1; if (n === 2) throw new Error('over the '
      + 'order cap'); return p.shot(a); },
    face: async () => ({ verdict: 'fail' }) };
  const { r } = await run({ ...SPOKEN, retry: true }, d);
  assert.equal(r.error, undefined, r.error);
  const s1 = r.shots.find((s) => s.id === 's1');
  assert.equal(s1.takes.length, 1);
  assert.match(s1.takes[0].stopped, /over the order cap/);
});

test('the pre-check counts retakes and the music bed in the estimate',
  async () => {
    const { estimate } = await import('./lib/social-genfilm-long.mjs');
    const base = estimate(SPOKEN).micros;
    assert.ok(estimate({ ...SPOKEN, retry: true }).micros >= base + 7 * 50_000);
    assert.ok(estimate({ ...SPOKEN, score: { prompt: 'Calm oud' } })
      .micros > base);
  });

test('the proof doors leave no temp folder behind', async () => {
  const { clip, tone } = await import('./lib/genfilm-proof-doors.mjs');
  // a temp folder of its own: other test files make clips at the same time
  const own = tmp();
  const was = process.env.TMPDIR;
  process.env.TMPDIR = own;
  try {
    clip({ secs: 1 }); tone(1);
    assert.deepEqual(fs.readdirSync(own), []);
  } finally {
    if (was === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = was;
  }
});
