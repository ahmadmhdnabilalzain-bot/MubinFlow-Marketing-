// A people picture is shown only when the judge believes it was shot
// (LEDGER 4zi): the take, then at most two changes in the judge's own
// words, then a fresh moment, then a picture without faces. Every take
// is filed with its prompt and verdict as it is made, so a failed shot
// is taken up where it stopped and nothing is paid for twice.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { AgeRefused } from './people-age.mjs';

export const CHANGES = 2;
export const JUDGE_ASKS = 3;
const sha = (x) => createHash('sha256').update(x).digest('hex')
  .slice(0, 12);

/** Writes `<dir>/people/<sha>.json` (and the take beside it, unless it
 * may show someone under age). */
export function keepTake(dir, take, verdict, turn) {
  const to = path.join(dir, 'people');
  fs.mkdirSync(to, { recursive: true });
  const id = sha(take.bytes);
  if (!verdict.underage) fs.writeFileSync(path.join(to, `${id}.png`),
    take.bytes);
  const record = { id, turn, prompt: take.prompt, model: take.model,
    size: take.size, verdict,
    ...(take.enlarged ? { enlarged: take.enlarged } : {}) };
  fs.writeFileSync(path.join(to, `${id}.json`),
    `${JSON.stringify(record, null, 1)}\n`);
  return record;
}

/** The takes of one shot on disk: { filed(turn), file(turn, take,
 * verdict), drop() }. Nothing when there is no order folder. */
export function takeFiles(dir, what) {
  if (!dir) return {};
  const to = path.join(dir, 'takes', sha(what));
  const at = (turn, ext) => path.join(to, `${turn}.${ext}`);
  return {
    filed(turn) {
      if (!fs.existsSync(at(turn, 'json'))) return null;
      const t = JSON.parse(fs.readFileSync(at(turn, 'json')));
      const png = fs.existsSync(at(turn, 'png'));
      if (!png && !t.verdict) return null;
      return { ...t, bytes: png ? fs.readFileSync(at(turn, 'png')) : null };
    },
    file(turn, take, verdict) {
      fs.mkdirSync(to, { recursive: true });
      const { bytes, loop, record, costUsd, ...rest } = take;
      if (verdict?.underage) fs.rmSync(at(turn, 'png'), { force: true });
      else if (bytes) fs.writeFileSync(at(turn, 'png'), bytes);
      fs.writeFileSync(at(turn, 'json'), JSON.stringify({ ...rest, loop,
        verdict }));
    },
    // every turn failed: the next run judges the paid takes on file
    // again instead of buying them; one with no picture is bought anew
    drop: () => { for (const f of fs.existsSync(to) ? fs.readdirSync(to)
      : []) {
      if (!f.endsWith('.json')) continue;
      const file = path.join(to, f);
      const { verdict: _v, ...kept } = JSON.parse(fs.readFileSync(file));
      fs.writeFileSync(file, JSON.stringify(kept));
    } },
  };
}

/** The judge's verdict; an unreadable answer is asked again. */
export async function judged(judge, bytes) {
  for (let n = 1; ; n += 1) {
    try { return await judge(bytes); }
    catch (e) { if (!e.unreadable || n >= JUDGE_ASKS) throw e; }
  }
}

/** One turn: the filed take, or a new one, judged and filed. */
export async function turnTake({ turn, make, judge, files = {}, keep }) {
  let take = files.filed?.(turn);
  let paid = 0;
  if (!take) {
    take = await make();
    paid = take.costUsd ?? 0;
    files.file?.(turn, take, null);
  }
  const verdict = take.verdict ?? await judged(judge, take.bytes);
  const record = take.bytes && keep?.(take, verdict, turn);
  files.file?.(turn, take, verdict);
  return { ...take, verdict, record, paid };
}

/** `ports`: { first(), change(take, words), fresh(take), faceless(),
 * judge(bytes), judgeFaceless?(bytes), keep(take, verdict, turn), files }.
 * A take is { bytes, prompt, model, size, costUsd }. Returns the
 * believed take with its record; `faceless: true` when no face could be
 * made to pass. Throws when even that fails: nothing that looks made is
 * shown. */
export async function shootJudged(ports) {
  let cost = 0;
  const run = async (turn, make, judge = ports.judge) => {
    const t = await turnTake({ turn, make, judge, files: ports.files,
      keep: ports.keep });
    cost += t.paid;
    return t;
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
  const f = await run('faceless', ports.faceless,
    ports.judgeFaceless ?? ports.judge);
  if (f.verdict.believed) return done(f, true);
  // every turn was judged no: a later run takes the shot anew
  ports.files?.drop?.();
  if (f.verdict.underage) throw new AgeRefused(
    'the takes may show someone under age');
  throw new Error('no take reads as photographed: '
    + f.verdict.change);
}
