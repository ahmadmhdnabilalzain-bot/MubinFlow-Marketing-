// The order gate holds every line a service shares (`with`), not only
// its own file: a signed intake that lacks one is refused.
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import { intakeSet, requiredFields, signedIntakeProblems }
  from './lib/intake-gate.mjs';
import { signedIntake } from './lib/intake-testkit.mjs';

const raw = (n) => JSON.parse(fs.readFileSync(
  new URL(`../org/intake/${n}.json`, import.meta.url), 'utf8'));
const lines = (n) => raw(n).stages.flatMap((s) => s.questions);
const SERVICES = fs.readdirSync(new URL('../org/intake/', import.meta.url))
  .map((f) => f.replace('.json', '')).filter((n) => !n.startsWith('every-'));

/** The required answers of the shared files, read from the files. */
function shared(service) {
  const names = (raw(service).with ?? []).flatMap((n) => (n === 'every'
    ? ['every-company', 'every-order'] : [n]));
  const own = new Map(lines(service).map((q) => [q.id, q]));
  const all = names.flatMap(lines).map((q) => ({ ...q, ...own.get(q.id) }));
  // a service leaves out the shared lines it names in `without`
  const left = raw(service).without ?? [];
  return all.filter((q) => q.field && !q.skipIf && !left.includes(q.id)
    && (q.required || q.requiredFor?.includes('health')))
    .map((q) => q.field);
}

test('a signed intake lacking any shared required answer is refused',
  () => {
    for (const service of SERVICES) {
      const fields = shared(service);
      assert.ok(fields.includes('contact'), service);
      const all = requiredFields(intakeSet(service), 'health');
      const floor = Object.fromEntries(all.map((f) => [f,
        { value: f === 'site' ? 'none' : `answer ${f}`, at: 'x' }]));
      for (const field of fields) {
        const { [field]: _gone, ...rest } = floor;
        const got = signedIntakeProblems(signedIntake({ service,
          sector: 'health', floor: rest }));
        assert.match(got.join('|'), new RegExp(`\\b${field}\\b`),
          `${service} passes without ${field}`);
      }
    }
  });

test('every stage a shared file uses is in each service that takes it',
  () => {
    // the composer keeps a service's own stages: a line in any other
    // would be dropped without a word
    for (const service of SERVICES) {
      const own = raw(service).stages.map((s) => s.id);
      for (const name of (raw(service).with ?? []).flatMap((n) => (n
        === 'every' ? ['every-company', 'every-order'] : [n]))) {
        for (const stage of raw(name).stages) {
          assert.ok(own.includes(stage.id), `${service}: "${stage.id}"`);
        }
      }
    }
  });
