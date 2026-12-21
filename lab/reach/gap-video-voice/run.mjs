// Free scripted proof (gap-video-voice): the order's reel reaches the
// dialogue take, the voice id on every speaking shot, and a dub kept
// when its mouth re-timing fails. Every paid call is a STAND-IN
// (tools/lib/genfilm-fakes.mjs); no money was spent, no mouth measured.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeFilm } from '../../../tools/lib/social-film.mjs';
import { makeGenFilm } from '../../../tools/lib/social-genfilm.mjs';
import { fakePorts, SPOKEN } from '../../../tools/lib/genfilm-fakes.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gvv-proof-'));
const dialogue = { line: 'Fresh from the oven at seven, come by.',
  scene: 'She greets the camera at the counter',
  speaker: SPOKEN.speaker };
const mp = { render: async ({ id }) => {
  fs.writeFileSync(path.join(dir, `${id}.mp4`), 'reel');
  return { ok: true, film: path.join(dir, `${id}.mp4`), sheet: 's.png',
    measures: { lengthMs: 5000, framesWritten: 150 }, frames: [0],
    more: { files: [], record: { dialogue: { fit: { seconds: 5,
      voiceSeconds: 3.6 }, planned: false } } } };
} };
const log = [];
const gen = (a) => makeGenFilm({ ...a, d: fakePorts(log) });
const reel = await makeFilm({ w: { kind: 'reel', motion: { family: 'f',
  component: 'c', props: {}, dialogue } }, plate: Buffer.from('p'),
id: 'p3', dir, mp, gen });
const d = fakePorts([]);
d.dubRelip = async () => ({ bytes: Buffer.from('dub'), costUsd: 0.3,
  retimed: false, reason: 'the re-timing call did not complete' });
const dub = await makeGenFilm({ w: { film: { ...SPOKEN, dub: 'ar' } },
  plate: Buffer.from('p'), id: 'p6', dir, d });
const film = await makeGenFilm({ w: { film: SPOKEN }, plate:
  Buffer.from('p'), id: 'p5', dir, d: fakePorts([]) });
console.log(JSON.stringify({ standIns: true,
  reelDialogue: reel.steps.dialogue,
  calls: log.map((l) => l.name),
  filmShotVoices: film.shots.map((s) => ({ id: s.id,
    spoken: s.spoken, voice: s.voice })),
  dubKept: dub.dub }, null, 1));
