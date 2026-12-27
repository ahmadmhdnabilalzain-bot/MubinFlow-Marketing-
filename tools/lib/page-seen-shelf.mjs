// Looks already taken, kept by the print of the folder's files and of the
// code that looks, so one build is looked at once however often it is
// asked about. Only an answered look is kept: a "cannot say" may be the
// machine's. What is compared is the same, kept or fresh.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const here = (f) => fs.readFileSync(new URL(f, import.meta.url));
export const LOOKER = ['./page-seen.mjs', './page-seen-read.mjs',
  './page-seen-states.mjs', './page-seen-code.mjs',
  './page-seen-effects.mjs', './page-seen-ground.mjs',
  './page-seen-walled.mjs', './page-seen-where.mjs',
  './page-seen-retry.mjs'];
const printOf = (files) => crypto.createHash('sha256')
  .update(files).update(LOOKER.map(here).join('\n')).digest('hex');

/** The kept look of files of this print, its pictures still there. */
export function keptLook(keep, files) {
  const dir = path.join(keep, printOf(files));
  let look;
  try {
    look = JSON.parse(fs.readFileSync(path.join(dir, 'look.json'), 'utf8'));
  } catch { return undefined; }
  const whole = (shot) => path.join(dir, shot);
  for (const v of Object.values(look.views)) {
    if (v.shot) v.shot = whole(v.shot);
    for (const s of v.states) s.shot = whole(s.shot);
  }
  const shots = Object.values(look.views).flatMap((v) => [v.shot,
    ...v.states.map((s) => s.shot)]).filter(Boolean);
  return shots.every((f) => fs.existsSync(f)) ? look : undefined;
}

/** `look` kept with its pictures; the look as kept. */
export function keepLook(keep, look) {
  const dir = path.join(keep, printOf(look.files));
  fs.mkdirSync(dir, { recursive: true });
  // pictures of real pages: never a thing to commit
  writeAtomic(path.join(keep, '.gitignore'), '*\n');
  let n = 0;
  const filed = (shot) => {
    const name = `${n += 1}.png`;
    fs.copyFileSync(shot, path.join(dir, name));
    return name;
  };
  const views = Object.fromEntries(Object.entries(look.views)
    .map(([k, v]) => [k, { ...v, ...(v.shot && { shot: filed(v.shot) }),
      states: v.states.map((s) => ({ ...s, shot: filed(s.shot) })) }]));
  writeAtomic(path.join(dir, 'look.json'), JSON.stringify({ ...look, views }));
  return keptLook(keep, look.files);
}
