// Takes a film counted that are neither on file nor at the paid door. The
// film's one row names them; a go-on on that row frees exactly those, and
// the next run buys each once.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const NOTE = 'lost-takes.json';
const read = (dir) => {
  const f = path.join(dir, NOTE);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
};
const save = (dir, all) => writeAtomic(path.join(dir, NOTE),
  `${JSON.stringify(all, null, 1)}\n`);

/** `matter`'s row speaks for `takes` of the picture `name` of `piece`. */
export function noteLost(dir, matter, { piece, name, takes }) {
  save(dir, { ...read(dir), [matter]: { piece, name, takes } });
}

/** The takes of `name` a person has freed. */
export const freedTakes = (dir, name) => Object.values(read(dir))
  .filter((x) => x.released && x.name === name).flatMap((x) => x.takes);

/** A go-on on `matter`: how many takes it frees, in the folders `dirs`. */
export function freeTakes(dirs, matter) {
  return dirs.reduce((n, dir) => {
    const all = read(dir);
    const got = all[matter];
    if (!got) return n;
    save(dir, { ...all, [matter]: { ...got, released: true } });
    return n + got.takes.length;
  }, 0);
}

/** A freed take that was bought is used up: one yes, one buy. */
export function spendFreed(dir, name, take) {
  const all = read(dir);
  for (const x of Object.values(all)) {
    if (x.released && x.name === name) {
      x.takes = x.takes.filter((n) => n !== take);
    }
  }
  save(dir, all);
}
