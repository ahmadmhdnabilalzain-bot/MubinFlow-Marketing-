// W-CRAFT sfx-music: the sound craft files are real and sized, the
// order's sound step names the lines it used, every cited line exists,
// the plan the generated-film flow records obeys the lines it cites
// (fake doors, no spend), and ten paraphrased questions reach the files
// in the top three passages of the real retrieval.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { planShots } from './lib/social-genfilm-plan.mjs';
import { fakePorts } from './lib/genfilm-fakes.mjs';
import { CRAFT_FILES, REVIEW_BAR, accentCap, craftLines, planFaults,
  soundPlan, unknownCites } from './lib/social-genfilm-sound.mjs';
import { BRIEFS } from './craft-sound-dry-run.mjs';
import { retrieve } from './lib/pool-retrieve.mjs';
import { QUESTIONS as Q } from './lib/sound-craft-questions.mjs';

const text = (f) => fs.readFileSync(f, 'utf8');
const ID = /\b(?:SFX|KIT|MUS|MIX|LUD|PRM)\d+\b/g;
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'sc-'));

test('1: the craft files are sized, dated and carry unique line ids',
  () => {
    const seen = new Map();
    for (const f of [...CRAFT_FILES, REVIEW_BAR]) {
      const t = text(f), lines = t.split('\n');
      assert.ok(lines.length < 300, `${f} is ${lines.length} lines`);
      assert.ok(lines.every((l) => l.length <= 80), `${f}: a long line`);
      assert.match(t, /^Verified: 2026-12-21$/m, f);
      assert.match(t, /^Source: /m, `${f} lacks a source line`);
      assert.match(t, /^## Failure modes|^## Common failures/m, f);
    }
    for (const f of CRAFT_FILES) {
      for (const m of text(f).matchAll(/^- ([A-Z]{3}\d+)\. /gm)) {
        assert.ok(!seen.has(m[1]), `${m[1]} is in ${f} and ${seen.get(m[1])}`);
        seen.set(m[1], f);
      }
    }
    assert.ok(seen.size >= 120, `${seen.size} lines`);
    assert.deepEqual(new Set([...seen.keys()].map((k) => k.slice(0, 3))),
      new Set(['SFX', 'KIT', 'MUS', 'MIX', 'LUD', 'PRM']));
  });

test('2: the review bar and every craft file cite only real lines', () => {
  const known = craftLines();
  for (const f of [...CRAFT_FILES, REVIEW_BAR]) {
    for (const id of text(f).match(ID) ?? []) {
      assert.ok(known.has(id), `${f} cites ${id}, which does not exist`);
    }
  }
  const bar = text(REVIEW_BAR);
  assert.equal((bar.match(/^\d+\. `(measured|heard)`/gm) ?? []).length, 12);
});

test('3: the video brief names the craft lines of its sound step', () => {
  const t = text('skills/social-media-manager/playbooks/video-brief.md');
  const step = t.slice(t.indexOf('6. Plan sound'), t.indexOf('7. List'));
  const ids = step.match(ID) ?? [];
  assert.ok(ids.length >= 8, `${ids.length} ids in the sound step`);
  const known = craftLines();
  for (const id of ids) assert.ok(known.has(id), id);
});

test('4: the flow records a sound plan that names real lines, free',
  async () => {
    for (const b of BRIEFS) {
      const log = [];
      const r = await makeGenFilm({ w: { film: b.film }, plate: Buffer.from(
        'plate'), id: 'sc', dir: tmp(), d: fakePorts(log) });
      assert.equal(r.error, undefined, b.name);
      const sp = r.soundPlan;
      assert.ok(sp && sp.craft.length >= 12, b.name);
      assert.deepEqual(unknownCites(sp), []);
      for (const c of sp.cues) assert.ok(c.craft.length > 0, c.kind);
      assert.ok(log.length > 5, 'the flow ran through its fake doors');
    }
  });

test('5: the plan obeys the lines it cites', () => {
  for (const b of BRIEFS) {
    const plan = planShots(b.film);
    const sp = soundPlan(b.film, plan, { sector: b.film.sector });
    const accents = sp.cues.filter((c) => c.kind !== 'sting');
    assert.ok(accents.length <= accentCap(plan.total), 'SFX10 cap');
    // a riser and the impact it ends on are one build
    const spots = accents.filter((c) => c.kind !== 'riser');
    for (const a of spots) for (const o of spots) {
      if (a !== o) assert.ok(Math.abs(a.at - o.at) >= 3 || a.at === o.at,
        `SFX10 spacing ${a.kind} ${o.kind}`);
    }
    assert.ok(Math.abs(sp.bed.offFrames) <= 1, 'MUS4 whole beats');
    assert.ok(Number.isInteger(sp.bed.beatFrames), 'MUS2 whole frames');
    for (const c of sp.cues.filter((x) => x.kind === 'impact')) {
      const hit = Math.round(c.at * 24);
      assert.ok(hit - c.frame >= 1 && hit - c.frame <= 2, 'SFX17 early');
    }
    assert.equal(sp.mix.loudness.targetLufs, -14);
    assert.equal(sp.mix.kind, plan.shots.some((s) => s.spoken)
      ? 'voice-led' : 'music-led');
  }
});

test('6: a plan that breaks a line is told which line', () => {
  const b = BRIEFS[1], plan = planShots(b.film);
  const sp = soundPlan(b.film, plan, { sector: b.film.sector });
  assert.match(sp.faults.join(' '), /MUS21, PRM10/);
  const bad = { ...sp, cap: 1 };
  assert.match(planFaults(bad, b.film).join(' '), /SFX10/);
  const health = soundPlan({}, planShots({ shots: [
    { scene: 'A smiling dentist greets a patient', seconds: 4 },
    { scene: 'Final reveal of the new clinic logo', seconds: 4 }] }),
  { sector: 'health' });
  assert.ok(!health.cues.some((c) => c.kind === 'riser'
    || c.kind === 'impact'), 'SFX25');
  const move = soundPlan({}, planShots({ shots: [
    { scene: 'A tray of dates on a table', seconds: 4 },
    { scene: 'Another tray of dates on a table', seconds: 4 }] }), {});
  assert.ok(!move.cues.some((c) => c.kind === 'whoosh'), 'SFX1');
});

test('7: ten paraphrased questions reach the craft files in the top '
  + 'three', () => {
  const mine = new Set([...CRAFT_FILES, REVIEW_BAR]);
  for (const [kind, service, query] of Q) {
    const got = retrieve({ services: [service], role: 'sound-designer',
      kind, query, limit: 3 });
    const top = [...new Set(got.map((p) => p.path))].slice(0, 3);
    assert.ok(top.some((p) => mine.has(p)), `${query}\n  got ${top}`);
  }
});
