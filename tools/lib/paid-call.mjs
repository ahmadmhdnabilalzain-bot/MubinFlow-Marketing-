// The one order of every paid call, on every road: under the work's lock,
// saved bytes first, then the job by its id, and only then a send.
//   intended -> sent (the job's id) -> arrived (its bytes, whole) -> let go
//   by the piece that filed them.
// States are declared, never read from words: done, working, unknown,
// failed, lost. A job with an id is asked for until the provider says done
// or failed; a look is never a try and never a purchase. A send with no id
// is lost: never sent again by itself, held until a person's release, which
// buys exactly one more. Every held state files one row.
import './ts-load.mjs';
import { fileHeldIn, rowGoneIn } from './held-file.mjs';
import { LOST } from './paid-asks.mjs';
import fs from 'node:fs';
import { marking } from './paid-mark.mjs';
import { collecting, lookingOnly, placeNow, placeUnder }
  from './paid-place.mjs';
import { badBytes } from './paid-bytes.mjs';
import { claim, letGo, PAID_KEEP_MS, paidDirFor, paidJobsDir, savedPaid,
  savePaid }
  from './paid-jobs.mjs';
import { dueAfter } from './talk-due.mjs';
import { bookOwed, jobDir, usageContext } from './usage.mjs';

/** Failures the provider names before the work is held. */
export const MOST_FAILED = 2;
/** The failed look from which a row stands. */
export const ROW_FROM = 3;
const SEAT = 'generation-specialist';

function home() {
  const c = usageContext();
  const root = c.root ?? process.env.MF_JOBS_ROOT;
  if (!c.job) return null;
  const dir = c.dir ?? (root ? jobDir(root, c.job) : null);
  return dir && { dir, job: c.job, service: c.service };
}

/** One row a matter for the Account Manager, where the job has a folder.
 * `lost` marks a send with no answer: its step is held until answered. */
export function holdRow(matter, why, at = home(), lost = false) {
  if (at) {
    fileHeldIn(at.dir, { order: at.job, matter, seat: SEAT, why,
      ...(lost && { lost }) });
  }
}

/** The row of a send that went out with no known end, where whoever is
 * refused beside it finds none: its release is the only way on. */
export const unknownRow = ({ key, home: at }) =>
  holdRow(`paid:${key}`, LOST, at, true);

const freed = (matter, at = home()) => at && rowGoneIn(at.dir, matter);

/** A person's release, whatever held the send: exactly one more may go,
 * and if that one fails too it is held again. A job already sent is only
 * looked at, so there is nothing to release. */
/** True where this call let one more send go. With `answer`, the record
 * keeps it through every send: the same answer lets no second one go. */
export function releasePaid(matter, dir = paidJobsDir(), answer) {
  const open = claim(dir, matter.replace(/^paid:/, ''));
  try {
    const rec = open.rec;
    if (!rec || rec.job || rec.saved
      || answer && rec.freedBy === answer) return false;
    // whose it is stays on the record: it is found by it, take and all
    const { home: of, how, place, piece, placed, asked } = rec;
    const freedBy = answer ?? rec.freedBy;
    open.put({ home: of, how, place, piece, placed, asked,
      ...(freedBy && { freedBy }), released: true,
      failed: MOST_FAILED - 1 });
    return true;
  } finally {
    open.done();
  }
}

/** When the host's clock is next due, `since` the first time. */
function clock(rec, now = Date.now()) {
  const since = rec.since ?? new Date(now).toISOString();
  const passed = (now - Date.parse(since)) / 60_000;
  let n = 0;
  while (dueAfter(n) <= passed) n += 1;
  return { since, nextAt: new Date(Date.parse(since)
    + dueAfter(n) * 60_000).toISOString() };
}

/** The place in plain words for a row; a bare hash says nothing. */
const named = (piece) => (/^[0-9a-f]{32,}$/.test(piece) ? ''
  : ` (waiting: ${String(piece).replace(/^\/.*\/(?=[^/]+\/[^/]+$)/, '')})`);

const refusal = (state, why) => ({ state, why,
  no: { ok: false, code: 'render-refused', message: why } });

/** What each way of not getting the file does: the one table, for every
 * road. `x.failed` counts the provider's failures of this work. */
