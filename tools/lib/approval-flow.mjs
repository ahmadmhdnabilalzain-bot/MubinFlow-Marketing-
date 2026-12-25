// Not one fixed line (LEDGER 4rd): the steps whose inputs are ready may
// all start at once.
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
