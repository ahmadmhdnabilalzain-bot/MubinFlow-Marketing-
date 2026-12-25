// Fake doors for the generated film's tests: every call is logged and
// writes the small file the real door would, so the order of calls and
// what each shot started from can be asserted. Nothing is sent.
import fs from 'node:fs';
import { standInPng } from './social-pictures.mjs';

/** `log` collects the calls; `fail` names a port that throws. */
export function fakePorts(log = [], { fail, voiceSeconds = 3.2,
  cap = 6, spent = 0 } = {}) {
  const step = (name, f) => async (...a) => {
    log.push({ name, arg: a[0] });
    if (fail === name) throw new Error(`${name} failed`);
    return f(...a);
  };
  const png = (n) => Buffer.concat([standInPng(), Buffer.from([n])]);
  return { log,
    // these tests are about the flow after the gate; the gate's own
    // tests use the real check (social-genfilm-prepared.test.mjs)
    prepared: () => [],
    // a stand-in for the watch of the finished film (not a logged call)
    compareBar: async (_file, aspects) => ({ aspects: Object.fromEntries(
      aspects.map((a) => [a.id, { pass: true, seen: 'stand-in' }])) }),
    // the order's cap and what it has spent (not a logged call)
    budget: async () => ({ capUsd: cap, spentUsd: spent }),
    // a free read and the seat's pick (not a logged call)
    castVoice: async () => ({ voiceId: 'v-en-1', name: 'Test Voice',
      reason: 'fits the character' }),
    animatic: step('animatic', async (shots, out) => {
      fs.writeFileSync(out, 'animatic');
      return { seconds: shots.reduce((a, s) => a + s.seconds, 0) };
    }),
    portrait: step('portrait', async () => ({ bytes: png(7),
      costUsd: 0.057 })),
    speech: step('speech', async () => ({ bytes: Buffer.from('mp3'),
      costUsd: 0.0016 })),
    seconds: step('seconds', async () => voiceSeconds),
    shot: step('shot', async (a) => ({ bytes: Buffer.from(`mp4:${a.fn}`),
      costUsd: a.seconds * 0.05 })),
    lastFrame: step('lastFrame', async (f, out) => {
      fs.writeFileSync(out, png(log.filter((l) => l.name === 'lastFrame')
        .length + 20));
    }),
    join: step('join', async (files, out) => {
      fs.writeFileSync(out, 'film');
      log.at(-1).files = files;
    }),
    probe: step('probe', async () => ({ lengthMs: 7000, frames: 210,
      width: 1080, height: 1920 })),
    faces: step('faces', async () => 1),
    sync: step('sync', async () => ({ verdict: 'pass',
      reason: 'within the working limits' })),
    face: step('face', async () => ({ verdict: 'pass', shots: [] })) };
}

export const SPOKEN = { speaker: { look: 'A woman in her thirties in a '
  + 'plain long blouse at a bakery counter', voice: { language: 'en' } },
  shots: [
  { scene: 'She greets the camera at the counter', seconds: 4,
    line: 'Fresh from the oven at seven, come by.' },
  { scene: 'A tray of loaves slides onto the counter', seconds: 3 }] };
