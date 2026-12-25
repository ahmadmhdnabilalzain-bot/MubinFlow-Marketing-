// Voice reaches the order (gap-video-voice): a reel's dialogue step may
// name the client's speaker and voice and is then made; the voice id is
// carried to every speaking shot. Fake doors; nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeFilm } from './lib/social-film.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { dialogueFilm, dialogueRefusal } from './lib/social-genfilm-plan.mjs';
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
