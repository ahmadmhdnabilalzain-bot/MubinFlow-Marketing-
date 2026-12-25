// The order gate holds every line a service shares (`with`), not only
// its own file: a signed intake that lacks one is refused.
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import { composeSet, intakeSet, requiredFields, signedIntakeProblems }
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
  return all.filter((q) => q.field && !q.skipIf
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

test('a stage only a shared file has is refused, never dropped', () => {
  const files = { own: { with: ['other'], stages: [{ id: 'a',
    questions: [] }] }, other: { stages: [{ id: 'b',
    questions: [{ id: 'q', field: 'q', required: true }] }] } };
  assert.throws(() => composeSet('own', (n) => files[n]), /stage "b"/);
});
