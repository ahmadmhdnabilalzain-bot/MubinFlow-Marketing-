// The owner's judging hold (LEDGER 4oj, 4ok), enforced in code: while
// org/judging-hold.json says held, no judge runs. Every judge tool
// reaches this through ensureReferences, and the picture-fit check
// calls it before any model call. The only override is
// MF_JUDGING_HOLD_FILE, a different file to read, for tests; nothing
// lets a real run skip the hold. Only the owner lifts it.
// Rule lift (LEDGER 4qp): the hold opens for every order once each id
// in `needs` is graded enforced in the ledger map AND the owner has
// lifted it: `liftedBy` names a LEDGER.md entry that quotes the owner.
// A map grade alone never lifts it. Order lift: `allow` stays as an
// override, with which the owner may lift it for one named order.
// Scope lift (LEDGER 4va): `scopes` names a kind of run the owner
// lifted the hold for (`pool-exam`; `door-ab` added by 4vh). A scope
// opens only when its entry is valid AND its `ledger` item quotes the
// owner; the scope of a run comes from `withScope`, called by code
// (tools/pool-exam.mjs, tools/door-ab.mjs), never from a flag or a
// variable.
// The order id comes from the run:
// the order record of the job folder (order-file/order-id.json), never
// from a flag or a variable naming an order.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unlisted } from './judged-runs.mjs';
import { jobDir, ORDER_ID, readOrderId, usageContext } from './usage.mjs';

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

/** The owner's lift: `liftedBy` is an item in LEDGER.md that quotes
 * the owner ("Owner: \"...\""). Anything less is no lift. */
export function liftRecorded(hold, root) {
  const id = hold?.liftedBy;
  if (typeof id !== 'string' || !/^[0-9][0-9a-z]*$/.test(id)) return false;
  try {
    const text = fs.readFileSync(path.join(root, 'LEDGER.md'), 'utf8');
    const item = text.split(/^(?=- \*\*)/m)
      .find((t) => t.startsWith(`- **${id}**`));
    return !!item && /Owner[^"\n]*"/.test(item);
  } catch { return false; }
}

function holdFile(root) {
  return process.env.MF_JUDGING_HOLD_FILE
    || path.join(root, 'org', 'judging-hold.json');
}

/** Ids still unproven while the file says open: [] when truly open,
 * null when held outright (held, missing, bad JSON, no `needs`). */
function pending(root) {
  try {
    const hold = JSON.parse(fs.readFileSync(holdFile(root), 'utf8'));
    if (hold.held !== false && hold.held !== true) return null;
    if (!Array.isArray(hold.needs)) return null;
    if (hold.held === true && hold.needs.length === 0) return null;
    const left = unproven(hold.needs, root);
    if (left.length === 0 && hold.needs.length > 0
      && !liftRecorded(hold, root)) return ['(no owner lift: liftedBy)'];
    return left;
  } catch { return null; }
}

/** An `allow` entry that opens an order: the owner's, dated, with its
 * ledger id. Anything less opens nothing. */
function validEntry(e) {
  const str = (v) => typeof v === 'string' && v.trim() !== '';
  return !!e && e.lifted_by === 'owner' && str(e.date) && str(e.ledger)
    && typeof e.order === 'string' && ORDER_ID.test(e.order);
}

/** True when the file is held and lifts the hold for `order`. */
function allowed(order, root) {
  if (typeof order !== 'string' || !order) return false;
  try {
    const hold = JSON.parse(fs.readFileSync(holdFile(root), 'utf8'));
    return hold.held === true && Array.isArray(hold.allow)
      && hold.allow.some((e) => validEntry(e) && e.order === order);
  } catch { return false; }
}

/** The scopes the code may name: anything else opens nothing. */
export const SCOPES = ['pool-exam', 'door-ab', 'arabic-gate'];
const scoped = new AsyncLocalStorage();

/** Runs `fn` as a run of `scope`; the scope is seen by every call
 * made inside it, and by nothing outside it. */
export const withScope = (scope, fn) => scoped.run(scope, fn);

/** The scope of the running code, or undefined. */
export const currentScope = () => scoped.getStore();

/** A `scopes` entry that opens a scope: the owner's, dated, with its
 * ledger id. Anything less opens nothing. */
function validScope(e, scope) {
  const str = (v) => typeof v === 'string' && v.trim() !== '';
  return !!e && e.scope === scope && e.lifted_by === 'owner'
    && str(e.date) && str(e.ledger);
}

/** True only for a known `scope` with a valid entry in the hold file
 * whose ledger item quotes the owner. Any doubt is false. */
export function scopeOpen(scope = currentScope(), root = ROOT) {
  if (typeof scope !== 'string' || !SCOPES.includes(scope)) return false;
  try {
    const hold = JSON.parse(fs.readFileSync(holdFile(root), 'utf8'));
    const e = Array.isArray(hold.scopes)
      ? hold.scopes.find((x) => validScope(x, scope)) : null;
    return !!e && liftRecorded({ liftedBy: e.ledger }, root);
  } catch { return false; }
}

/** True when judging may run now: not held, or the scope of this run
 * is lifted by the owner. The hold itself (judgingHeld) is unchanged. */
export const judgingOpenHere = (root = ROOT) =>
  !unlisted(runOrderId(), currentScope(), root)
  && (!judgingHeld(root) || scopeOpen(currentScope(), root));

/** The order id the running job holds (its job folder's order record),
 * or null: no job, no folder, no record. */
export function runOrderId() {
  const c = usageContext();
  const dir = c.dir ?? (c.root && c.job ? jobDir(c.root, c.job) : null);
  try { return dir ? readOrderId(dir) : null; } catch { return null; }
}

/** True unless every rule the hold file needs is enforced in the map
 * (for any order, 4qp); a missing or unreadable file is held. */
export function judgingHeld(root = ROOT) {
  const p = pending(root);
  return p === null || p.length > 0;
}

const refuseUnlisted = (what, order) => {
  const why = unlisted(order, currentScope(), ROOT);
  if (why) throw new Error(`${what} not run: ${why}`);
};

/** Throws while judging is held, unless the owner lifted the hold for
 * the order of this run (order lift); `what` names the run refused.
 * A run that may open must also be on the judged-run list (4wq): it
 * stands after the lift too, and opens nothing by itself. */
export function assertJudgingOpen(what, order = runOrderId()) {
  if (currentScope()) refuseUnlisted(what, order);
  if (!judgingHeld()) return refuseUnlisted(what, order);
  if (scopeOpen(currentScope(), ROOT)) return;
  if (allowed(order, ROOT)) return refuseUnlisted(what, order);
  const p = pending(ROOT);
  const more = p && p.length
    ? `; rules still unproven: ${p.join(', ')}` : '';
  const who = order ? `order ${order} is not lifted` : 'no order named';
  throw new Error(`judging is held by the owner (4oj, 4ok): ${what} `
    + `not run (${who}; only the owner lifts the hold)${more}`);
}
