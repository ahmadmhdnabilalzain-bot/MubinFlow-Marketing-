// The pictures the repair's question carries: every changed view, as it was
// and is, with what a pointer or an opening newly brings up, six views to
// an ask, and every changed picture file.
import fs from 'node:fs';

// the changed views one ask carries; the rest go in further asks
const SHOWN = 6;

const inSixes = (list) => Array.from(
  { length: Math.ceil(list.length / SHOWN) },
  (_, i) => list.slice(i * SHOWN, (i + 1) * SHOWN));

const picture = (name, shot) => ({ name, bytes: fs.readFileSync(shot) });

/** A list of files for each ask; never empty. `views`: the changed and
 * added ones; `files`: the changed picture files. */
export function batchesOf({ was, now, views, files }) {
  const states = (k) => (now.views[k]?.states ?? []).filter((x) => !(was
    ?.views[k]?.states ?? []).some((y) => y.hash === x.hash))
    .map((x) => picture(`now ${k} ${x.name}.png`, x.shot));
  const shots = [...new Set(views)].map((k) => [...[['before', was],
    ['now', now]].filter(([, at]) => at?.views[k]?.shot).map(([when, at]) =>
    picture(`${when} ${k}.png`, at.views[k].shot)), ...states(k)])
    .filter((x) => x.length);
  const batches = [...inSixes(shots).map((x) => x.flat()), ...inSixes(files)];
  return batches.length ? batches : [[]];
}
