// Not one fixed line (LEDGER 4rd): the steps whose inputs are ready may
// all start at once, and a seat may pull a step back for rework when a
// later finding needs it. The client's own steps stay the client's.
import { matterOf, nextSeat, seatFor } from './approvals.mjs';

const RANK = { none: 0, rework: 0, draft: 1, 'signed-off': 2,
  released: 3 };

const list = (v) => (Array.isArray(v) ? v : []);

function met(need, state) {
  if (Array.isArray(need.anyOf) && need.anyOf.length > 0) {
    return need.anyOf.some((n) => met(n, state));
  }
  return (RANK[state[need.artifact] ?? 'none'] ?? 0)
    >= (RANK[need.status] ?? 99);
}

/** The artefacts that may start now: not started, every `needs` of its
 * lifecycle row met. All of them may run side by side. */
export function readySteps(lifecycle, state) {
  const rows = lifecycle.artifacts ?? {};
  const ids = Object.values(lifecycle.order ?? {}).flat();
  return ids.filter((id) => (state[id] ?? 'none') === 'none'
    && list(rows[id]?.needs).every((n) => met(n, state)));
}

/** The artefacts that need `artifact`, directly or through others. */
export function downstream(lifecycle, artifact) {
  const rows = lifecycle.artifacts ?? {};
  const seen = new Set();
  const grow = (id) => {
    for (const [k, r] of Object.entries(rows)) {
      const uses = [...list(r.needs), ...list(r.needs).flatMap(
        (n) => list(n.anyOf))].some((n) => n.artifact === id);
      if (uses && !seen.has(k)) { seen.add(k); grow(k); }
    }
  };
  grow(artifact);
  return [...seen];
}

function mayPull(matrix, lifecycle, artifact, bySeat) {
  const own = seatFor(matrix, artifact);
  const later = downstream(lifecycle, artifact)
    .filter((a) => matterOf(matrix, a)).map((a) => seatFor(matrix, a));
  const above = [];
  for (let s = nextSeat(matrix, own); s; s = nextSeat(matrix, s)) {
    above.push(s);
  }
  return [own, ...later, ...above].includes(bySeat);
}

/** A seat pulls a step back. { state, record } or throws. The client's
 * approved steps are not ours to pull back; later steps that used it
 * are held (not signed off) or marked stale (signed off). */
export function pullBack(opts) {
  const { matrix, lifecycle, state, artifact, bySeat, reason } = opts;
  if (opts.clientApproved === true) {
    throw new Error(`pull-back: ${artifact} was approved by the client`);
  }
  if (!mayPull(matrix, lifecycle, artifact, bySeat)) {
    throw new Error(`pull-back: ${bySeat} has no say over ${artifact}`);
  }
  if (typeof reason !== 'string' || reason.trim() === '') {
    throw new Error('pull-back: a reason is needed');
  }
  const next = { ...state, [artifact]: 'rework' };
  const hit = [];
  for (const d of downstream(lifecycle, artifact)) {
    if (next[d] === 'signed-off') { next[d] = 'stale'; hit.push(d); }
    else if (next[d] === 'draft') { next[d] = 'rework'; hit.push(d); }
  }
  return { state: next, record: { kind: 'pull-back', artifact,
    seat: bySeat, decidedBy: bySeat, reasons: [reason], affected: hit } };
}
