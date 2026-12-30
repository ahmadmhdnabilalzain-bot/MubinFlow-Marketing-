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

/** The answers a set requires: each required question's field and the
 * fields it also fills. A line its own rule may leave out is held by
 * the chat, which reads the answers; here only its sector is read. */
export function requiredFields(set, sector) {
  return set.stages.flatMap((s) => s.questions).filter((q) => q.field
    && (q.requiredFor?.includes(sector) || (q.required && !q.skipIf)))
    .flatMap((q) => [q.field, ...(q.alsoFills ?? [])]);
}
