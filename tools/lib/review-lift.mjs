// The owner's one-step lift of the review hold (LEDGER 4ua, 4ym). While
// org/gen-loop.json `reviewHold` stands, every sign-off is held; the
// only exception is an entry of `reviewHold.lifts` that names one step
// (the order, the artifact, its version and the signing seat) and
// quotes the owner's words from its LEDGER.md item. A lift is spent by
// the one review it runs. Anything less, or any doubt, stays held.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
const said = (v) => typeof v === 'string' && v.trim() !== '';

/** The LEDGER.md item `id` quotes the owner with these words. */
export function ledgerSays(id, words, root = ROOT) {
  if (!/^[0-9][0-9a-z]*$/.test(String(id))) return false;
  try {
    const item = fs.readFileSync(path.join(root, 'LEDGER.md'), 'utf8')
      .split(/^(?=- \*\*)/m).find((t) => t.startsWith(`- **${id}**`));
    if (!item || !/Owner[^"\n]*(\n[^"\n]*)?"/.test(item)) return false;
    // only what stands between quotation marks was said by the owner
    return (flat(item).match(/"[^"]*"/g) ?? [])
      .some((q) => q.includes(flat(words)));
  } catch { return false; }
}

const names = (e, step) => e?.lifted_by === 'owner' && said(e.date)
  && said(e.words) && said(e.order) && step.kind === 'sign-off'
  && step.jobNumber === `INT-${e.order}` && step.artifact === e.artifact
  && step.version === e.version && step.agent === e.agent;

/** The loop record of a step already run under this lift. */
function spent(step, e) {
  // no run folder: whether it was used cannot be known, so it was
  if (!step.runsDir) return true;
  try {
    const rec = JSON.parse(fs.readFileSync(path.join(step.runsDir,
      `${step.artifact}-${step.agent}-sign-off.loop.json`), 'utf8'));
    return rec.ownerLift?.ledger === e.ledger
      && rec.docVersion === step.version;
  } catch (e) {
    // never run: no record. A record that cannot be read is a doubt.
    return e.code !== 'ENOENT';
  }
}

/** The lift that opens this step, as { ledger, words }, or null.
 * `step`: { kind, jobNumber, artifact, version, agent, runsDir }. */
export function liftFor(cfg, step, root = ROOT) {
  const lifts = cfg?.reviewHold?.lifts;
  if (!Array.isArray(lifts)) return null;
  const e = lifts.find((x) => names(x, step)
    && ledgerSays(x.ledger, x.words, root));
  if (!e || spent(step, e)) return null;
  return { ledger: e.ledger, words: e.words };
}
