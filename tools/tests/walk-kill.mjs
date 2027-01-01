// Preloaded into a walked command (lib/paid-walk-kit.mjs): counts every file
// write under WALK_ROOT and kills the process at write number WALK_KILL,
// before it is made. A run that ends files how many it counted. WALK_AHEAD
// minutes puts the run that far on, as the clock's later wake would be.
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import path from 'node:path';

const root = path.resolve(process.env.WALK_ROOT);
const kill = Number(process.env.WALK_KILL ?? 0);
const under = (f) => typeof f === 'string'
  && path.resolve(f).startsWith(root);
let count = 0;

const ahead = Number(process.env.WALK_AHEAD ?? 0) * 60_000;
if (ahead) {
  const Real = Date;
  const now = () => Real.now() + ahead;
  globalThis.Date = class extends Real {
    constructor(...a) { super(...(a.length ? a : [now()])); }
    static now() { return now(); }
  };
}
const real = { writeFileSync: fs.writeFileSync };

function seen(file) {
  if (!under(file)) return;
  count += 1;
  if (count === kill) process.kill(process.pid, 'SIGKILL');
}

// the path written is the first argument, the second for a move or copy
for (const [name, at] of [['writeFileSync', 0], ['appendFileSync', 0],
  ['renameSync', 1], ['copyFileSync', 1], ['cpSync', 1]]) {
  const inner = fs[name];
  fs[name] = (...args) => {
    seen(args[at]);
    return inner(...args);
  };
}
for (const [name, at] of [['writeFile', 0], ['appendFile', 0],
  ['rename', 1], ['copyFile', 1]]) {
  const inner = fs.promises[name];
  fs.promises[name] = (...args) => {
    seen(args[at]);
    return inner(...args);
  };
}
syncBuiltinESMExports();
process.on('exit', () => {
  if (process.env.WALK_COUNT) {
    real.writeFileSync(process.env.WALK_COUNT, String(count));
  }
});
