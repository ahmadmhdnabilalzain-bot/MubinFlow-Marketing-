// A floor piece the manager ruled against. The ruling goes to its maker,
// whose new piece the next judgement reads: the judge's yes ends it. A
// maker that will not take it, or a new piece still refused, holds the
// talk: that is filed, once, as the job's held row for the account manager
// (people/held.json). A person's words release it, by `talk-reopen.mjs`,
// which puts the ruling to the maker once more; a silent maker's is also
// asked again by the order's clock.
import fs from 'node:fs';
import path from 'node:path';
import { heldRow } from './held-row.mjs';
import { withOrderFile } from './sector-bar-door.mjs';
import { judgeSeats, talkShelf } from './talk-shelf.mjs';
import { held, reasked, reopen, silent } from './talk-ruling.mjs';

const shelfOf = (out) => talkShelf(path.dirname(path.resolve(out)));

/** Held by silence: a ruled talk's silent maker is marked by the engine
 * on the hold itself. */
const mute = (t) => silent(t)
  || t.turns.findLast((x) => x.refusal)?.silent === true;

/** The held row of the job, filed once a talk. */
function tell(a, t) {
  const root = process.env.MF_JOBS_ROOT;
  if (!root || !a.job) {
    console.log('  no jobs folder: the held row is not filed');
    return;
  }
  const file = path.join(root, a.job, 'people', 'held.json');
  const rows = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  if (rows.some((r) => r.matter === t.id)) return;
  const ruling = t.turns.findLast((x) => x.kind === 'ruling')?.text;
  const why = ruling ? `${t.ruler} ruled against it: ${ruling}`
    : t.turns.at(-1).text;
  // a silent manager has nobody above: the operations manager is told
  const top = t.turns.findLast((x) => x.refusal)?.by === t.ruler;
  const row = heldRow({ order: a.job, matter: t.id, seat: t.ruler ?? t.to,
    why: `${a.kind} ${a.subject} is held: ${why}`,
    at: new Date().toISOString() });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // the release opens the talk by the verdict file (talk-release.mjs)
  fs.writeFileSync(file, `${JSON.stringify([...rows,
    { ...row, verdict: path.resolve(a.out),
      ...(top && { to: 'operations-manager' }),
      ...(mute(t) && { clock: true }) }], null, 1)}\n`);
  console.log(`  ${row.why}`);
}

/** The ruled talk `talk` of the verdict `a`: the row where it is held,
 * else the ruling for the maker of the next piece. */
export function holdRuled(a, talk) {
  const t = shelfOf(a.out).get(talk.id) ?? talk;
  if (held(t)) return tell(a, t);
  console.log(`  ruled against: ${t.answer}\n  hand the piece the maker `
    + 'works again to the next judgement');
}

/** The order a judging is for: the one named, else the job's own. */
export function orderFileOf(a) {
  const root = process.env.MF_JOBS_ROOT;
  const job = root && a.job ? path.join(root, a.job, 'order.json') : '';
  const file = a.order ?? (job && fs.existsSync(job) ? job
    : process.env.MF_ORDER_FILE);
  return file ? path.resolve(file) : undefined;
}

/** `run` under that order, so that its website calls carry it. */
export const underOrder = (file, run) => (file
  ? withOrderFile(file, run) : run());

function checkOrderFile(out, file) {
  try { JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    throw new Error(`${out}: the verdict names no order file that can be `
      + `read (${file ?? 'none'}): judge the piece again with `
      + '--order <order.json>');
  }
}

/** What the gateway would refuse the maker's call for, asked for free. */
async function checkOrderNumber(out, job) {
  const { capRefusal } = await import('./usage.mjs');
  const why = capRefusal({ job, step: 'talk-ruling' }, 'anthropic');
  if (why) {
    throw new Error(`${out}: the verdict names no order number the maker `
      + `can be asked under (${why}): judge the piece again with --job`);
  }
}

/** The ruling where none came yet, then each side and the maker's take.
 * A manager silent again is held again. */
async function upAgain(out, t, seats) {
  const m = await import('../../packages/engine/src/marketing/index.ts');
  const shelf = shelfOf(out);
  const now = () => new Date().toISOString();
  try {
    shelf.put(await m.marketingTalkUp(t, seats, now, shelf.put));
  } catch (e) {
    const kept = shelf.get(t.id);
    if (!m.marketingTalkSilenced(kept).includes(kept.ruler)) throw e;
    shelf.put(m.marketingTalkMute(kept, kept.ruler, now()));
  }
}

/** The release of a held floor piece, from its verdict file: the words
 * are filed, or with `clock` nobody's are, and the ruling is put to the
 * maker once more. */
export async function reopenFloor(out, words, seats, clock) {
  const v = JSON.parse(fs.readFileSync(out, 'utf8'));
  const t = v.talk?.id && shelfOf(out).get(v.talk.id);
  if (!t) throw new Error(`${out}: its verdict has no kept talk`);
  // all checked before anything is filed: the maker is asked under this
  // order, and its call is booked to this order's number
  checkOrderFile(out, v.orderFile);
  if (!seats) await checkOrderNumber(out, v.jobNumber);
  const quiet = t.turns.findLast((x) => x.refusal)?.by;
  const freed = clock ? reasked(t, new Date().toISOString(), quiet)
    : reopen(t, words);
  shelfOf(out).put(freed);
  const ask = () => upAgain(out, freed,
    seats ?? judgeSeats({ job: v.jobNumber }));
  await withOrderFile(v.orderFile, ask);
  return t.id;
}
