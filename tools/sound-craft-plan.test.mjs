// W-CRAFT sfx-music: the plan the generated-film flow records obeys the
// sound rules code holds (fake doors, no spend).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { planShots } from './lib/social-genfilm-plan.mjs';
import { fakePorts } from './lib/genfilm-fakes.mjs';
import { accentCap, planFaults, soundPlan }
  from './lib/social-genfilm-sound.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sc-'));

const BRIEFS = [
  { name: 'Cafe in Jumeirah, Dubai: cardamom latte reel, 15 s, no voice',
    film: { sector: 'cafe', shots: [
      { scene: 'Slow push-in on a cardamom latte on a marble counter',
        seconds: 4 },
      { scene: 'Whip pan to a tray of warm pastries by the window',
        seconds: 3 },
      { scene: 'The barista slides the cup across the counter to a guest',
        seconds: 4 },
      { scene: 'Reveal of the menu board with the launch price',
        seconds: 4 }],
    score: { prompt: 'Soft lo-fi, warm keys and light brushes, 96 BPM, '
      + 'instrumental only' } } },
  { name: 'Apartment tour in Dubai Marina: one Arabic line, voice-led',
    film: { sector: 'property', speaker: { look: 'A man in his forties in '
      + 'a plain white shirt at a marina window', voice: {
      language: 'ar' } }, shots: [
      { scene: 'The agent stands at the window of a marina apartment',
        seconds: 4, line: 'مرحبا بكم في شقتكم الجديدة في مارينا' },
      { scene: 'Slow pan across a sunlit living room with a marble floor',
        seconds: 4 },
      { scene: 'Final shot: the balcony door opens to the marina and the '
        + 'offer is revealed', seconds: 4 }],
    score: { prompt: 'Warm acoustic guitar, soft piano and a light pad, '
      + '90 BPM' } } },
];

test('4: the flow records a sound plan, free',
  async () => {
    for (const b of BRIEFS) {
      const log = [];
      const r = await makeGenFilm({ w: { film: b.film }, plate: Buffer.from(
        'plate'), id: 'sc', dir: tmp(), d: fakePorts(log) });
      assert.equal(r.error, undefined, b.name);
      const sp = r.soundPlan;
      assert.ok(sp && sp.cues.length > 0 && sp.bed.bpm > 0, b.name);
      assert.ok(log.length > 5, 'the flow ran through its fake doors');
    }
  });

test('5: the plan obeys its rules', () => {
  for (const b of BRIEFS) {
    const plan = planShots(b.film);
    const sp = soundPlan(b.film, plan, { sector: b.film.sector });
    const accents = sp.cues.filter((c) => c.kind !== 'sting');
    assert.ok(accents.length <= accentCap(plan.total), 'accent cap');
    // a riser and the impact it ends on are one build
    const spots = accents.filter((c) => c.kind !== 'riser');
    for (const a of spots) for (const o of spots) {
      if (a !== o) assert.ok(Math.abs(a.at - o.at) >= 3 || a.at === o.at,
        `accent spacing ${a.kind} ${o.kind}`);
    }
    assert.ok(Math.abs(sp.bed.offFrames) <= 1, 'whole beats');
    assert.ok(Number.isInteger(sp.bed.beatFrames), 'whole frames');
    for (const c of sp.cues.filter((x) => x.kind === 'impact')) {
      const hit = Math.round(c.at * 24);
      assert.ok(hit - c.frame >= 1 && hit - c.frame <= 2, 'impact early');
    }
    assert.equal(sp.mix.loudness.targetLufs, -14);
    assert.equal(sp.mix.kind, plan.shots.some((s) => s.spoken)
      ? 'voice-led' : 'music-led');
  }
});

test('6: a plan that breaks a rule is told why', () => {
  const b = BRIEFS[1], plan = planShots(b.film);
  const sp = soundPlan(b.film, plan, { sector: b.film.sector });
  assert.match(sp.faults.join(' '), /does not say "instrumental only"/);
  const bad = { ...sp, cap: 1 };
  assert.match(planFaults(bad, b.film).join(' '), /accents; 1 is the most/);
  const health = soundPlan({}, planShots({ shots: [
    { scene: 'A smiling dentist greets a patient', seconds: 4 },
    { scene: 'Final reveal of the new clinic logo', seconds: 4 }] }),
  { sector: 'health' });
  assert.ok(!health.cues.some((c) => c.kind === 'riser'
    || c.kind === 'impact'), 'no build in health');
  const move = soundPlan({}, planShots({ shots: [
    { scene: 'A tray of dates on a table', seconds: 4 },
    { scene: 'Another tray of dates on a table', seconds: 4 }] }), {});
  assert.ok(!move.cues.some((c) => c.kind === 'whoosh'), 'no move, no whoosh');
});

