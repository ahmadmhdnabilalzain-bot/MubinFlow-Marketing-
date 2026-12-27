// One run at a time for one thing (the owner, 24 December: two runs at
// once must not buy it twice). The lock is the one of file-lock.mjs: a
// dead holder's is free at once, a living holder's never by age.
import { tryLock } from "./file-lock.mjs";

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** Runs `fn` alone: a second run waits, then finds what the first filed. */
export async function locked(file, fn, { every = 200 } = {}) {
  let release;
  while (!(release = tryLock(file))) await sleep(every);
  try { return await fn(); } finally { release(); }
}
