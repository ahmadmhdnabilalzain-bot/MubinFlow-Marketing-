// The question set of a service, as the chat composes it (LEDGER 5dq,
// packages/contract/src/marketing-intake-files.ts): the service's own
// file and, under `with`, the files of the lines it shares. A test
// holds the two compositions equal.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const read = (name) => JSON.parse(fs.readFileSync(
  path.join(root, 'org', 'intake', `${name}.json`), 'utf8'));
const parts = (name) => (name === 'every'
  ? ['every-company', 'every-order'] : [name]);
const questionsOf = (files) => files.flatMap((f) => f.stages)
  .flatMap((st) => st.questions.map((q) => ({ q, stage: st.id })));

/** One set: a later file overrides an earlier one field by field, a
 * line stays in the stage it was first given in. */
function composed(own, service) {
  const files = [...(own.with ?? []).flatMap(parts).map(read), own];
  const by = new Map(), home = new Map();
  for (const { q, stage } of questionsOf(files)) {
    if (!home.has(q.id)) home.set(q.id, stage);
    by.set(q.id, { ...by.get(q.id), ...q });
  }
  const first = new Map(questionsOf([own]).map(({ q }, i) => [q.id, i]));
  const at = (q) => first.get(q.id) ?? first.size;
  const stages = own.stages.map((st) => ({ ...st, questions:
    [...by.values()].filter((q) => home.get(q.id) === st.id)
      .sort((x, y) => at(x) - at(y)) }));
  const { with: _shared, ...rest } = own;
  return { ...rest, stages };
}

/** The question set of a service, or null when it has none. */
export function intakeSet(service) {
  const f = path.join(root, 'org', 'intake', `${service}.json`);
  if (!/^[a-z-]+$/.test(String(service)) || !fs.existsSync(f)) return null;
  return composed(read(service), service);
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
