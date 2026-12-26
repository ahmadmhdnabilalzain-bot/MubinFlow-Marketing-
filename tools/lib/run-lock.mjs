// One run at a time: two at once would each pay for the same piece. The run
// holds the one lock (file-lock.mjs) until its process ends, so one left by
// a run that died is taken over and nobody deletes a file by hand. A run on
// another machine cannot be asked whether it lives, so a living run renews
// its lock's time and only one that stopped renewing is taken over.
import fs from 'node:fs';
import { Worker } from 'node:worker_threads';
import { UNASKED_MS, tryLock } from './file-lock.mjs';

const held = new Map();

/** On its own thread: a run that sits in a long render still renews. */
const RENEW = `const { file, every } = require('worker_threads').workerData;
const fs = require('fs');
setInterval(() => {
  try { fs.utimesSync(file, new Date(), new Date()); } catch { /* gone */ }
}, every);`;

function renewing(file) {
  const worker = new Worker(RENEW, { eval: true, execArgv: [],
    workerData: { file, every: Number(process.env.MF_LOCK_RENEW_MS)
      || UNASKED_MS / 4 } });
  worker.unref();
  return () => worker.terminate();
}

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
  const stop = renewing(file);
  const drop = () => {
    stop();
    release();
  };
  held.set(file, drop);
  process.on('exit', drop);
  return true;
}
