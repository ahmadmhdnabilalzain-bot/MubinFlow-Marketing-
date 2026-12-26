// The one order of every paid call, on every road: under the work's lock,
// saved bytes first, then the job by its id, and only then a send.
//   intended -> sent (the job's id) -> arrived (its bytes, whole) -> let go
//   by the piece that filed them.
// States are declared, never read from words: done, working, unknown,
// failed, lost. A job with an id is asked for until the provider says done
// or failed; a look is never a try and never a purchase. A send with no id
// is lost: never sent again by itself, held until a person's release, which
// buys exactly one more. Every held state files one row.
import { fileHeldIn, rowGoneIn } from './held-file.mjs';
import { LOST } from './paid-asks.mjs';
import { marking } from './paid-mark.mjs';
import { badBytes } from './paid-bytes.mjs';
import { claim, letGo, PAID_KEEP_MS, paidJobsDir, savedPaid, savePaid }
  from './paid-jobs.mjs';
import { jobDir, usageContext } from './usage.mjs';

/** Minutes to the next look after the 1st, 2nd, 3rd failure and on. */
export const LOOK_AGAIN = [10, 60, 360];
/** The failed look from which a row stands. */
export const ROW_FROM = 3;
const SEAT = 'generation-specialist';

function home() {
  const c = usageContext();
  const root = c.root ?? process.env.MF_JOBS_ROOT;
  if (!c.job) return null;
  const dir = c.dir ?? (root ? jobDir(root, c.job) : null);
  return dir && { dir, job: c.job };
}

/** One row a matter for the Account Manager, where the job has a folder. */
export function holdRow(matter, why, at = home()) {
  if (at) {
    fileHeldIn(at.dir, { order: at.job, matter, seat: SEAT, why });
  }
}

const freed = (matter, at = home()) => at && rowGoneIn(at.dir, matter);

/** A person's release of a lost send: exactly one more may go. */
export function releasePaid(matter, dir = paidJobsDir()) {
  const open = claim(dir, matter.replace(/^paid:/, ''));
  try {
    if (open.rec?.unknown) open.put({ released: true });
  } finally {
    open.done();
  }
}

/** The saved files of a record, or null. An answer with no job id has one
 * file, written whole the moment it came: it is proof on its own. */
function keptFiles(record, rec) {
  if (rec.saved) return savedPaid(record, rec.saved);
  return record && rec.unknown ? savedPaid(record, 1) : null;
}

/** One look at a job already sent: files it whole, or says where it is. */
async function looked(x, job, rec) {
  const got = await x.look(job);
  if (got.state === 'done') {
    const bad = got.files.map((f, i) => badBytes(f, x.kind,
      got.lengths?.[i])).find(Boolean);
    if (!bad) {
      if (x.record) {
        savePaid(x.record, got.files);
        x.open.put({ job, saved: got.files.length, keepMs: PAID_KEEP_MS,
          ...(got.units ? { units: got.units } : {}) });
      }
      freed(x.matter);
      return { ...got, job };
    }
    return waiting(x, job, rec, { state: 'unknown', why: bad,
      no: { ok: false, code: 'render-refused', chargeUnknown: true,
        message: `what came back is not the whole file (${bad}): it is `
          + 'fetched again from the same job, not bought again' } });
  }
  if (got.state === 'failed') {
    x.open.drop();
    holdRow(x.matter, `paid, provider says failed: ${got.why}`);
    return got;
  }
  return waiting(x, job, rec, got);
}

/** Still open at the provider: counted, and told from the third time. */
function waiting(x, job, rec, got) {
  const looks = (rec.looks ?? 0) + 1;
  const since = rec.since ?? new Date().toISOString();
  const wait = LOOK_AGAIN[Math.min(looks, LOOK_AGAIN.length) - 1];
  x.open.put({ job, looks, since, keepMs: PAID_KEEP_MS,
    nextAt: new Date(Date.now() + wait * 60_000).toISOString() });
  if (looks >= ROW_FROM) {
    holdRow(x.matter, `paid, still working since ${since}: ${got.why}`);
  }
  return got;
}

const lost = (x, why) => {
  holdRow(x.matter, LOST);
  return { state: 'lost', why: `${why ? `${why}; ` : ''}${LOST}` };
};

/** `x`: { open (the claim), record ('' where nothing is kept), matter,
 * kind (badBytes), send() -> { job } | { done: files, lengths } |
 * { no, state: 'unsent' | 'refused' | 'lost' }, look(job) -> { state,
 * files, lengths, units, why } }. Returns { state, files, units, why, no,
 * again (nothing was sent by this run), after (sent after a release) }. */
async function ordered(x) {
  const rec = x.open.rec ?? {};
  const kept = keptFiles(x.record, rec);
  if (kept) {
    freed(x.matter);
    return { state: 'done', files: kept, units: rec.units, job: rec.job };
  }
  if (rec.job) return looked(x, rec.job, rec);
  if (rec.unknown) return lost(x);
  const released = rec.released === true;
  const out = await marking(() => x.open.put({ unknown: true }), x.send);
  let sent = out.got;
  if (sent.state === 'lost') {
    if (out.marked) return lost(x, sent.why);
    sent = { ...sent, state: 'unsent' };
  }
  if (sent.no) {
    if (sent.state === 'exhausted') holdRow(x.matter, sent.no.message);
    // surely not taken, or turned away: nothing is owed
    if (released) x.open.put({ released }); else x.open.drop();
    return sent;
  }
  if (sent.done) {
    const bad = sent.done.map((f) => badBytes(f, x.kind)).find(Boolean);
    // paid, and there is no job to fetch it from again
    if (bad) return lost(x, bad);
    if (x.record) {
      savePaid(x.record, sent.done);
      x.open.put({ saved: sent.done.length, keepMs: PAID_KEEP_MS });
    }
    freed(x.matter);
    return { state: 'done', files: sent.done, after: released ? 1 : 0 };
  }
  x.open.put({ job: sent.job, keepMs: PAID_KEEP_MS });
  const got = await looked(x, sent.job, {});
  return { ...got, after: released ? 1 : 0 };
}

/** `ordered`, under the lock of `key` in `jobs` (none: nothing is kept).
 * `record` of the answer is what its caller lets go of once it has filed
 * what it made. */
export async function paidCall({ jobs, key, ...x }) {
  const open = claim(jobs, key);
  if (open.busy) return { state: 'busy' };
  try {
    const record = jobs ? `${jobs}/${key}` : '';
    const got = await ordered({ ...x, open, record,
      matter: `paid:${key}` });
    return { ...got, record };
  } finally {
    open.done();
  }
}

export { letGo };
