// People in a generated film against the owner's bar (LEDGER 4zj): a
// few frames of every shot that shows anyone go to the realism judge; a
// shot that looks made never reaches the client. The judge sees the
// shots before captions and screens are laid on them.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Where in a shot the frames are taken, as parts of its length. */
export const AT = [0.2, 0.5, 0.8];

function frameOf(file, seconds) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ff-'));
  try {
    const out = path.join(dir, 'f.png');
    const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss',
      String(seconds), '-i', file, '-frames:v', '1', out]);
    if (r.status !== 0 || !fs.existsSync(out)) throw new Error(
      'a frame of the shot could not be cut, so nobody looked at it');
    return fs.readFileSync(out);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** The port: `{ believed, change }` of one shot. `age(bytes)` says who
 * is visible; `judge(bytes)` is the realism judge. */
export const looksRealDoor = ({ age, judge }) => async (file, seconds) => {
  for (const part of AT) {
    const bytes = frameOf(file, seconds * part);
    if ((await age(bytes)).youngest === 'nobody') continue;
    const v = await judge(bytes);
    if (!v.believed) return v;
  }
  return { believed: true };
};

/** The real judges of an order, the same ones its pictures meet. */
export function filmJudges({ job, dir }) {
  const o = { job, dir, d: {} };
  const load = () => import('./people-verdict.mjs');
  return { age: async (b) => (await load()).ageOf(o, b),
    judge: async (b) => {
      const { judged } = await import('./people-shoot.mjs');
      const { judgeOf } = await load();
      return judged((x) => judgeOf(o, x), b);
    } };
}

/** '' when every shot passes, else why the film is stopped. */
export async function shotsLookMade(made, d) {
  if (!d.looksReal) return '';
  for (const s of made.filter((m) => !m.absorbed)) {
    const v = await d.looksReal(s.file, s.seconds);
    if (!v.believed) return `shot ${s.id} looks made: ${v.change ?? ''}`
      + ' (LEDGER 4zj), so the film is not shown';
  }
  return '';
}
