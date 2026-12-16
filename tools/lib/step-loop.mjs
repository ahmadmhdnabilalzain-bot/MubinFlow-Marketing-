// The review loop of a website step (LEDGER 4kf): a step is done only
// when every blocking point is closed by a reviewer, with an answer,
// and its record names the order file version it read (LEDGER 4kh).
const list = (v) => (Array.isArray(v) ? v : []);

/** Why a step record cannot be marked done; empty when it can. */
export function doneProblems(rec) {
  const out = [];
  if (!Number.isInteger(rec.orderFileVersion) || rec.orderFileVersion < 1) {
    out.push('orderFileVersion: the order file was not read');
  }
  const ids = new Set();
  for (const p of list(rec.points)) {
    const at = `point ${p.id}`;
    if (ids.has(p.id)) out.push(`${at}: duplicate id`);
    ids.add(p.id);
    if (p.kind !== 'blocking') continue;
    if (p.status !== 'closed') out.push(`${at}: blocking and ${p.status}`);
    else if (!p.answer) out.push(`${at}: closed with no answer`);
    else if (!p.closedBy || p.closedBy === rec.role) {
      out.push(`${at}: not closed by a reviewer`);
    }
  }
  return out;
}

/** Who decides once the work has gone back `returns` times. */
export function decider(returns, limit = 2) {
  if (returns < limit) return null;
  return ['signer', 'signer-lead', 'owner'][Math.min(returns - limit, 2)];
}
