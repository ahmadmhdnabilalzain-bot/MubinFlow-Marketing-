// Voice and dub reach the order (gap-video-voice): a reel's dialogue
// step may name the client's speaker and voice and is then made; the
// voice id is carried to every speaking shot; a dub whose mouth
// re-timing fails keeps the paid dub and says so. Fake doors; nothing
// is sent. The ffmpeg join is real and free.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { makeFilm } from './lib/social-film.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { dialogueFilm, dialogueRefusal } from './lib/social-genfilm-plan.mjs';
import { layDub } from './lib/social-genfilm-ports.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'gvv-'));
const SAY = { line: 'Fresh from the oven at seven, come by.',
  scene: 'She greets the camera at the counter',
  speaker: SPOKEN.speaker };
const render = (dialogue) => ({ render: async ({ id, dir }) => {
  fs.writeFileSync(path.join(dir, `${id}.mp4`), 'reel');
  return { ok: true, film: path.join(dir, `${id}.mp4`),
    sheet: path.join(dir, `${id}-sheet.png`),
    measures: { lengthMs: 5000, framesWritten: 150 }, frames: [0],
    more: { files: [], record: { dialogue: { fit: { seconds: 5,
      voiceSeconds: 3.6 }, planned: false } } },
    dialogue };
} });
const reel = (dialogue) => ({ kind: 'reel', motion: { family: 'f',
  component: 'c', props: {}, dialogue } });
const gen = (log, opt) => (a) => makeGenFilm({ ...a,
  d: fakePorts(log, opt) });

test('a dialogue with a speaker is made through the order', async () => {
  const log = []; const dir = tmp();
  const f = await makeFilm({ w: reel(SAY), plate: Buffer.from('p'),
    id: 'p3', dir, mp: render(SAY), gen: gen(log) });
  const d = f.steps.dialogue;
  assert.equal(d.planned, true);
  assert.equal(d.made.route, 'generated');
  assert.equal(d.made.shots[0].spoken, true);
  assert.equal(d.made.shots[0].voice, 'v-en-1');
  assert.deepEqual(log.filter((l) => l.name === 'speech')
    .map((l) => l.arg.voice), ['v-en-1']);
  assert.ok(f.more.includes('p3-dialogue.mp4'));
});
test('a dialogue with no speaker plans no call, as before', async () => {
  const log = []; const own = { line: SAY.line };
  const f = await makeFilm({ w: reel(own), plate: Buffer.from('p'),
    id: 'p4', dir: tmp(), mp: render(own), gen: gen(log) });
  assert.equal(f.steps.dialogue.planned, false);
  assert.equal(log.length, 0);
});
test('a speaker that cannot be used is refused before any call', () => {
  assert.deepEqual(dialogueRefusal({ line: 'x' }), []);
  const bad = (sp) => dialogueRefusal({ ...SAY, speaker: sp }).join('|');
  assert.match(bad({ look: 'a woman', voice: { id: 'v',
    language: 'fr' } }), /language "en" or "ar"/);
  assert.match(bad({ look: '', voice: SPOKEN.speaker.voice }),
    /speaker.look/);
  assert.match(dialogueRefusal({ ...SAY, line: 'نخبز لكم' }).join('|'),
    /Arabic but the speaker's voice is English/);
  assert.equal(dialogueFilm({ line: 'x' }), undefined);
});
test('the voice is carried to the speaking shot, not a silent one',
  async () => {
    const r = await makeGenFilm({ w: { film: SPOKEN }, plate:
      Buffer.from('p'), id: 'p5', dir: tmp(), d: fakePorts([]) });
    assert.deepEqual(r.shots.map((s) => s.voice), ['v-en-1', undefined]);
    assert.equal(r.voice.id, 'v-en-1');
  });
test('a dub kept without a re-timed mouth is recorded as such',
  async () => {
    const d = fakePorts([]);
    d.dubRelip = async () => ({ bytes: Buffer.from('dub'), costUsd: 0.3,
      retimed: false, reason: 'the re-timing call did not complete' });
    const r = await makeGenFilm({ w: { film: { ...SPOKEN, dub: 'ar' } },
      plate: Buffer.from('p'), id: 'p6', dir: tmp(), d });
    assert.equal(r.dub.retimed, false);
    assert.match(r.dub.reason, /did not complete/);
    const ok = await makeGenFilm({ w: { film: { ...SPOKEN, dub: 'ar' } },
      plate: Buffer.from('p'), id: 'p7', dir: tmp(), d: fakePorts([]) });
    assert.equal(ok.dub.retimed, true);
  });
test('layDub puts the dub under the picture with ffmpeg', () => {
  const dir = tmp();
  const f = path.join(dir, 'f.mp4'); const a = path.join(dir, 'a.wav');
  const run = (args) => assert.equal(spawnSync('ffmpeg', ['-y', '-v',
    'error', ...args]).status, 0);
  run(['-f', 'lavfi', '-i', 'testsrc=size=64x64:rate=10:duration=1',
    '-pix_fmt', 'yuv420p', f]);
  run(['-f', 'lavfi', '-i', 'sine=frequency=300:duration=1', a]);
  const out = path.join(dir, 'o.mp4');
  fs.writeFileSync(out, layDub(fs.readFileSync(f), fs.readFileSync(a),
    dir));
  const streams = spawnSync('ffprobe', ['-v', 'error', '-show_entries',
    'stream=codec_type', '-of', 'csv=p=0', out], { encoding: 'utf8' })
    .stdout.trim().split('\n').sort();
  assert.deepEqual(streams, ['audio', 'video']);
});
