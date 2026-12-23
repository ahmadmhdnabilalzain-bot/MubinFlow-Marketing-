// A piece the writer cannot mend is written anew (LEDGER 4zd): the
// copywriter is asked for a new piece for that day from the filed facts,
// told which words failed and why, and the answer passes the same gate.
// Nothing here writes words of its own. After two tries the piece is the
// caller's to hold, alone.
import { motionReasons } from './social-film.mjs';
import { formOfWritten } from './social-order-form.mjs';
import { stillWanted } from './social-refused-sets.mjs';
import { formWords } from
  '../../packages/worker-service/src/social-calendar.ts';

export const FRESH_TRIES = 2;

const order = (w, faults) => `Write a new piece for ${w.day} from the `
  + 'filed facts only; do not rework the earlier text. It could not be '
  + `used: ${faults.join('; ')}. Say none of those words, and state no `
  + 'figure, time or rank that is not on file.';

// what else a new piece must pass, as the first writing did
async function alsoWrong(k, c, o, id, cand, form) {
  if (formOfWritten(cand) !== form) return [`it is not a ${form}`];
  return [...(await motionReasons(cand, k.motion,
    await k.clientFiles(c, o))).map((x) => `motion: ${x}`),
  ...await k.wishFaults?.(c, o, cand) ?? [],
  ...k.mem.textProblems(c, o, cand, id)];
}

/** `{ w }` for a new piece that passes `look`, else `{ faults }`. */
export async function freshPiece(k, look, c, o, id, w, faults) {
  const form = formOfWritten(w);
  let told = faults;
  for (let tries = 0; tries < FRESH_TRIES; tries++) {
    try {
      const got = await k.door('social-write', 'copywriter', c, o,
        async () => k.agents.write(await k.briefOf(c, o), [w.day],
          k.platform, await k.catFor(c, o), [order(w, told)],
          [formWords(form)]));
      const one = got.find((x) => x.day === w.day && x.kind === w.kind)
        ?? got.find((x) => x.kind === w.kind) ?? got[0];
      const cand = await k.gated(c, o, { ...one, day: w.day,
        platform: w.platform });
      const read = await look(c, o, cand);
      const wrong = read.way === 'held' ? read.faults
        : await alsoWrong(k, c, o, id, read.w, form);
      if (!wrong.length) return { w: read.w };
      told = [...new Set([...faults, ...wrong])];
    } catch (e) {
      // a refused set stops here; a writer that fails holds this piece
      stillWanted();
      told = [...new Set([...faults, String(e.message)])];
    }
  }
  return { faults: told };
}
