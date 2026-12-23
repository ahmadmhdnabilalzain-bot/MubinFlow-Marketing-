// A new build is made beside the good one and takes its place only when
// it is kept: a refused or stopped rebuild leaves the last good site.
// The form's settings stand beside the folder and move with it, and one
// run at a time builds an order.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { lockRun, unlockRun } from '../run-lock.mjs';
import { serverFile } from './pages/server.mjs';

const gone = (d) => {
  fs.rmSync(d, { recursive: true, force: true });
  fs.rmSync(serverFile(d), { force: true });
};
const move = (from, to) => {
  if (fs.existsSync(from)) fs.renameSync(from, to);
};
/** A folder and what stands beside it, renamed together. */
const rename = (from, to) => {
  move(from, to);
  move(serverFile(from), serverFile(to));
};

/** Mends a swap that a stop left between two renames. */
export function recover(out) {
  const next = `${out}-next`;
  const last = `${out}-previous`;
  if (!fs.existsSync(out) && fs.existsSync(last)) rename(last, out);
  // the new folder is in place and its settings are still to follow
  else if (fs.existsSync(out) && !fs.existsSync(next)) {
    move(serverFile(next), serverFile(out));
  }
}

/** Opens `<out>-next`: { dir, keep(), refuse() }. `keep` swaps it in;
 * `refuse` sets it aside as `<out>-refused`, to troubleshoot. */
export function asideBuild(out) {
  const next = `${out}-next`;
  const last = `${out}-previous`;
  const refused = `${out}-refused`;
  recover(out);
  // an earlier round's pages never pass for this one
  for (const d of [next, last, refused]) gone(d);
  fs.mkdirSync(next, { recursive: true });
  return {
    dir: next,
    keep() {
      // the old settings leave with the old folder, so a build that has
      // none never takes them over
      rename(out, last);
      rename(next, out);
      gone(last);
    },
    refuse: () => rename(next, refused),
  };
}

const holding = new AsyncLocalStorage();
const BUSY = 'another run is building this order';

/** Runs `work` while no other run builds the order at `orderFile`; a
 * call inside one that holds it goes straight on. */
export async function oneBuild(orderFile, work) {
  const lock = path.join(path.dirname(path.resolve(orderFile)),
    'build.lock');
  if (holding.getStore() === lock) return work();
  if (!lockRun(lock)) {
    return { ok: false, code: 'not-connected',
      message: `website-build: ${BUSY}`, faults: [BUSY] };
  }
  try {
    return await holding.run(lock, work);
  } finally { unlockRun(lock); }
}

/** Whether the order, as its file now stands, records a build. */
function onRecord({ file, order }) {
  const now = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : order;
  return (now.records ?? []).some((r) => r.artifact === 'website-build'
    && r.buildDir);
}

/** Runs `work(dir, keep)` beside `out`. Unless it calls keep(), the site
 * the order records stays; a folder no record names is cleared, so an
 * earlier round's pages never pass for this one. `at`: { file, order }. */
export function inBuild(out, at, work) {
  return oneBuild(at.file, async () => {
    const made = asideBuild(out);
    let kept = false;
    try {
      return await work(made.dir, () => {
        made.keep();
        kept = true;
      });
    } finally {
      if (!kept) {
        made.refuse();
        if (!onRecord(at)) gone(out);
      }
    }
  });
}
