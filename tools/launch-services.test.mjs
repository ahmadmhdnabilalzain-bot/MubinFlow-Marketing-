// The five services launch together (LEDGER 4ri, 4rw), each with its
// own chat (4rk). This fails while any of the five has no chat entry in
// the service map (org/service-chats.json: a route, and a chat page
// that starts for the service) or no intake path (a question set under
// org/intake and a field set in the contract).
// It reads sources as text, so it needs no build. Gaps are expected to
// fail: docs/plan/launch-readiness.md lists them.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const read = (f) => fs.readFileSync(`${root}${f}`, 'utf8');

/** The five services of 4rw, as the service map names them
 * (org/service-chats.json: `launch: true`). */
export const LAUNCH = JSON.parse(read('org/service-chats.json')).services
  .filter((s) => s.launch);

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

test('the service map holds the five launch services', () => {
  assert.deepEqual(LAUNCH.map((s) => s.id), ['website', 'logo',
    'social-content', 'seo-geo', 'social-campaigns']);
});

for (const s of LAUNCH) {
  test(`${s.id}: chat entry in the service map`, () => {
    assert.equal(s.route, `/client/chat?service=${s.id}`);
  });

  test(`${s.id}: intake path`, () => {
    assert.ok(intake.includes(s.intake),
      `${s.intake} is not an intake service`);
    assert.ok(fieldKeys.includes(s.intake), `${s.intake} has no field set`);
    assert.ok(fs.existsSync(`${root}org/intake/${s.intake}.json`),
      `org/intake/${s.intake}.json is missing`);
  });
}

// A service a client can order has its own chat and intake (4rk).
test('every open service has a chat route and an intake', () => {
  for (const s of LAUNCH.filter((x) => x.open)) {
    assert.ok(s.route && s.intake, `${s.id} is open without a chat`);
  }
});
