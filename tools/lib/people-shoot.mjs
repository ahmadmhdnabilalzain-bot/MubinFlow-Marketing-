// A people picture is shown only when the judge believes it was shot
// (LEDGER 4zi): the take, then at most two changes in the judge's own
// words, then a fresh moment, then a picture without faces. Every take
// is kept with its prompt, model, size and verdict.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const CHANGES = 2;

/** Writes `<dir>/people/<sha>.json` (and the take beside it). */
export function keepTake(dir, take, verdict, turn) {
  const to = path.join(dir, 'people');
  fs.mkdirSync(to, { recursive: true });
  const id = createHash('sha256').update(take.bytes).digest('hex')
    .slice(0, 12);
  fs.writeFileSync(path.join(to, `${id}.png`), take.bytes);
  const record = { id, turn, prompt: take.prompt, model: take.model,
    size: take.size, verdict,
    ...(take.enlarged ? { enlarged: take.enlarged } : {}) };
  fs.writeFileSync(path.join(to, `${id}.json`),
    `${JSON.stringify(record, null, 1)}\n`);
  return record;
}

/** `ports`: { first(), change(take, words), fresh(take), faceless(),
 * judge(bytes), keep(take, verdict, turn) }. A take is { bytes,
 * prompt, model, size, costUsd }. Returns the believed take with its
 * record; `faceless: true` when no face could be made to pass. Throws
 * when even that fails: nothing that looks made is shown. */
export async function shootJudged(ports) {
  let cost = 0;
  const run = async (turn, make) => {
    const take = await make();
    cost += take.costUsd ?? 0;
    const verdict = await ports.judge(take.bytes);
    const record = ports.keep?.(take, verdict, turn);
    return { ...take, verdict, record };
  };
  const done = (t, faceless) => ({ ...t, costUsd: cost, faceless });
  let t = await run('first', ports.first);
  for (let n = 1; n <= CHANGES && !t.verdict.believed; n += 1) {
    const was = t;
    t = await run(`change-${n}`, () => ports.change(was,
      was.verdict.change));
  }
  if (!t.verdict.believed) {
    const was = t;
    t = await run('fresh', () => ports.fresh(was));
  }
  if (t.verdict.believed) return done(t, false);
  const f = await run('faceless', ports.faceless);
  if (f.verdict.believed) return done(f, true);
  throw new Error('no take reads as photographed: '
    + f.verdict.change);
}
