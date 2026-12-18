// The owner's judging hold (LEDGER 4oj, 4ok), enforced in code: while
// org/judging-hold.json says held, no judge runs. Every judge tool
// reaches this through ensureReferences, and the picture-fit check
// calls it before any model call. The only override is
// MF_JUDGING_HOLD_FILE, a different file to read, for tests; nothing
// lets a real run skip the hold. Only the owner lifts it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');

const MAP = ['org', 'ledger-map', '4lc-4mx.json'];

/** Ids in `needs` not graded enforced in the ledger map. Anything
 * unreadable counts as unproven. MF_JUDGING_MAP_FILE is for tests. */
function unproven(needs, root) {
  if (!Array.isArray(needs)) return null;
  const f = process.env.MF_JUDGING_MAP_FILE || path.join(root, ...MAP);
  let rows = [];
  try { rows = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { /* */ }
  const ok = new Set((Array.isArray(rows) ? rows : [])
    .filter((r) => r && r.grade === 'enforced').map((r) => r.id));
  return needs.filter((id) => !ok.has(id));
}

/** Ids still unproven while the file says open: [] when truly open,
 * null when held outright (held, missing, bad JSON, no `needs`). */
function pending(root) {
  const f = process.env.MF_JUDGING_HOLD_FILE
    || path.join(root, 'org', 'judging-hold.json');
  try {
    const hold = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (hold.held !== false) return null;
    return unproven(hold.needs, root);
  } catch { return null; }
}

/** True when the hold file says held, or says open while a rule it
 * needs is not enforced; a missing or unreadable file is held. */
export function judgingHeld(root = ROOT) {
  const p = pending(root);
  return p === null || p.length > 0;
}

/** Throws while judging is held; `what` names the run refused. */
export function assertJudgingOpen(what) {
  if (!judgingHeld()) return;
  const p = pending(ROOT);
  const more = p && p.length
    ? `; rules still unproven: ${p.join(', ')}` : '';
  throw new Error(`judging is held by the owner (4oj, 4ok): ${what} `
    + `not run${more}`);
}
