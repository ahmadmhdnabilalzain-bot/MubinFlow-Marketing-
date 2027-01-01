// A floor piece the manager ruled against. The ruling goes to its maker,
// whose new piece the next judgement reads: the judge's yes ends it. A
// maker that will not take it, or a new piece still refused, holds the
// talk: that is filed, once, as the job's held row for the account manager
// (people/held.json). A person's words release it, by `talk-reopen.mjs`,
// which puts the ruling to the maker once more; a silent maker's is also
// asked again by the order's clock.
import { heldForRuler } from './ruler-quiet.mjs';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { heldList, writeList } from './held-list.mjs';
import { keepHandIn } from './hand-in-note.mjs';
import { commandNow } from './hand-in.mjs';
import { heldRow } from './held-row.mjs';
import { withOrderFile } from './sector-bar-door.mjs';
import { askAgain, judgeSeats, plain, talkShelf }
  from './talk-shelf.mjs';
import { held, reopen, silentHeld } from './talk-ruling.mjs';
import { rowGoneIn } from './held-file.mjs';
import { goesOn, owedYes, unasked, unlifted, waits }
  from './talk-state.mjs';
import { refusedWhy } from './lift-words.mjs';
import { liftFiled } from './talks.mjs';
import { jobHome } from './job-home.mjs';
import { SERVICE_OF_KIND } from './service-of-kind.mjs';

const shelfOf = (out) => talkShelf(path.dirname(path.resolve(out)));

/** The job's people folder: in the job's own folder, where its order's
 * other rows are read, so that one talk never has two. */
const peopleOf = (root, job) => path.join(jobHome(root, job), 'people');

