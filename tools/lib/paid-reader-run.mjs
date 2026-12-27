// One run of one paid road: `<road> <root>`, MODE the provider, HOURS how
// far the clock stands on. Prints one line: { ok, why }.
import path from 'node:path';
import { real } from './paid-kill-fs.mjs';
import { readerFal } from './paid-reader-fal.mjs';

const [road, root] = process.argv.slice(2);
const off = Number(process.env.HOURS ?? 0) * 3_600_000;
const Real = Date;
globalThis.Date = class extends Real {
  constructor(...a) { super(...(a.length ? a : [Real.now() + off])); }
  static now() { return Real.now() + off; }
};
// the provider's polls are not waited for; the lock's beat is left alone
const later = globalThis.setTimeout;
globalThis.setTimeout = (f, ms, ...a) => later(f,
  ms > 100 && ms < 14_000 ? 0 : ms, ...a);
const http = readerFal(path.join(root, 'fal.log'));
globalThis.fetch = async (url, o = {}) => {
  const g = await http({ url: String(url), method: o.method ?? 'GET' });
  return new Response(g.body, { status: g.status, headers: g.headers });
};
const work = path.join(root, 'work');
const jobs = path.join(work, 'jobs');
Object.assign(process.env, { MF_JOBS_ROOT: jobs, FAL_KEY: 'stand-in',
  MARKETING_PAID_JOBS: path.join(work, 'paid-jobs') });
const { ROADS } = await import('./paid-kill-roads.mjs');
let out;
try {
  await ROADS[road]({ jobs, work, http });
  out = { ok: true };
} catch (e) {
  out = { ok: false, why: String(e?.message ?? e) };
}
real.writeSync(1, `\n@@${JSON.stringify(out)}\n`);
process.exit(0);
