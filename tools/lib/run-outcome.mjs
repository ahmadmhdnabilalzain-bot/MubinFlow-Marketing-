// What a step's run left behind, for the host that asked for it: the
// flow's own reason for a refusal, and the held row (lib/held-row.mjs)
// where the run held.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';

const said = new AsyncLocalStorage();
let tapped = false;

/** Lines printed inside a run are kept for that run alone. */
function tap() {
  if (tapped) return;
  tapped = true;
  for (const k of ['log', 'error']) {
    const print = console[k];
    console[k] = (...a) => {
      said.getStore()?.push(a.join(' '));
      print.apply(console, a);
    };
  }
}

const heldRows = (file) => {
  try {
    return (JSON.parse(fs.readFileSync(file, 'utf8')).approvals ?? [])
      .filter((x) => x.kind === 'held');
  } catch { return []; }
};

const held = (row) => ({ ok: false, code: 'held', message: row.why,
  held: { order: row.order, matter: row.matter } });

/** `run`'s result, with what the flow said of it. */
export async function withOutcome(file, run) {
  tap();
  const before = heldRows(file).length;
  const lines = [];
  let r;
  try { r = await said.run(lines, run); } catch (e) {
    if (!e.held) throw e;
    return held(e.held);
  }
  const row = heldRows(file).slice(before).at(-1);
  if (row) return held(row);
  const why = lines.filter((l) => l.startsWith('REFUSED '))
    .map((l) => l.slice('REFUSED '.length));
  return !r.ok && why.length > 0
    ? { ...r, message: `${r.message}: ${why.join('; ')}` } : r;
}
