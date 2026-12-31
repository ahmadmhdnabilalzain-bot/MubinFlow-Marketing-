// A video whose words claim what nothing on file holds is held for our
// team or goes back with the reason; it never turns into a plain post.
import { standInBriefSeats }
  from './lib/social-video-brief-standin.mjs';
import { SEAT_YES } from './lib/seat-yes.mjs';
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
const reel = (text) => ({ kind: 'reel', platform: 'instagram',
  day: '2026-12-24', picture: 'A counter in soft morning light',
  caption: { en: 'Coffee, ready by nine.' },
  motion: { family: 'type-in-motion', component: 'headline', props: {
    text: { text, lang: 'en' }, size: 150, y: 0.4 } } });

function rig(writes, revised) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'held-'));
  const drawn = [];
  const seams = socialSeams({ arabicGate: standInArabic, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'), job: 'held',
    agents: { ...standInBriefSeats,
      write: async () => [writes], repair: async (_b, p) => p,
      revise: async () => revised, seat: async () => SEAT_YES },
    pictures: async () => { drawn.push(1);
      return { bytes: standInPng(), standIn: true }; },
    motion: { refusal: async () => [], render: async () => {
      throw new Error('no render before approval'); } },
    briefOf: async () => ({ languages: ['en'], business: 'K', sector: 'cafe',
      goals: 'reach', tone: 'warm' }) });
  return { seams, drawn };
}

test('a reel that keeps its unfiled figure is held with the reason',
  async () => {
    const { seams, drawn } = rig(reel('Ready in 2 minutes.'));
    const got = await seams.makePlan('c', 'o1', 1, AT);
    assert.equal(got.ok, false);
    assert.match(got.message, /held for our team.*figure "2"/);
    assert.equal(drawn.length, 0);
  });

test('a client edit that claims a figure nothing holds is said back',
  async () => {
    const clean = reel('Coffee by nine.');
    const claims = reel('Ready in 2 minutes.');
    const { seams } = rig(clean, claims);
    const plan = await seams.makePlan('c', 'o2', 1, AT);
    assert.equal(plan.ok, true, plan.message);
    const text = plan.pieces[0].script.en
      .replace('Coffee by nine.', 'Ready in 2 minutes.');
    const got = await seams.checkScript('c', 'o2', plan.pieces[0], text);
    assert.equal(got.ok, false);
    assert.match(got.reasons.join(), /figure "2"/);
  });
