// Kills this process for real at its Nth file write under KILL_ROOT, for
// the paid-road tests. A whole-file write is torn first (half is left),
// the worst a dying machine can do. `writes()` is how many were made.
import fs from 'node:fs';
import path from 'node:path';
import { syncBuiltinESMExports } from 'node:module';

export const real = { ...fs };
let seen = 0;
export const writes = () => seen;

const OPS = ['writeFileSync', 'appendFileSync', 'renameSync', 'rmSync',
  'unlinkSync', 'copyFileSync'];

export function killAt(root, at) {
  const inside = (p) => typeof p === 'string'
    && path.resolve(p).startsWith(root + path.sep);
  for (const op of OPS) {
    fs[op] = (...a) => {
      const target = op === 'renameSync' || op === 'copyFileSync'
        ? a[1] : a[0];
      // a slow disk, for the races: PAUSE is the most a write waits
      if (inside(target) && process.env.PAUSE) {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0,
          Math.floor(Math.random() * Number(process.env.PAUSE)));
      }
      // WRITE_LOG: each write in order, for save-first-run.mjs
      if (inside(target) && process.env.WRITE_LOG) {
        real.appendFileSync(process.env.WRITE_LOG, `${op} ${target}\n`);
      }
      if (inside(target) && (seen += 1) === at) {
        if (op === 'writeFileSync' && !a[2]?.flag) {
          const body = Buffer.from(a[1]);
          real[op](target, body.subarray(0, body.length >> 1));
        }
        process.kill(process.pid, 'SIGKILL');
      }
      return real[op](...a);
    };
  }
  syncBuiltinESMExports();
}
