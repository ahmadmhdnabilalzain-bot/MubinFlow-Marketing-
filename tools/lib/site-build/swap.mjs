// A new build is made beside the good one and takes its place only when
// it is kept: a refused or stopped rebuild leaves the last good site.
import fs from 'node:fs';

const gone = (d) => fs.rmSync(d, { recursive: true, force: true });

/** Opens `<out>-next`: { dir, keep(), refuse() }. `keep` swaps it in;
 * `refuse` sets it aside as `<out>-refused`, to troubleshoot. */
export function asideBuild(out) {
  const next = `${out}-next`;
  const last = `${out}-previous`;
  const refused = `${out}-refused`;
  // a stop between the two renames of a swap left the good build here
  if (!fs.existsSync(out) && fs.existsSync(last)) fs.renameSync(last, out);
  // an earlier round's pages never pass for this one
  for (const d of [next, last, refused]) gone(d);
  fs.mkdirSync(next, { recursive: true });
  return {
    dir: next,
    keep() {
      if (fs.existsSync(out)) fs.renameSync(out, last);
      fs.renameSync(next, out);
      gone(last);
    },
    refuse() {
      if (fs.existsSync(next)) fs.renameSync(next, refused);
    },
  };
}

const onRecord = (order) => (order.records ?? []).some((r) =>
  r.artifact === 'website-build' && r.buildDir);

/** Runs `work(dir, keep)` beside `out`. Unless it calls keep(), the site
 * the order records stays; a folder no record names is cleared, so an
 * earlier round's pages never pass for this one. */
export async function inBuild(out, order, work) {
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
      if (!onRecord(order)) gone(out);
    }
  }
}
