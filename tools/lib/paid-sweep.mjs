// The host's look at what was bought and never came back: every unfinished
// paid job whose time has come is looked at (reads only) and collected, in
// the one order of every paid call (paid-call.mjs), so it never buys. A
// send with no id gets its row. The record's lock makes one looker of two,
// and keeps the sweep off a make that is still running.
import fs from 'node:fs';
import path from 'node:path';
import { paidCall } from './paid-call.mjs';
import { jobFolders } from './order-usage.mjs';
import { jobsRootDir, paidDirFor, paidJobsDir } from './paid-jobs.mjs';
import { gatedHttp, withUsage } from './usage.mjs';

const read = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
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

/** One pass. Returns { key, state } of every record it took up. `now` and
 * `http` stand in for the clock and the network in tests. */
export async function sweepPaid({ dir = paidJobsDir(), now = Date.now,
  http, root = jobsRootDir() } = {}) {
  const out = [];
  const reads = http ?? gatedHttp;
  for (const [at, key] of folders(dir, root)
    .flatMap((f) => keys(f).map((k) => [f, k]))) {
    const rec = read(path.join(at, `${key}.json`));
    if (!rec?.home || rec.saved || !(rec.job || rec.unknown)) continue;
    if (rec.job && now() < Date.parse(rec.nextAt)) continue;
    const { job, dir: folder, service = 'website' } = rec.home;
    const got = await withUsage({ job, dir: folder, service,
      step: 'paid-sweep' }, () => paidCall({ jobs: at, key, now,
      // the record is the piece: the sweep only looks, and never sends
      piece: rec.piece ?? key, how: rec.how, kind: rec.how.kind, due: true,
      send: never,
      look: (job) => LOOKERS[rec.how.by](rec.how, job, reads) }));
    out.push({ key, state: got.state });
  }
  return out;
}

