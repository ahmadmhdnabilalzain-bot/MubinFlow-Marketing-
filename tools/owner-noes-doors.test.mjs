// The owner's noes, tried at the real door (LEDGER 5bc). No paid call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ts } from './lib/owner-noes-kit.mjs';
import { brandFaults } from './lib/brand-rules.mjs';
import { intakeSectorProblems } from './lib/reference-index.mjs';

test('no 4kl: our own copy says AI', () => {
  for (const line of ['AI marketing for your business.',
    'Powered by artificial intelligence.', 'بالذكاء الاصطناعي']) {
    assert.match(brandFaults(line).join(), /smart/, line);
  }
  assert.deepEqual(brandFaults('Smart marketing for your business.'), []);
});

test('no 4pg: an order in a general sector', () => {
  assert.deepEqual(intakeSectorProblems({ sector: 'general',
    sectorWords: 'we do a bit of everything' }),
  ['general is not a sector']);
});

test('no 4ft: a password at sign-in', async () => {
  const { TokenBody, CodeBody } = await ts(
    'packages/client-api/src/schemas.ts');
  const sent = { email: 'a@example.com', password: 'secret' };
  assert.equal(CodeBody.safeParse(sent).success, false);
  assert.equal(TokenBody.safeParse({ ...sent, code: '123456' }).success,
    false);
  assert.equal(TokenBody.safeParse({ email: sent.email, code: '123456' })
    .success, true);
});

test('no 4us: the metered interface before go-live', async () => {
  const { chooseSession } = await ts(
    'packages/queue/src/choose-session.ts');
  const stored = { key: { name: 'model-key', ref: 'r' },
    secrets: { open: async () => ({ ok: true }) } };
  const chosen = await chooseSession(stored, {});
  assert.equal(chosen.mode, 'present');
  assert.match(chosen.why, /go-live/);
});

test('no 4pi: an intake reply that lists our sectors', async () => {
  const { marketingChatApply } = await ts(
    'packages/marketing/src/marketing/services/intake-chat-apply.ts');
  const st = { client: 'demo', order: 'o', service: 'website', floor: [],
    brief: [], turns: [] };
  const r = marketingChatApply(st, { say: 'Are you in health, law, property'
    + ' or software?' }, '2026-12-24T00:00:00.000Z');
  assert.equal(r.ok, false);
  assert.match(r.problems.join(), /never a list of sectors/);
});

test('no 4zs: a refused social picture put in a download', async () => {
  const { contentZip } = await ts('apps/web/src/server/content-zip.ts');
  const bytes = fs.readFileSync('jobs/mubinflow-social-1/work/pieces/'
    + 'mubinflow-social-1/mubinflow-social-1/p1.png');
  const r = contentZip({ paid: true, pieces: [{ date: '2026-12-24',
    platform: 'instagram', caption: 'A caption', arabic: false,
    files: [{ name: 'p1.png', bytes }] }] });
  assert.equal(r.ok, false);
  assert.match(r.reason, /refused/);
});

test('no 4sf: a built site page with drawn art', async () => {
  const { banFaults } = await import('./lib/website-build-maker.mjs');
  assert.match(banFaults('<div><svg width="300" height="300" '
    + 'viewBox="0 0 300 300"><circle r="90"/></svg></div>').join(), /4sf/);
});

test('no 4zc: a built page with the headline as it was', async () => {
  const { removedWords } = await import('./lib/website-build-maker.mjs');
  for (const h of ['See complete business systems built for the work you do.',
    'شاهدوا أنظمة أعمال متكاملة مبنية للعمل الذي تؤدونه.']) {
    assert.match(removedWords(`<h1>${h}</h1>`).join(), /4zc/);
  }
  assert.deepEqual(removedWords('<h1>Complete business systems</h1>'), []);
});
