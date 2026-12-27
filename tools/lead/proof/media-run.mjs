// One whole social order through the real media doors, with a stand-in
// seller and stand-in seats: no paid call, no model call. Run by
// media.sh, from tools/lib of a throwaway tree.
import './ts-load.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { useSpawn } from './claude-spawn.mjs';
import { fakeSeat } from './door-ab-fake.mjs';
import { killAt } from './paid-kill-fs.mjs';
import { placeNow } from './paid-place.mjs';
import { answer } from './proof-seats.mjs';
import { standInFetch } from './proof-seller.mjs';
import { rehearse } from './proof-rehearsal.mjs';

const dir = process.env.ORDER_DIR;
if (process.env.KILL_AT) {
  killAt(path.join(dir, 'order'), Number(process.env.KILL_AT));
}
globalThis.fetch = standInFetch(dir);
Object.assign(process.env, { FAL_KEY: 'stand-in',
  ELEVENLABS_API_KEY: 'stand-in' });

const pass = async () => ({ verdict: 'pass', reason: 'stand-in',
  shots: [] });
const seen = { pass: true, seen: 'stand-in' };
// the film's own judges, which the run patches into the order's doors
globalThis.zzOver = {
  castVoice: async () => ({ voiceId: 'v-en-1', name: 'Test Voice',
    reason: 'fits the character' }),
  prepared: () => [],
  compareBar: async (_f, aspects) => ({ aspects: Object.fromEntries(
    aspects.map((a) => [a.id, seen])) }),
  sync: pass,
  face: pass,
  faces: async () => 1,
  look: async () => ({ faults: [] }),
  looksReal: async () => ({ believed: true }),
  direct: async () => seen,
  barSay: async () => ({ pass: true, words: 'stand-in' }),
  voiceFits: async () => ({ pass: true }),
};

/** Ends the process twice inside the seat call whose place holds
 * KILL_SEAT. */
function cutSeat() {
  const want = process.env.KILL_SEAT;
  if (!want || !String(placeNow()).includes(want)) return;
  const f = path.join(dir, 'seat-cuts');
  const n = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').length : 0;
  if (n < 2) {
    fs.appendFileSync(f, 'x');
    process.exit(9);
  }
}
useSpawn(fakeSeat((m) => {
  cutSeat();
  return answer(m);
}));

try {
  const ok = await rehearse((line) => console.log(line.slice(0, 200)));
  console.log('delivered', ok);
} catch (e) {
  console.log('STOPPED', String(e.stack ?? e).slice(0, 900));
}
process.exit(0);
