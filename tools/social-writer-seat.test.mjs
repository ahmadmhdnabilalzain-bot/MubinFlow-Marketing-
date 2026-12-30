// A script or a caption comes from the copywriter's seat: a piece whose
// words the maker wrote itself, or whose record names no seat, is refused
// before any picture or film is made.
import { standInBriefSeats }
  from './lib/social-video-brief-standin.mjs';
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');

const AT = '2026-12-21T08:00:00Z';
const reel = { kind: 'reel', platform: 'instagram', day: '2026-12-24',
  picture: 'A counter in soft morning light',
  caption: { en: 'Coffee, ready by nine.' },
  motion: { family: 'type-in-motion', component: 'headline', props: {
    text: { text: 'Coffee by nine.', lang: 'en' }, size: 150, y: 0.4 } } };

function rig(writes) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'seat-'));
  const paid = [];
  const seams = socialSeams({ arabicGate: standInArabic, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'), job: 'seat',
    agents: { ...standInBriefSeats,
      write: async () => [writes], repair: async (_b, p) => p },
    pictures: async () => { paid.push('picture');
      return { bytes: standInPng(), standIn: true }; },
    motion: { refusal: async () => [], render: async () => {
      paid.push('render'); return { ok: false, message: 'none' }; } },
    briefOf: async () => ({ languages: ['en'], business: 'K', sector: 'cafe',
      goals: 'reach', tone: 'warm' }) });
  const file = path.join(base, 'pieces', 'c', 'o1', 'p1.json');
  return { seams, paid, file,
    kept: () => JSON.parse(fs.readFileSync(file, 'utf8')) };
}

test('the writer\'s answer is filed with its seat', async () => {
  const { seams, kept } = rig(reel);
  await seams.makePlan('c', 'o1', 1, AT);
  assert.equal(kept().seat, 'copywriter');
});

for (const seat of [undefined, 'code', 'lead']) {
  test(`a video filed under ${seat ?? 'no seat'} is not made`, async () => {
    const { seams, paid, file, kept } = rig(reel);
    const p = (await seams.makePlan('c', 'o1', 1, AT)).pieces[0];
    fs.writeFileSync(file, JSON.stringify({ ...kept(), seat }));
    await assert.rejects(seams.makeVideo('c', 'o1', p, p.script),
      /copywriter/);
    assert.deepEqual(paid, []);
  });
}

test('a plain post written by code is not drawn', async () => {
  const post = { kind: 'post', platform: 'instagram', day: '2026-12-24',
    picture: 'Loaves', caption: { en: 'Saves 10 hours.' } };
  const { seams, paid } = rig(post);
  const got = await seams.makeSet('c', 'o1', 1, AT);
  assert.equal(got.ok, false);
  assert.match(got.message, /copywriter/);
  assert.deepEqual(paid, []);
});

test('words the lead types are not the writer\'s', async () => {
  const { seams, kept, file } = rig({ kind: 'post', platform: 'instagram',
    day: '2026-12-24', picture: 'Loaves', caption: { en: 'Fresh bread.' } });
  await seams.makeSet('c', 'o1', 1, AT);
  assert.equal(kept().seat, 'copywriter');
  fs.writeFileSync(file, JSON.stringify({ ...kept(),
    design: { copy: { en: { headline: 'Fresh bread' } } } }));
  await seams.say('c', 'o1', { id: 'p1', request: 'x' },
    { cover: { headline: 'Warm bread' } });
  assert.equal(kept().seat, 'lead');
});
