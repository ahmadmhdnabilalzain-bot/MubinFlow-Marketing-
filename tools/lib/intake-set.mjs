// The question set of a service, as the chat composes it (LEDGER 5dq):
// the contract's own function, so there is one composer only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';

register();
const { marketingIntakeComposed } = await import(
  '../../packages/contract/src/marketing-intake-files.ts');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');

/** The question set of a service, or null when it has none. */
export function intakeSet(service) {
  const f = path.join(root, 'org', 'intake', `${service}.json`);
  if (!/^[a-z-]+$/.test(String(service)) || !fs.existsSync(f)) return null;
  return marketingIntakeComposed(service);
}

/** A line a rule leaves to the sectors it names. */
const forOthers = (q, sector) => q.skipIf?.sector === true
  && !q.requiredFor?.includes(sector);

/** The answers a set requires: each required question's field and the
 * fields it also fills. */
export function requiredFields(set, sector) {
  return set.stages.flatMap((s) => s.questions).filter((q) =>
    (q.required || q.requiredFor?.includes(sector)) && q.field
    && !forOthers(q, sector))
    .flatMap((q) => [q.field, ...(q.alsoFills ?? [])]);
}