const OUTCOME = {
  // surely never left: no try, nothing bought, tried again by the clock
  unsent(x, got, rec) {
    x.open.put({ failed: x.failed, ...clock(rec, x.now()) });
    const why = got.no?.code === 'not-connected'
      ? `the key or the account was refused: ${got.why}` : got.why;
    x.row(`not sent, it is tried again: ${why}`);
    return got;
  },
  // the provider will not take this request: held at once, in its words
  refused(x, got) {
    const why = `the provider refused it: ${got.why}`;
    x.open.put({ refused: why, failed: x.failed });
    x.row(why);
    return got;
  },
  // one try gone; at the last of them it is held
  failed(x, got) {
    x.failed += 1;
    const why = `paid, provider says failed: ${got.why}`;
    x.open.put({ failed: x.failed, why });
    if (x.failed >= MOST_FAILED) x.row(why);
    return got;
  },
  // out, and no id came back: never sent again by itself
  lost(x, got) {
    x.row(LOST, true);
    return { state: 'lost', why: `${got.why ? `${got.why}; ` : ''}${LOST}` };
  },
  // at the provider and not here yet: asked again, told from the third
  waiting(x, got, rec) {
    const looks = (rec.looks ?? 0) + 1;
    const at = clock(rec, x.now());
    x.open.put({ job: x.job, failed: x.failed, looks, ...at,
      keepMs: PAID_KEEP_MS });
    if (looks >= ROW_FROM) {
      x.row(`paid, still working since ${at.since}: ${got.why}`);
    }
    return got;
  },
};

/** The saved files of a record, or null. An answer with no job id has one
 * file, written whole the moment it came: it is proof on its own. */
function keptFiles(record, rec) {
  if (rec.inline) return rec.inline.map((b) => Buffer.from(b, 'base64'));
  if (rec.saved) return savedPaid(record, rec.saved, true);
  return record && rec.unknown ? savedPaid(record, 1) : null;
}

/** Files what came, whole. */
function arrived(x, got, more) {
  if (x.record) {
    // an answer that owes its log line is kept whole with it, in one write
    if (more.owed) {
      x.open.put({ unknown: true, failed: x.failed, owed: more.owed,
        inline: got.files.map((f) => f.toString('base64')) });
    }
    savePaid(x.record, got.files);
    x.open.put({ ...more, saved: got.files.length, keepMs: PAID_KEEP_MS });
  }
  freed(x.matter);
  return got;
}

/** One look at a job already sent: files it whole, or says where it is. */
async function looked(x, job, rec) {
  x.job = job;
  const got = await x.look(job);
  if (got.state === 'failed') return OUTCOME.failed(x, got);
  if (got.state !== 'done') return OUTCOME.waiting(x, got, rec);
  const bad = got.files.map((f, i) => badBytes(f, x.kind,
    got.lengths?.[i])).find(Boolean);
  if (bad) {
    const why = `what came back is not the whole file (${bad}): it is `
      + 'fetched again from the same job, not bought again';
    return OUTCOME.waiting(x, { state: 'unknown', why, no: { ok: false,
      code: 'render-refused', chargeUnknown: true, message: why } }, rec);
  }
  return { ...arrived(x, got, { job,
    ...(got.units ? { units: got.units } : {}) }), job };
}

/** One send, marked as it leaves, and what it came to. */
async function sendOnce(x, rec) {
  // the id first, before any log; the line still owed stays with it
  const named = (job, owed) => x.open.put({ job, owed, failed: x.failed,
    ...clock({}, x.now()), keepMs: PAID_KEEP_MS });
  const out = await marking(() => x.open.put({ unknown: true,
    failed: x.failed }), x.send, named);
  try {
    return await came(x, rec, out);
  } finally {
    out.log?.();
  }
}

/** What a send came to: kept before its answer's line is logged. */
async function came(x, rec, { got: sent, marked, owed }) {
  if (sent.state === 'lost' && marked) return OUTCOME.lost(x, sent);
  if (sent.no) {
    const state = sent.state === 'refused' ? 'refused' : 'unsent';
    return OUTCOME[state](x, { ...sent, state,
      why: sent.why ?? sent.no.message }, rec);
  }
  if (sent.done) {
    // paid, and there is no job to fetch it from again
    const bad = sent.done.map((f) => badBytes(f, x.kind)).find(Boolean);
    if (bad) return OUTCOME.lost(x, { why: bad });
    return arrived(x, { state: 'done', files: sent.done },
      owed ? { owed } : {});
  }
  // sent: the host's sweep looks at it from ten minutes on
  x.open.put({ job: sent.job, ...(owed && { owed }), failed: x.failed,
    ...clock({}, x.now()), keepMs: PAID_KEEP_MS });
  return looked(x, sent.job, {});
}

/** `x`: { open (the claim), record ('' where nothing is kept), matter,
 * kind (badBytes), send() -> { job } | { done: files } | { no, why,
 * state: 'unsent' | 'refused' | 'lost' }, look(job) -> { state, files,
 * lengths, units, why } }. Returns { state, files, units, why, no, after
 * (sent after a release) }. */
