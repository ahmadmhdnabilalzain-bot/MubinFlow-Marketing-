// A people picture is shown only when the judge believes it was shot
// (LEDGER 4zi). Two takes are bought (4k): the first, then one change in
// the judge's words or the ruling's. A fresh moment, a picture without
// faces or another change is bought only as a person releases it. Every
// take is filed with its prompt and verdict as it is made.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { AgeRefused } from './people-age.mjs';
import { TAKES } from './people-takes.mjs';

export const CHANGES = TAKES - 1;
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
    // written before the paid call, so a lost result is not bought again
    intend(turn) {
      fs.mkdirSync(to, { recursive: true });
      fs.writeFileSync(at(turn, 'intent'), '');
    },
    unintend: (turn) => fs.rmSync(at(turn, 'intent'), { force: true }),
    filed(turn) {
      const lost = () => (fs.existsSync(at(turn, 'intent'))
        ? { lost: true, bytes: null, verdict: { believed: false } } : null);
      if (!fs.existsSync(at(turn, 'json'))) return lost();
      const t = JSON.parse(fs.readFileSync(at(turn, 'json')));
      const png = fs.existsSync(at(turn, 'png'));
      if (!png && !t.verdict) return lost();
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
    drop: () => fs.rmSync(to, { recursive: true, force: true }),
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
export async function turnTake({ turn, make, judge, files = {}, keep,
  carried }) {
  let take = files.filed?.(turn);
  let paid = 0;
  if (take?.lost) return { ...take, paid };
  if (!take) {
    files.intend?.(turn);
    try {
      take = { ...await make(), ...(carried && { carried }) };
    } catch (e) {
      // the call itself failed: nothing was made or paid for
      files.unintend?.(turn);
      throw e;
    }
    paid = take.costUsd ?? 0;
    files.file?.(turn, take, null);
  }
  const verdict = take.verdict ?? await judged(judge, take.bytes);
  const record = take.bytes && keep?.(take, verdict, turn);
  files.file?.(turn, take, verdict);
  return { ...take, verdict, record, paid };
}

/** The take after `was`: a lost one said nothing, so it is asked anew. */
const after = (ports, was, order) => (was.lost ? ports.first(order)
  : ports.change(was, order ?? was.verdict.change));

/** The one more take a release buys, after `was`. */
function released(ports, was, kind, order) {
  const turn = { judge: ports.judgeFaceless ?? ports.judge };
  if (kind === 'faceless') return [ports.faceless, turn];
  const make = kind === 'fresh' && !order ? () => ports.fresh(was)
    : () => after(ports, was, order);
  return [make, { carried: order }];
}

/** `ports`: { first(words), change(take, words), fresh(take), faceless(),
 * judge(bytes), judgeFaceless?(bytes), keep(take, verdict, turn), files,
 * heard(take), gate(), spent(), held(why) }.
 * A take is { bytes, prompt, model, size, costUsd }. Returns the
 * believed take with its record. Two takes are bought over all runs; past
 * them the manager rules, the work is held and the Account Manager told,
 * and each release on record buys one more: nothing that looks made is
 * shown. */
export async function shootJudged(ports) {
  let cost = 0;
  // the manager's ruling words the takes still to come, and the stop
  let ruled;
  const run = async (turn, make, { judge = ports.judge, carried } = {}) => {
    const t = await turnTake({ turn, make, judge, files: ports.files,
      keep: ports.keep, carried });
    // a ruling that the take does not stand orders the next one
    const order = t.lost ? ruled : await ports.heard?.({ verdict: t.verdict,
      bytes: t.bytes ?? turn, carried: t.carried ?? null });
    cost += t.paid;
    ruled = order ?? ruled;
    return { ...t, order };
  };
  const done = (t, faceless) => ({ ...t, costUsd: cost, faceless });
  const held = ports.gate?.();
  // a ruled work whose inputs changed buys nothing unasked either
  if (held?.order && !held.releases && !ports.files?.filed?.('first')) {
    throw new Error(`ruled: ${held.order}; ${held.how}`);
  }
  let t = await run('first', () => ports.first(held?.order),
    { carried: held?.order });
  for (let n = 1; n <= CHANGES && !t.verdict.believed; n += 1) {
    const was = t;
    t = await run(`change-${n}`, () => after(ports, was, was.order),
      { carried: was.order });
  }
  if (t.verdict.believed) return done(t, false);
  ruled = await ports.spent?.() ?? ruled;
  const kinds = ports.gate?.().kinds ?? [];
  for (const [n, kind] of kinds.entries()) {
    const was = t;
    const order = was.order ?? ports.gate().order;
    t = await run(`released-${n + 1}`,
      ...released(ports, was, kind, order));
    if (t.verdict.believed) return done(t, kind === 'faceless');
  }
  // a released take that was refused is ruled on as well, never left open
  if (kinds.length) ruled = await ports.spent?.() ?? ruled;
  if (t.verdict.underage) throw new AgeRefused(
    'the takes may show someone under age');
  const why = 'no take reads as photographed: '
    + (t.verdict.change ?? 'a paid take left no result')
    + (ruled ? `; ruled: ${ruled}` : '');
  ports.held?.(why);
  throw new Error(why + (ports.gate ? `; ${ports.gate().how}` : ''));
}
