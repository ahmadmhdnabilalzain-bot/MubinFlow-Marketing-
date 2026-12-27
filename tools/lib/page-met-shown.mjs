// The pictures the repair's question carries: every changed view, as it was
// and is, with what a pointer or an opening newly brings up, and every
// changed picture file, in as many asks as they need.
import fs from 'node:fs';

// the changed views and the pictures one ask carries at most
const SHOWN = 6;
const MOST = 20;

const cut = (list) => Array.from({ length: Math.ceil(list.length / MOST) },
  (_, i) => list.slice(i * MOST, (i + 1) * MOST));

/** The units (a view's pictures, or one file's) packed into asks. */
function packed(units) {
  const asks = [];
  let views = 0;
  for (const piece of units.flatMap(cut)) {
    const last = asks.at(-1);
    if (!last || views === SHOWN || last.length + piece.length > MOST) {
      asks.push([...piece]);
      views = 1;
    } else {
      last.push(...piece);
      views += 1;
    }
  }
  return asks.length ? asks : [[]];
}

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
  return packed([...shots, ...files.map((f) => [f])]);
}
