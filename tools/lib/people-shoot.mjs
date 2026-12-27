// A people picture is shown only when the judge believes it was shot
// (LEDGER 4zi). Two takes are bought (4k): the first, then one change in
// the judge's words or the ruling's. A fresh moment, a picture without
// faces or another change is bought only as a person releases it. Every
// take is filed with its prompt and verdict as it is made.
import { keeping } from './paid-piece.mjs';
import { atPlace } from './paid-place.mjs';
import { heldError } from './held-row.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { AgeRefused } from './people-age.mjs';
import { TAKES } from './people-takes.mjs';
import { boughtBytes, keepBought } from './needed-file.mjs';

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
    at: sha(what),
    filed(turn) {
      // a bought take whose picture is gone is held, never shot anew
      const bytes = boughtBytes(at(turn, 'png'), 'kept take', { dir });
      const png = bytes !== null;
      // released as gone: one more may be bought
      const freed = !png && fs.existsSync(`${at(turn, 'png')}.released`);
      if (freed) return null;
      const rec = fs.existsSync(at(turn, 'json'));
      if (!png && !rec) return null;
      // bytes with no record yet are a paid take still to be judged
      const t = rec ? JSON.parse(fs.readFileSync(at(turn, 'json')))
        : { prompt: '' };
      if (!png && !t.verdict) return null;
      return { ...t, bytes };
    },
    keptAt: (turn) => at(turn, 'png'),
    file(turn, take, verdict) {
      fs.mkdirSync(to, { recursive: true });
      const { bytes, loop, record, costUsd, ...rest } = take;
      const png = at(turn, 'png');
      if (verdict?.underage) {
        for (const f of [png, `${png}.bought`]) fs.rmSync(f, { force: true });
      } else if (bytes) keepBought(png, bytes);
      // the verdict is filed with its take in one write
      writeAtomic(at(turn, 'json'), JSON.stringify({ ...rest, loop,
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
  carried, failed }) {
  let take = files.filed?.(turn);
  let paid = 0;
  if (!take) {
    let made;
    try {
      made = files.at ? await keeping(files.keptAt(turn),
        () => atPlace(`${files.at}/${turn}`, make)) : await make();
    } catch (e) {
      failed?.(e);
      throw e;
    }
    take = { ...made, ...(carried && { carried }) };
    paid = take.costUsd ?? 0;
    files.file?.(turn, take, null);
    take.stored?.();
  }
  const verdict = take.verdict ?? await judged(judge, take.bytes);
  const record = take.bytes && keep?.(take, verdict, turn);
  files.file?.(turn, take, verdict);
  return { ...take, verdict, record, paid };
}

/** The talk hears a take once: a filed one read back says nothing again,
 * so nothing is ruled twice. Gives the order that now holds, where one
 * does: from `hear()`, or from `standing()` for a take already heard. */
export async function hearOnce(files, turn, take, hear, standing) {
  if (take.heard) return standing?.();
  const order = await hear?.();
  files?.file?.(turn, { ...take, heard: true }, take.verdict);
  return order;
}

/** The one more take a release buys, after `was`. */
function released(ports, was, kind, order) {
  const turn = { judge: ports.judgeFaceless ?? ports.judge };
  if (kind === 'faceless') return [ports.faceless, turn];
  const make = kind === 'fresh' && !order ? () => ports.fresh(was)
    : () => ports.change(was, order ?? was.verdict.change);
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
      keep: ports.keep, carried,
      failed: (e) => ports.unanswered?.(turn, e) });
    // a ruling that the take does not stand orders the next one
    const order = await hearOnce(ports.files, turn, t,
      () => ports.heard?.({ verdict: t.verdict, bytes: t.bytes ?? turn,
        carried: t.carried ?? null, prompt: t.prompt }),
      () => ports.gate?.().order);
    cost += t.paid;
    ruled = order ?? ruled;
    return { ...t, order };
  };
  const done = (t, faceless) => ({ ...t, costUsd: cost, faceless });
  const held = ports.gate?.();
  // a ruled work whose inputs changed buys nothing unasked either
  if (held?.order && !held.releases && !ports.files?.filed?.('first')) {
    const why = `ruled: ${held.order}`;
    const row = ports.held?.(why);
    throw row ? heldError(row, held.how) : new Error(`${why}; ${held.how}`);
  }
  let t = await run('first', () => ports.first(held?.order),
    { carried: held?.order });
  for (let n = 1; n <= CHANGES && !t.verdict.believed; n += 1) {
    const was = t;
    t = await run(`change-${n}`, () => ports.change(was,
      was.order ?? was.verdict.change), { carried: was.order });
  }
  if (t.verdict.believed) return done(t, false);
  ruled = await ports.spent?.() ?? ruled;
  const kinds = ports.gate?.().kinds ?? [];
  for (const [n, kind] of kinds.entries()) {
    const was = t;
    const order = was.order ?? ports.gate().order;
    if (!ports.files?.filed?.(`released-${n + 1}`)
      && ports.spend?.(`released-${n + 1}`) === false) break;
    t = await run(`released-${n + 1}`,
      ...released(ports, was, kind, order));
    if (t.verdict.believed) return done(t, kind === 'faceless');
  }
  // a released take that was refused is ruled on as well, never left open
  if (kinds.length) ruled = await ports.spent?.() ?? ruled;
  if (t.verdict.underage) throw new AgeRefused(
    'the takes may show someone under age');
  const why = 'no take reads as photographed: ' + t.verdict.change
    + (ruled ? `; ruled: ${ruled}` : '');
  const row = ports.held?.(why);
  const how = ports.gate?.().how;
  throw row ? heldError(row, how) : new Error(why + (how ? `; ${how}` : ''));
}
