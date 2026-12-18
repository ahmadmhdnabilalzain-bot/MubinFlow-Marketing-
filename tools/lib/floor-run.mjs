// The parts of the floor gate's tool that need no network (LEDGER 4mg):
// a capture folder read into what the judge is given, the size rule for
// the film, and a seeded random order a run can replay.
import fs from 'node:fs';
import path from 'node:path';

/** A repeatable shuffle (mulberry32), or a random one with no seed. */
export function shuffler(seed) {
  let a = (seed ?? Math.floor(Math.random() * 2 ** 32)) >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (items) => {
    const all = [...items];
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    return all;
  };
}

const bytesOf = (f) => new Uint8Array(fs.readFileSync(f));

/** The creative director's model, as org/runtime.json gives it (LEDGER
 * 4mk): never a name written here. */
export function seatModel(root = new URL('../../', import.meta.url)) {
  const rt = JSON.parse(fs.readFileSync(new URL('org/runtime.json', root),
    'utf8'));
  const m = rt.models?.['creative-director'];
  if (!m) throw new Error('org/runtime.json has no creative-director model');
  return m;
}

/** The judge call, refused when the model that answered is not the
 * seat's model in org/runtime.json. */
export const checkedSeat = (judge, seat) => async (i) => {
  const r = await judge(i);
  if (r.model !== seat) {
    throw new Error(`the judge seat is ${seat} in org/runtime.json; the `
      + `call was answered by ${r.model}`);
  }
  return r;
};

/** A capture folder (its manifest.json) as the judge's files and
 * measures: the desktop page, the phone's first screen and the film as
 * it was recorded. The judge is given the film's motion note and
 * figures, never frames (LEDGER 4or; tools/lib/claude-ask.mjs). */
export function captureFiles(dir) {
  const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'),
    'utf8'));
  const files = [];
  const add = (name, rel) => {
    if (rel && fs.existsSync(path.join(dir, rel))) {
      files.push({ name, bytes: bytesOf(path.join(dir, rel)) });
    }
  };
  const d = m.views.find((v) => v.size === 'desktop');
  const p = m.views.find((v) => v.size === 'phone');
  add('desktop.png', d?.pictures.full);
  add('phone.png', p?.pictures.full);
  if (m.video) add(`film${path.extname(m.video)}`, m.video);
  if (files.length === 0) throw new Error(`no pictures in ${dir}`);
  const ms = m.measures;
  return { files, notes: [], measures: ms ? { lcpMs: ms.lcpMs ?? null,
    loadMs: ms.loadMs ?? null } : null };
}

/** Our own picture files (a concept picture): stills, no measures. */
export function stillFiles(paths) {
  return { files: paths.map((f) => ({ name: path.basename(f),
    bytes: bytesOf(f) })), measures: null };
}
