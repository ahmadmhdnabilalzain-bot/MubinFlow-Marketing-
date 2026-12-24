// The owner's noes, tried at the real door (LEDGER 5bc). No paid call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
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

test('no drawn-record: a card picture no maker made', async () => {
  const { cardPictureProblems, pictureFingerprint } = await import(
    './lib/card-pick.mjs');
  const { recordMade } = await import('./lib/picture-record.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'noes-card-'));
  const file = path.join(dir, 'preview.png');
  fs.writeFileSync(file, 'drawn by code');
  const order = { ownerPick: { card: { id: 'card-s-1', pictureFile: file,
    picture: pictureFingerprint(file) } } };
  assert.match(cardPictureProblems(order).join(), /no record/);
  recordMade(file, { model: 'google/nano-banana-3/edit' });
  assert.deepEqual(cardPictureProblems(order), []);
  fs.writeFileSync(file, 'swapped');
  order.ownerPick.card.picture = pictureFingerprint(file);
  assert.match(cardPictureProblems(order).join(), /no record/);
});

test('no drawn-preview-record: a preview picture no maker made',
  async () => {
    const { signoffPreviewProblems } = await import(
      './lib/preview-flow.mjs');
    const { conceptFingerprint } = await import('./lib/step-loop.mjs');
    const job = fs.mkdtempSync(path.join(os.tmpdir(), 'noes-preview-'));
    fs.mkdirSync(path.join(job, 'docs'));
    fs.writeFileSync(path.join(job, 'docs/p.png'), 'drawn by code');
    const body = { landingConcepts: [] };
    const doc = path.join(job, 'docs/concept-preview.json');
    fs.writeFileSync(doc, JSON.stringify({ body: { fingerprint:
      conceptFingerprint([]), previews: [{ concept: 'c1',
      outcome: 'passed', image: 'docs/p.png' }] } }));
    const order = { records: [{ artifact: 'concept-preview',
      files: [doc] }] };
    assert.match(signoffPreviewProblems(order, body).join(), /no record/);
  });
