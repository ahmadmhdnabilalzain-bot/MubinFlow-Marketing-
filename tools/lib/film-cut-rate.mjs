// The frame-rate check of a made film (frame-rate.mjs), with the holds its
// shot list names timed from the cut: the lengths of the joined files.
// A freeze the shot list does not name refuses the film.
import { holdsOf } from './film-holds.mjs';

/** Where each shot of `made` ends on the film's clock. A shot taken into
 * the next one's file (an extension) ends its own length into it. */
async function ends({ made, files, d }) {
  let start = 0;
  let taken = 0;
  let n = 0;
  const out = [];
  for (const m of made) {
    if (m.absorbed) {
      taken += m.seconds;
      out.push(start + taken);
      continue;
    }
    start += await d.seconds(files[n++]);
    taken = 0;
    out.push(start);
  }
  return out;
}

/** [{ from, to, name }] in the cut's own time. */
export const cutHolds = async ({ film, made, files, d }) =>
  holdsOf(film, await ends({ made, files, d }));

/** `{ holds, frameRate }` for the film record; throws on a film outside
 * the rate of a generated film (cinematic: joined at 24). */
export async function rated({ film, made, files, out, d }) {
  if (!d.rate) {
    return { frameRate: { verdict: 'not run', reason: 'no frame-rate '
      + 'measure on this host' } };
  }
  const holds = await cutHolds({ film, made, files, d });
  const frameRate = await d.rate(out, holds);
  if (!frameRate.ok) {
    throw new Error('the film is outside the frame rate: '
      + frameRate.faults.join('; '));
  }
  return { holds, frameRate };
}

/** A restyle is judged at the clip's own rate: it may not come back with
 * fewer distinct frames than the client's source. */
export async function keptFrames({ source, out, seconds, d }) {
  if (!d.distinct) {
    return { frameRate: { verdict: 'not run', reason: 'no frame count on '
      + 'this host' } };
  }
  const sourceFrames = await d.distinct(source);
  // the same stretch of both: extra length cannot make up for loss
  const madeFrames = await d.distinct(out, seconds);
  if (madeFrames < sourceFrames) {
    throw new Error(`the restyled clip has ${madeFrames} distinct frames, `
      + `the client's clip has ${sourceFrames}`);
  }
  return { frameRate: { sourceFrames, madeFrames } };
}