async function ordered(x) {
  let rec = x.open.rec ?? {};
  // a line a run died owing is booked, once, however the record goes on
  const at = rec.owed && (rec.home?.dir ?? home()?.dir);
  if (at) bookOwed(at, rec.owed);
  // one name, one request: another's answer is never served for it
  // (other words collect what was bought and is not filed yet)
  const changed = rec.asked && x.asked && rec.asked !== x.asked;
  const paid = rec.job || rec.saved || rec.unknown;
  // a try that bought nothing holds nothing against other words
  if (changed && !paid) rec = { failed: rec.failed, released: rec.released };
  if (changed && paid && !(collecting() && (rec.job || rec.saved))) {
    const why = 'what is on file under this name was asked with other words '
      + 'or files: held, nothing served and nothing bought';
    x.row(why);
    return refusal('refused', why);
  }
  x.failed = rec.failed ?? 0;
  const kept = keptFiles(x.record, rec);
  if (kept) {
    freed(x.matter);
    return { state: 'done', files: kept, units: rec.units, job: rec.job };
  }
  if (rec.job) {
    // the sweep looks when due, and never sends
    if (x.due && x.now() < Date.parse(rec.nextAt)) {
      return { state: 'working' };
    }
    const got = await looked(x, rec.job, rec);
    if (got.state !== 'failed' || x.failed >= MOST_FAILED || x.due) {
      return got;
    }
  } else if (rec.unknown) {
    return OUTCOME.lost(x, {});
  } else if (rec.refused) {
    x.row(rec.refused);
    return refusal('refused', rec.refused);
  } else if (x.failed >= MOST_FAILED && !rec.released) {
    x.row(rec.why);
    return refusal('failed', rec.why);
  }
  const look = lookingOnly();
  if (look) {
    look.none = true;
    return refusal('unsent', 'nothing is on file for this take, and it was '
      + 'only looked for');
  }
  for (;;) {
    const got = await sendOnce(x, rec);
    // a failure the provider names: a second at once, then held
    if (got.state !== 'failed' || x.failed >= MOST_FAILED) {
      return rec.released ? { ...got, after: 1 } : got;
    }
  }
}

/** `ordered`, under the lock of `key` in `jobs` (none: nothing is kept).
 * `record` of the answer is what its caller lets go of once it has filed
 * what it made. */
export async function paidCall({ jobs, key, piece, limit = 900_000,
  now = Date.now, ...x }) {
  // without a folder to write in and a piece to name, nothing may be bought
  if (!jobs || !piece) {
    return refusal('unsent', 'a paid ask names its jobs folder and its '
      + `piece: ${jobs ? 'the piece' : 'the folder'} is missing, so nothing `
      + 'was sent');
  }
  jobs = paidDirFor(home()?.dir, jobs);
  const row = (why, lost) => holdRow(`paid:${key}`,
    `${why}${named(piece)}`, home(), lost);
  // only the folder: a record that cannot be read has its own row
  try {
    fs.mkdirSync(jobs, { recursive: true });
  } catch (e) {
    const why = 'the folder for paid records cannot be written ('
      + `${e.code ?? e.message}): nothing was bought`;
    row(why);
    return refusal('unsent', why);
  }
  let open = claim(jobs, key);
  // the other run's answer is waited for, then read, never bought again;
  // no longer than the ask itself may take, and a minute
  const until = Date.now() + limit + 60_000;
  while (open.busy && placeNow() && Date.now() < until) {
    await new Promise((done) => setTimeout(done, 200));
    open = claim(jobs, key);
  }
  // an ask named by its words alone is not waited for: it has its row,
  // which goes when the other run files what it made
  if (open.busy && !placeNow()) {
    row('another run is making this now: nothing was '
      + 'bought twice');
    return { state: 'busy' };
  }
  if (open.busy) {
    const why = 'another run has held this ask too long: nothing was bought';
    row(why);
    return refusal('busy', why);
  }
  try {
    const record = jobs ? `${jobs}/${key}` : '';
    // every record says whose it is and how to look: the sweep needs both
    const put = (next) => open.put({ home: home(), how: x.how,
      // an ask with a place, whoever passed it, is kept after filing: a
      // death before the file, or a second run, finds it there
      ...((placeNow() || x.placed) && { placed: true }),
      piece, ...(placeUnder() && { place: placeUnder() }),
      ...(open.rec?.freedBy && { freedBy: open.rec.freedBy }),
      ...(x.asked && { asked: x.asked }), ...next });
    const got = await ordered({ ...x, now, open: { ...open, put }, record,
      matter: `paid:${key}`, row });
    return { ...got, record };
  } finally {
    open.done();
  }
}

export { letGo };
