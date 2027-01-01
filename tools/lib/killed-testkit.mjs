// A killed run writes nothing more: what was on file and in the kept lists
// when it died is put back before the next run takes it up.
import fs from 'node:fs';
import path from 'node:path';

const filesOf = (dir) => fs.readdirSync(dir, { recursive: true })
  .map((n) => path.join(dir, String(n)))
  .filter((f) => fs.statSync(f).isFile());

function snapshot(dir, lists) {
  const files = new Map(filesOf(dir).map((f) => [f, fs.readFileSync(f)]));
  const kept = lists.map((l) => structuredClone(l));
  return () => {
    filesOf(dir).filter((f) => !files.has(f)).forEach((f) => fs.unlinkSync(f));
    files.forEach((bytes, f) => fs.writeFileSync(f, bytes));
    kept.forEach((l, i) => lists[i].splice(0, Infinity, ...l));
  };
}

/** `die()` kills the run, and every call after it; `revive()` leaves only
 * what stood at the death, for the next run. */
export function killer(dir, lists = []) {
  let undo;
  return {
    dead: () => Boolean(undo),
    die: () => {
      undo ??= snapshot(dir, lists);
      throw new Error('the run was killed here');
    },
    revive: () => {
      undo();
      undo = undefined;
    },
  };
}
