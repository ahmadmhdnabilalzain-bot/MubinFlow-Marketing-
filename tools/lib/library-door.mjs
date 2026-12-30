// The one door into the design library (LEDGER 5ad): a design enters
// only when our own seats made it with their guides opened, its pictures
// were generated, the creative director passed it and the owner said
// yes. The counts of the day the door was built are the most that may
// stand without such a record, so no hand-made design adds to them.
import { jobHome } from './job-home.mjs';
import fs from 'node:fs';
import path from 'node:path';

/** What each kind held on 23 December 2026. Never raised. */
export const HELD_AT_FIRST = Object.freeze({ template: 0, section: 16,
  component: 106, shader: 251 });
/** Kinds that always show a scene, a product or a place. */
const PICTURED = ['template', 'section'];
const REVIEWER = 'creative-director';

/** The calls of a job by their id, from its own usage file. */
export function callsOf(root, job) {
  if (!/^[\w-]+$/.test(job ?? '')) return new Map();
  const dir = jobHome(path.join(root, 'jobs'), job);
  const f = path.join(dir, 'usage.jsonl');
  if (!fs.existsSync(f)) return new Map();
  return new Map(fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)
    .map((l) => JSON.parse(l)).map((r) => [r.callId, r]));
}

const good = (r) => r?.outcome === 'ok';
const guided = (r) => (r?.pool?.guides?.opened ?? []).length > 0;

function madeFaults(d, calls) {
  const rows = (d.made ?? []).map((id) => calls.get(id));
  if (!rows.length) return ['no call of our seats made it'];
  if (!rows.every(good)) return ['a making call is not in the job\'s usage'];
  return rows.every(guided) ? [] : ['a making call opened no guide'];
}

function pictureFaults(d, calls) {
  const rows = (d.pictures ?? []).map((id) => calls.get(id));
  if (!rows.length) {
    return PICTURED.includes(d.kind) || d.shows !== 'no object'
      ? ['no generated picture'] : [];
  }
  return rows.every((r) => good(r) && r.units?.images > 0
    && r.provider !== 'anthropic') ? []
    : ['a picture is not a generated one of the job'];
}

function reviewFaults(d, calls) {
  const r = calls.get(d.review?.call);
  if (!good(r) || r.role !== REVIEWER || !guided(r)) {
    return ['no review by the creative director with guides opened'];
  }
  return d.review.passed === true ? [] : ['the review did not pass it'];
}

/** The owner's yes is his own words, quoted in the ledger. */
const yesFaults = (d, ledger) => (d.yes?.length > 2
  && ledger.includes(`"${d.yes}"`) ? [] : ['no yes of the owner on file']);

/** Why the library breaks 5ad; [] when it stands. */
export function doorFaults({ ours, designs, callsFor, ledger }) {
  const out = [];
  for (const d of designs) {
    const calls = callsFor(d.job);
    for (const why of [...madeFaults(d, calls), ...pictureFaults(d, calls),
      ...reviewFaults(d, calls), ...yesFaults(d, ledger)]) {
      out.push(`${d.kind} ${d.id}: ${why}`);
    }
  }
  for (const [kind, n] of Object.entries(ours)) {
    const own = new Set(designs.filter((d) => d.kind === kind)
      .map((d) => d.id)).size;
    const most = (HELD_AT_FIRST[kind] ?? 0) + own;
    if (n > most) out.push(`${kind}: ${n - most} design(s) came in with no `
      + 'record in org/library-approved.json');
  }
  return out;
}
