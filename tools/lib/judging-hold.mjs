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

/** True when the hold file says held; a missing or unreadable file
 * counts as held. */
export function judgingHeld(root = ROOT) {
  const f = process.env.MF_JUDGING_HOLD_FILE
    || path.join(root, 'org', 'judging-hold.json');
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8')).held !== false;
  } catch { return true; }
}

/** Throws while judging is held; `what` names the run refused. */
export function assertJudgingOpen(what) {
  if (judgingHeld()) {
    throw new Error(`judging is held by the owner (4oj, 4ok): ${what} `
      + 'not run');
  }
}
