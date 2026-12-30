// No film is watched by Google Flash before the owner's yes, and a test
// run never reaches a paid door. No paid call.
import { withBasis } from './lib/judge-basis-testkit.mjs';
import './lib/gate-testkit.mjs';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { docsDir } from './lib/card-record.mjs';
import { assertStudyWatch, claimAudit, filmWatchHeld, FilmWatchHeld }
  from './lib/film-watch-hold.mjs';
import { auditProblems } from './lib/film-audit.mjs';
import { describeVideo } from './lib/motion-gemini.mjs';
import { falAsk } from './social-study-read.mjs';
import { loopConfig } from './lib/gen-loop-config.mjs';
import { reviewOf } from './lib/picture-judge.mjs';
import { gatedFetch, jobDir, withUsage, writeCap } from './lib/usage.mjs';
import { GEMINI_V1BETA } from './lib/gemini-door.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'watch-'));
const ledger = (item) => {
  const d = temp();
  fs.writeFileSync(path.join(d, 'LEDGER.md'), `${item}\n`);
  return d;
};
const by = (id) => ({ filmWatch: { liftedBy: id } });

test('the repository holds film watching: no yes is on record', () => {
  assert.match(filmWatchHeld(loopConfig()), /no such yes is on record/);
});

test('only a ledger item quoting the owner about Flash lifts it', () => {
  const yes = ledger('- **9zz** Owner: "yes, Flash may watch"');
  assert.equal(filmWatchHeld(by('9zz'), yes), null);
  assert.ok(filmWatchHeld(by('9yy'), yes));
  assert.ok(filmWatchHeld(by('9zz'), ledger('- **9zz** Owner: "allow all"')));
  assert.ok(filmWatchHeld(by('9zz'), ledger('- **9zz** Flash may watch')));
  assert.ok(filmWatchHeld(by(true), yes));
});

const judged = async (deps) => {
  const dir = temp();
  const film = path.join(dir, 'hero.mp4');
  fs.writeFileSync(film, 'not really a film');
  const card = path.join(dir, 'order.json');
  fs.mkdirSync(docsDir(card), { recursive: true });
  const calls = [];
  await reviewOf(withBasis(dir, { job: 'INT-watch' }), 'website-motion',
    { files: [film] }, card, { jobNumber: 'INT-watch', deps: {
      describe: async () => calls.push('describe'),
      ask: async () => { calls.push('ask'); return { text: 'x' }; },
      jobsRoot: dir, ...deps } });
  return calls;
};

test('while held the judge neither watches nor asks', async () => {
  await assert.rejects(judged({}), FilmWatchHeld);
});

test('with the yes on record the note is written, then asked', async () => {
  const calls = await judged({ loop: by('9zz'),
    ledgerRoot: ledger('- **9zz** Owner: "yes, Flash may watch"') });
  assert.deepEqual(calls, ['describe', 'ask']);
});

test('a test run with the real relay is refused before it sends',
  async () => {
    const root = temp();
    writeCap(jobDir(root, 'INT-watch'), 1);
    await assert.rejects(withUsage({ job: 'INT-watch', step: 'motion-notes',
      role: 'film-editor', use: 'video-notes',
        service: 'social-content', root },
    () => gatedFetch(`${GEMINI_V1BETA}/models/gemini-3.8-flash:`
      + 'generateContent', { method: 'POST', body: JSON.stringify({
      contents: [{ parts: [{ text: 'hello' }] }] }) })),
    /a test run may not reach the paid google door/);
  });

test('5au: each study watch is refused before anything is sent', async () => {
  assert.throws(() => assertStudyWatch(), FilmWatchHeld);
  await assert.rejects(falAsk(Buffer.from('v'), 'video/mp4', 'watch',
    { job: 'INT-x', role: 'film-editor', use: 'video-notes',
      service: 'social-content',
      root: temp() }), FilmWatchHeld);
});

test('5au: an audit that skips a shot or runs over a cut is refused', () => {
  const measured = { durationS: 9, cutTimes: [3, 6] };
  const audit = (timeline) => auditProblems({ measured, timeline });
  const shot = (start, end) => ({ start, end });
  assert.deepEqual(audit([shot(0, 3), shot(3, 6), shot(6, 9)]), []);
  assert.match(audit([shot(0, 3), shot(6, 9)]).join(';'),
    /shot 2 \(3-6 s\) has no entry/);
  assert.match(audit([shot(0, 4.5), shot(4.5, 9)]).join(';'),
    /runs over the cut at 3 s/);
});

test('5au: after the yes, one film\'s audit is paid and shown before any '
  + 'other is paid', () => {
  const root = ledger('- **9zz** (2026-12-24) Owner: "yes, Flash may watch '
    + 'the films".\n- **9zy** (2026-12-24) Owner: "i read the first one".');
  fs.mkdirSync(path.join(root, 'org'));
  fs.writeFileSync(path.join(root, 'org', 'film-audits.json'),
    '{ "audits": [] }\n');
  const yes = by('9zz');
  claimAudit('film-one', { cfg: yes, root });
  claimAudit('film-one', { cfg: yes, root });
  assert.throws(() => claimAudit('film-two', { cfg: yes, root }),
    /one film's audit is shown to the owner/);
  // a flag or a made-up id is not the owner's word
  for (const firstShownBy of [true, '1abc', 'yes']) {
    assert.throws(() => claimAudit('film-two', { root, cfg: { filmWatch:
      { liftedBy: '9zz', firstShownBy } } }), FilmWatchHeld);
  }
  claimAudit('film-two', { root, cfg: { filmWatch: { liftedBy: '9zz',
    firstShownBy: '9zy' } } });
});

test('5au: the shared study door refuses before anything is asked',
  async () => {
    const clip = path.join(temp(), 'c.mp4');
    assert.equal(spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i',
      'testsrc=s=64x64:r=24:d=1', '-pix_fmt', 'yuv420p', clip]).status, 0);
    for (const askFn of [undefined, falAsk]) {
      await assert.rejects(describeVideo(clip, { askFn, date:
        '2026-12-24' }), FilmWatchHeld);
    }
  });
