// The generated film of a reel or a story (LEDGER 4vy, soc-film): what
// is refused in words before any call, and what the maker of the film
// does with its doors: animatic first, one voice made once and fitted,
// a silent shot starting from the last frame of the shot before, the
// spoken shot dubbed and re-timed on ask, the measures recorded
// (a measure that cannot run says so). Fake doors; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { filmRefusal, fitSeconds, planShots, priceOf, shotPrompt }
  from './lib/social-genfilm-plan.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { checkText } from './lib/social-film.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gf-'));
const names = (log) => log.map((l) => l.name);

test('a good ask is not refused', () => {
  assert.deepEqual(filmRefusal(SPOKEN), []);
  assert.deepEqual(filmRefusal({ shots: [{ scene: 'Loaves on a tray',
    seconds: 3 }] }), []);
});
test('what cannot be made is refused in words, free', () => {
  const bad = (f) => filmRefusal(f).join(' | ');
  assert.match(bad(null), /film. is/);
  assert.match(bad({ shots: [] }), /at least one shot/);
  assert.match(bad({ shots: [{ scene: 'a', seconds: 4, line: 'x' }] }),
    /needs `speaker`/);
  assert.match(bad({ ...SPOKEN, shots: [{ scene: 'a', seconds: 4,
    line: 'one' }, { scene: 'b', line: 'two' }] }), /one spoken line/);
  assert.match(bad({ ...SPOKEN, speaker: { ...SPOKEN.speaker, voice: {
    id: 'v', language: 'fr' } } }), /language "en" or "ar"/);
  assert.match(bad({ ...SPOKEN, shots: [{ scene: 'a', seconds: 4,
    line: 'نخبز لكم' }] }), /Arabic but the speaker's voice is English/);
  assert.match(bad({ shots: [{ scene: 'a', seconds: 20 }] }),
    /seconds are 2 to 8/);
  assert.match(bad({ shots: [{ scene: 'a' }] }), /names its seconds/);
  assert.match(bad({ shots: Array(8).fill(0).map(() => ({ scene: 'a',
    seconds: 8 })) }), /64 s at the longest/);
  assert.match(bad({ ...SPOKEN, speaker: { ...SPOKEN.speaker, look:
    'Sheikh Hamdan on a balcony' } }), /real person/);
  assert.match(bad({ ...SPOKEN, dub: 'en' }), /another language/);
  assert.match(bad({ shots: [{ scene: 'a', seconds: 4 }], dub: 'ar' }),
    /only a spoken shot can be dubbed/);
});
test('the plan: the first silent shot from the plate, a later one '
  + 'from the last frame, a spoken one from the speaker', () => {
  const p = planShots(SPOKEN);
  assert.deepEqual(p.shots.map((s) => [s.start, s.fn]), [
    ['speaker', 'reference-to-video'], ['last-frame', 'image-to-video']]);
  const q = planShots({ shots: [{ scene: 'a', seconds: 3 },
    { scene: 'b', seconds: 3 }] });
  assert.deepEqual(q.shots.map((s) => s.start), ['plate', 'last-frame']);
  assert.equal(p.total, 7);
});
test('a spoken shot is fitted to its voice and held to the model', () => {
  assert.equal(fitSeconds(3.2), 4);
  assert.equal(fitSeconds(3.2, 6), 6);
  assert.equal(fitSeconds(1, 0), 2);
  assert.equal(fitSeconds(20), 8);
  assert.ok(priceOf(planShots(SPOKEN), { chars: 38 }) > 7 * 50_000);
  assert.match(shotPrompt(planShots(SPOKEN).shots[0], 'A woman.'),
    /Image 1 is the speaker/);
});

test('the film is made in order: previs, speaker, voice, shots, '
  + 'join, measures', async () => {
  const log = []; const dir = tmp();
  const r = await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from(
    'plate'), id: 'p2', dir, d: fakePorts(log) });
  assert.equal(r.error, undefined);
  assert.deepEqual(names(log), ['animatic', 'portrait', 'faces',
    'speech', 'seconds', 'shot', 'lastFrame', 'shot', 'lastFrame', 'join',
    'probe', 'sync', 'face']);
  assert.equal(r.file, 'p2.mp4');
  assert.equal(r.route, 'generated');
  assert.equal(r.animatic, 'p2-animatic.mp4');
  assert.deepEqual(r.voice, { id: 'v-en-1', language: 'en',
    seconds: 3.2, file: 'p2-voice.mp3' });
  assert.equal(r.shots[0].seconds, 4);
  assert.deepEqual(r.checks.sync, { verdict: 'pass', reason:
    'within the working limits' });
  assert.ok(r.spendUsd > 0.3);
  for (const f of ['p2.mp4', 'p2-animatic.mp4', 'p2-voice.mp3',
    'p2-speaker.png', 'p2-s1.mp4', 'p2-s2.mp4']) {
    assert.ok(fs.existsSync(path.join(dir, f)), f);
  }
});
test('the silent shot starts from the last frame of the shot before '
  + 'and the spoken one from the speaker and the one voice', async () => {
  const log = []; const dir = tmp();
  await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from('plate'),
    id: 'p2', dir, d: fakePorts(log) });
  const shots = log.filter((l) => l.name === 'shot').map((l) => l.arg);
  assert.equal(shots[0].fn, 'reference-to-video');
  assert.equal(shots[0].refs.length, 1);
  assert.equal(String(shots[0].audio), 'mp3');
  assert.equal(shots[1].fn, 'image-to-video');
  const last = fs.readFileSync(path.join(dir, 'p2-s1-last.png'));
  assert.deepEqual(shots[1].start, last);
  assert.notDeepEqual(shots[1].start, Buffer.from('plate'));
  assert.equal(log.filter((l) => l.name === 'speech').length, 1);
});
test('a film of silent shots starts from the plate and has no voice, '
  + 'no speaker and no measures', async () => {
  const log = []; const dir = tmp();
  const r = await makeGenFilm({ w: { film: { shots: [{ scene: 'a tray',
    seconds: 3 }, { scene: 'loaves', seconds: 3 }] } },
  plate: Buffer.from('plate'), id: 'p4', dir, d: fakePorts(log) });
  assert.deepEqual(names(log), ['animatic', 'shot', 'lastFrame', 'shot',
    'lastFrame', 'join', 'probe']);
  assert.deepEqual(log.find((l) => l.name === 'shot').arg.start,
    Buffer.from('plate'));
  assert.equal(r.voice, undefined);
  assert.deepEqual(r.checks, {});
});
test('a dub is asked after the shots and before the join', async () => {
  const log = []; const dir = tmp();
  const r = await makeGenFilm({ w: { film: { ...SPOKEN, dub: 'ar' } },
    plate: Buffer.from('plate'), id: 'p2', dir, d: fakePorts(log) });
  const n = names(log);
  assert.ok(n.indexOf('dubRelip') > n.lastIndexOf('shot'));
  assert.ok(n.indexOf('dubRelip') < n.indexOf('join'));
  const dub = log.find((l) => l.name === 'dubRelip').arg;
  assert.equal(dub.language, 'ar');
  assert.equal(dub.sourceLanguage, 'en');
  assert.equal(r.dub.language, 'ar');
  assert.ok(log.find((l) => l.name === 'join').files[0]
    .endsWith('p2-s1-ar.mp4'));
});
test('a measure that cannot run says so; the film is still kept',
  async () => {
    const log = []; const dir = tmp();
    const r = await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from(
      'plate'), id: 'p2', dir, d: fakePorts(log, { fail: 'sync' }) });
    assert.equal(r.error, undefined);
    assert.equal(r.checks.sync.verdict, 'not run');
    assert.match(r.checks.sync.reason, /sync failed/);
    assert.match(checkText(r), /mouth against sound: not run/);
    assert.match(checkText(r), /face against the speaker picture: pass/);
  });
test('a door that fails gives the reason and no film record', async () => {
  const r = await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from(
    'plate'), id: 'p2', dir: tmp(), d: fakePorts([], { fail: 'shot' }) });
  assert.match(r.error, /shot failed/);
  assert.equal(r.file, undefined);
});
test('an ask the plan refuses makes no call at all', async () => {
  const log = [];
  const r = await makeGenFilm({ w: { film: { shots: [] } },
    plate: Buffer.from('p'), id: 'p2', dir: tmp(), d: fakePorts(log) });
  assert.match(r.error, /at least one shot/);
  assert.deepEqual(log, []);
});
