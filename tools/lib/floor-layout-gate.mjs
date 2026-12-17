// The layout fingerprint inside the floor gate (LEDGER 4mt): run before
// any paid judge call. A page whose layout matches a floor site at or
// above the threshold gets its verdict here, "back", at no cost; one
// that does not carries a note of how near it came.
import fs from 'node:fs';
import path from 'node:path';
import { layoutCheck, loadFloor } from './reskin-check.mjs';

/** `make` is the contract's `marketingFloorLayoutVerdict`. Returns
 * `{ verdict }` when the page goes back, else `{ note }`. */
export function layoutGate(make, i) {
  const manifest = JSON.parse(fs.readFileSync(path.join(i.dir,
    'manifest.json'), 'utf8'));
  const r = layoutCheck(manifest, loadFloor(i.root));
  if (r.back) {
    return { verdict: make({ job: i.job, kind: i.kind,
      subject: i.subject, round: i.round, sector: i.sector,
      nearest: r.nearest.slice(0, 3), threshold: r.threshold,
      now: i.now }) };
  }
  const n = r.nearest[0];
  return { note: `layout fingerprint: nearest floor site ${n.url} at `
    + `${n.similarity.toFixed(2)}, below the threshold ${r.threshold}` };
}