/** The held row of the job, filed once a talk. */
export function standRow(a, t) {
  const root = a.root ?? process.env.MF_JOBS_ROOT;
  if (!root || !a.job) {
    console.log('  no jobs folder: the held row is not filed');
    return;
  }
  const file = path.join(peopleOf(root, a.job), 'held.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // read and written in one turn of the list's lock
  withFile(file, () => fileRow(file, a, t));
}

/** The floor's row of talk `t` of `a`, once. */
function fileRow(file, a, t) {
  const rows = heldList(file, a.job) ?? [];
  if (rows.some((r) => r.matter === t.id)) return;
  const ruling = t.turns.findLast((x) => x.kind === 'ruling')?.text;
  const why = unlifted(t) ? refusedWhy(t)
    : ruling ? `${t.ruler} ${t.stands ? 'let it stand'
      : 'ruled against it'}: ${ruling}` : t.turns.at(-1).text;
  // a silent manager has nobody above: the operations manager is told
  const top = t.turns.findLast((x) => x.refusal)?.by === t.ruler;
  const row = heldRow({ order: a.job, matter: t.id, seat: t.ruler ?? t.to,
    why: `${[a.kind, a.subject].filter(Boolean).join(' ')
      || `the floor piece of ${t.id}`} is held: ${why}`,
    // this is the talk's one row: the sweep rewrites it, adding no other
    talk: t.id, owner: 'talk',
    at: new Date().toISOString() });
  // the release opens the talk by the verdict file (talk-release.mjs)
  // the order's clock asks a silent talk again (held-sweep.mjs)
  // a silent maker of a confirmed ruling is marked on the hold itself,
  // and so is one a stopped run left short of its confirmations
  const quiet = silentHeld(t) || !held(t)
    || t.turns.findLast((x) => x.refusal)?.silent === true
    || (t.ruler !== undefined && !t.turns.some((x) => x.kind === 'ruling'));
  writeList(file, [...rows, { ...row, verdict: path.resolve(a.out),
    ...(top && { to: 'operations-manager' }),
    ...(quiet && { clock: true }) }]);
  console.log(`  ${row.why}`);
}

/** The floor's "stands" is put to the two seats, as on every road, and
 * what they said is filed on the talk. */
export const liftFloor = (shelf, t, seats) => liftFiled(t, {
  lift: seats.lift, work: t.question, put: (x) => shelf.put(x) });

/** What identifies the piece judged: the bytes of each file named. */
export function piecePrint(ours) {
  const one = (x) => (fs.existsSync(x) && fs.statSync(x).isFile()
    ? fs.readFileSync(x) : String(x));
  const hash = createHash('sha256');
  for (const x of [ours].flat()) hash.update(one(x));
  return hash.digest('hex');
}

/** A "stands" refuses its bytes for ever: another piece that passes closes
 * the talk, and the refused bytes back open it again. */
function refusedBytes(shelf, t, print, outcome) {
  if (!print || (t.lifted !== false && t.back !== true)) return t;
  const refused = t.refused ?? [print];
  let now = { ...t, refused };
  if (refused.includes(print)) {
    const { acted: _a, answered: _b, ...open } = now;
    if (t.answered) now = open;
  } else if (outcome === 'pass' && !t.acted) {
    now = { ...now, acted: new Date().toISOString(), answered: print };
  }
  shelf.put(now);
  return now;
}

/** A verdict whose talk was let stand, once the seats have said what that
 * lifts, and once the bytes judged are held against what was refused.
 * `deps`: the judging's own shelf and seats. */
export async function askedIfStands(v, { talks, seats }, print) {
  let t = v.talk && (talks.get(v.talk.id) ?? v.talk);
  if (!t) return v;
  if (unasked(t) && seats.lift) t = await liftFloor(talks, t, seats);
  return { ...v, talk: plain(refusedBytes(talks, t, print, v.outcome)) };
}

/** The ruled talk `talk` of the verdict `a`: the row where it is held,
 * else the ruling for the maker of the next piece. A piece still waited
 * for keeps its row too: a floor job may have no clock to notice. Words
 * close nothing: the row goes when the piece is handed in. */
export function holdRuled(a, talk, seats) {
  const t = shelfOf(a.out).get(talk.id) ?? talk;
  // a "stands" nothing lifted, or nobody has looked at, holds with a row
  if (unasked(t) && seats) {
    return liftFloor(shelfOf(a.out), t, seats)
      .then((now) => holdRuled(a, now));
  }
  if (held(t) || unlifted(t) || unasked(t) || owedYes(t)) {
    return standRow(a, t);
  }
  // no longer held, so its row goes; a stopped ruling keeps it
  const root = a.root ?? process.env.MF_JOBS_ROOT;
  if (t.stopped === undefined && root && a.job) {
    rowGoneIn(peopleOf(root, a.job), t.id.split('#')[0]);
  }
  if (goesOn(t)) return undefined;
  // whoever tells of this talk says how the new piece is handed in
  keepHandIn(path.dirname(path.resolve(a.out)), t.id, commandNow(a.order
    ? { MF_ORDER_FILE: a.order } : {}));
  console.log(`  ruled against: ${t.answer}\n  hand the piece the maker `
    + 'works again to the next judgement');
  return waits(t) ? standRow(a, t) : undefined;
}

/** The order a judging is for: the one named, else the job's own. */
export function orderFileOf(a) {
  if (a.order) return path.resolve(a.order);
  const root = process.env.MF_JOBS_ROOT;
  const own = root && a.job
    ? path.join(jobHome(root, a.job), 'order.json') : '';
  const file = own && fs.existsSync(own) ? own : process.env.MF_ORDER_FILE;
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

/** The seat a release is signed with; a made-up name is never filed. */
async function releaser(out, by) {
  const { MarketingAgentId } = await import(
    '../../packages/contract/src/marketing-org.ts');
  if (MarketingAgentId.safeParse(by).success) return by;
  throw new Error(`${out}: the release names no seat (${by ?? 'none'}): `
    + 'say who releases it (--by <seat>)');
}

/** The clock's asking: only the confirmations still missing, on the
 * come-back rhythm; no words are filed and nothing is made. */
async function comeBack(v, t, seats, put) {
  const s = seats ?? judgeSeats({ job: v.jobNumber });
  const at = new Date().toISOString();
  put(await withOrderFile(v.orderFile,
    () => askAgain(v.jobNumber, s)(t, at, put)));
}

/** The person's release: their words are filed, then whoever is still
 * missing is asked, and the maker takes the ruling up. Silence to it all
 * holds the talk again. */
async function release(v, t, seats, put, words, by) {
  // a side the engine counted silent has nothing to reopen: the words
  // filed as released start its askings afresh
  const freed = plain(held(t) || !owedYes(t) || t.turns.at(-1)?.reasked
    ? reopen(t, words, by) : { ...t, turns: [...t.turns, { by,
      kind: 'event', text: words, at: new Date().toISOString(),
      released: true }] });
  put(freed);
  const engine = await import(
    '../../packages/engine/src/marketing/index.ts');
  const now = () => new Date().toISOString();
  let last = freed;
  const keep = (x) => put(last = x);
  let after;
  try {
    after = await withOrderFile(v.orderFile, () => engine.marketingTalkUp(
      freed, seats ?? judgeSeats({ job: v.jobNumber }), now, keep));
  } catch (e) {
    // a silent manager is no error to the person: held for the clock
    after = heldForRuler(engine, last, now(), e, freed);
  }
  put(engine.marketingTalkEnded(after, now()));
}

/** The release of a held floor piece, from its verdict file; `by` is the
 * seat that releases it, `clock` the come-back that nobody releases. */
export async function reopenFloor(out, words, seats, { by, clock } = {}) {
  const v = JSON.parse(fs.readFileSync(out, 'utf8'));
  const t = v.talk?.id && shelfOf(out).get(v.talk.id);
  if (!t) throw new Error(`${out}: its verdict has no kept talk`);
  const who = clock ? undefined : await releaser(out, by);
  // all checked before anything is filed: the maker is asked under this
  // order, and its call is booked to this order's number
  checkOrderFile(out, v.orderFile);
  if (!seats) await checkOrderNumber(out, v.jobNumber);
  const { put } = shelfOf(out);
  const ask = async () => {
    // a "stands" one seat has not answered: the clock asks the two again
    if (clock && t.liftWaits) await askSeats(v, t, seats, shelfOf(out));
    else if (clock) await comeBack(v, t, seats, put);
    else await release(v, t, seats, put, words, who);
    await lookedAt(out, v, t.id, seats);
  };
  await (seats ? ask() : underVerdict(v, ask));
  return t.id;
}

/** A command line has no usage of its own: the seats are asked on the
 * verdict's job, for its order's service or else its piece kind's. */
async function underVerdict(v, fn) {
  const { withUsage } = await import('./usage.mjs');
  const order = JSON.parse(fs.readFileSync(v.orderFile, 'utf8'));
  return withUsage({ job: v.jobNumber, service: order.services
    ?? order.service ?? SERVICE_OF_KIND[v.kind] }, fn);
}

/** A "stands" a release or the clock reached: the floor has no next run
 * of its own, so the two seats are asked here. */
async function lookedAt(out, v, id, seats) {
  const shelf = shelfOf(out);
  const now = shelf.get(id);
  if (unasked(now)) await askSeats(v, now, seats, shelf);
}

async function askSeats(v, t, seats, shelf) {
  const s = seats ?? judgeSeats({ job: v.jobNumber });
  if (s.lift) {
    await withOrderFile(v.orderFile, () => liftFloor(shelf, t, s));
  }
}
