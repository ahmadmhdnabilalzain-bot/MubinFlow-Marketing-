// The host's look at what was bought and never came back: every unfinished
// paid job whose time has come is looked at (reads only) and collected, in
// the one order of every paid call (paid-call.mjs), so it never buys. A
// send with no id gets its row. The record's lock makes one looker of two,
// and keeps the sweep off a make that is still running.
import fs from 'node:fs';
import path from 'node:path';
import { paidCall } from './paid-call.mjs';
import { holdIn } from './needed-file.mjs';
import { jobFolders } from './order-usage.mjs';
import { jobsRootDir, paidDirFor, paidJobsDir } from './paid-jobs.mjs';
import { gatedHttp, withUsage } from './usage.mjs';

const parsed = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const parsedOrNull = (file) => {
  try { return parsed(file); } catch { return null; }
};

/** A fal answer that is data, not a file: speech to text, the 3D steps. */
async function lookJson(_how, job, http) {
  const get = async (url) => {
    const r = await http({ method: 'GET', url, headers: {} });
    if (r.status >= 400) throw new Error(`HTTP ${r.status}`);
    return JSON.parse(Buffer.from(r.body).toString('utf8'));
  };
  try {
    const at = await get(job.status_url);
    if (at.status === 'FAILED') return { state: 'failed', why: 'it failed' };
    if (at.status !== 'COMPLETED') {
      return { state: 'working', why: 'not finished' };
    }
    const answer = await get(job.response_url);
    return { state: 'done', files: [Buffer.from(JSON.stringify(answer))] };
  } catch (e) {
    return { state: 'unknown', why: e.message };
  }
}

const LOOKERS = {
  json: lookJson,
  queue: async (how, job, http) => (await import(new URL(
    '../../packages/media-gen/src/paid-look.ts', import.meta.url).href))
    .lookPaid(how, job, http),
};

const never = async () => ({ state: 'unsent', no: {} });

/** The keys of the records under `dir`. */
const keys = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir)
  .filter((n) => /^[0-9a-f]+\.json$/.test(n))
  .map((n) => n.slice(0, -5)) : []);

/** The environment's folder and every order's own. */
const folders = (dir, root) => [...new Set([dir,
  ...jobFolders(root).map((f) => paidDirFor(f, null)).filter(Boolean)])];

/** The one record's look: its state, or nothing where none is due. */
async function takeUp(at, key, file, { now, reads }) {
  const rec = parsed(file);
  if (!rec?.home || rec.saved || !(rec.job || rec.unknown)) return undefined;
  if (rec.job && now() < Date.parse(rec.nextAt)) return undefined;
  const look = rec.job && LOOKERS[rec.how?.by];
  if (rec.job && !look) throw new Error(`no look for "${rec.how?.by}"`);
  const { job, dir: folder, service = 'website' } = rec.home;
  const got = await withUsage({ job, dir: folder, service,
    step: 'paid-sweep' }, () => paidCall({ jobs: at, key, now,
    // the record is the piece: the sweep only looks, and never sends
    piece: rec.piece ?? key, how: rec.how, kind: rec.how.kind, due: true,
    send: never, look: (j) => look(rec.how, j, reads) }));
  return got.state;
}

/** The record's row, filed in the job its folder belongs to (the host
 * files it on the team's page instead). */
function heldInJob(at, key, file, faults) {
  const home = parsedOrNull(file)?.home;
  const folder = home?.dir ?? at;
  const job = home?.job ?? path.basename(path.dirname(at));
  holdIn(folder, job, faults, `paid-record:${key}`);
}

/** One pass. Returns { key, state } of every record it took up. `now` and
 * `http` stand in for the clock and the network in tests. */
export async function sweepPaid({ dir = paidJobsDir(), now = Date.now,
  http, root = jobsRootDir(), told = heldInJob } = {}) {
  const out = [];
  const reads = http ?? gatedHttp;
  for (const [at, key] of folders(dir, root)
    .flatMap((f) => keys(f).map((k) => [f, k]))) {
    const file = path.join(at, `${key}.json`);
    // one record that throws is one row for a person; the next is taken up
    try {
      const got = await takeUp(at, key, file, { now, reads });
      if (got) out.push({ key, state: got });
      await told(at, key, file, []);
    } catch (e) {
      await told(at, key, file, [`unreadable: the paid record ${file} `
        + `cannot be taken up (${String(e?.message ?? e).slice(0, 200)}): `
        + 'what it bought is not collected; a person looks at it']);
      out.push({ key, state: 'unread' });
    }
  }
  return out;
}

