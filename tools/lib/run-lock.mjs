// One run at a time: two at once would each pay for the same piece. The run
// holds the one lock (file-lock.mjs) until its process ends, so one left by
// a run that died is taken over and nobody deletes a file by hand.
import fs from 'node:fs';
import { tryLock } from './file-lock.mjs';

const held = new Map();

/** Gives back a lock this process holds, for a host that stays up. */
export function unlockRun(file) {
  const drop = held.get(file);
  if (!drop) {
    fs.rmSync(file, { force: true });
    return;
  }
  process.removeListener('exit', drop);
  held.delete(file);
  drop();
}

/** Takes the lock at `file` until this process ends. False while a living
 * run holds it. */
export function lockRun(file) {
  const release = tryLock(file);
  if (!release) return false;
  held.set(file, release);
  process.on('exit', release);
  return true;
}
