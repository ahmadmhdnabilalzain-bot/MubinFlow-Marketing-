// The five services launch together (LEDGER 4ri, 4rw), each with its
// own chat (4rk). This fails while any of the five has no chat entry in
// the service map (the sign-up list in the contract, and a chat that
// starts for that service) or no intake path (a question set under
// org/intake and a field set in the contract).
// It reads sources as text, so it needs no build. Gaps are expected to
// fail: docs/plan/launch-readiness.md lists them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const read = (f) => fs.readFileSync(`${root}${f}`, 'utf8');

/** The five services of 4rw, with the ids each may be filed under. */
export const LAUNCH = [
  { name: 'website', ids: ['website'] },
  { name: 'logo, cards, signatures, stamps', ids: ['logo-identity'] },
  { name: 'social media content creation', ids: ['organic-social'] },
  { name: 'SEO, GEO and related', ids: ['search-optimisation'] },
  { name: 'social scheduling and campaigns',
    ids: ['paid-social', 'social-scheduling', 'scheduling',
      'campaign-management'] },
];

const CHAT = 'packages/contract/src/marketing-intake-chat.ts';
const STAGES = 'packages/contract/src/marketing-intake-stages.ts';

/** The strings of `export const NAME = [ ... ] as const`. */
function listOf(file, name) {
  const m = read(file).match(
    new RegExp(`export const ${name}\\s*=\\s*\\[([^\\]]*)\\]`));
  assert.ok(m, `${name} not found in ${file}`);
  return [...m[1].matchAll(/"([a-z-]+)"/g)].map((x) => x[1]);
}

const signup = listOf(CHAT, 'MARKETING_SIGNUP_SERVICES');
const intake = listOf(STAGES, 'MARKETING_INTAKE_SERVICES');
const fieldKeys = [...read(STAGES).matchAll(/^ {2}"([a-z-]+)": \{/gm)]
  .map((x) => x[1]);

test('the readers find the lists (the test is not vacuous)', () => {
  assert.ok(signup.includes('website'));
  assert.ok(intake.includes('website') && intake.includes('logo-identity'));
  assert.ok(fieldKeys.includes('website'));
});

test('the chat starts for the order service, not a fixed one', () => {
  const run = read('apps/web/src/server/chat-run.ts');
  assert.ok(!/service:\s*"website"/.test(run),
    'chat-run.ts starts every chat as "website"');
});

test('the chat page offers a start for every signup service', () => {
  const page = read('apps/web/src/app/client/chat/page.tsx');
  assert.ok(!/o\.service === "website"/.test(page),
    'the chat page looks for a website order only');
});

for (const s of LAUNCH) {
  const of = (list) => s.ids.find((id) => list.includes(id));

  test(`${s.name}: chat entry in the service map`, () => {
    assert.ok(of(signup),
      `none of ${s.ids.join(', ')} is in MARKETING_SIGNUP_SERVICES`);
  });

  test(`${s.name}: intake path`, () => {
    const id = of(intake);
    assert.ok(id, `none of ${s.ids.join(', ')} is an intake service`);
    assert.ok(fieldKeys.includes(id), `${id} has no field set`);
    assert.ok(fs.existsSync(`${root}org/intake/${id}.json`),
      `org/intake/${id}.json is missing`);
  });

  test(`${s.name}: not listed as coming only`, () => {
    const coming = listOf(CHAT, 'MARKETING_SIGNUP_COMING');
    const id = of(signup) ?? of(coming);
    assert.ok(id, 'in neither the signup nor the coming list');
    assert.ok(!coming.includes(id), `${id} is only "coming" (4ri)`);
  });
}
