// The film's own music call has a writer: it goes through generate(),
// with the maker's guide on the writer and the judge (5aw). Stand-in
// seats and a stand-in ElevenLabs answer: nothing is sent or paid.
// GUIDE_PROOF_OUT=docs/proof keeps the printed calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { genFilmPorts } from './lib/social-genfilm-ports.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { ROOT } from './lib/craft-handover.mjs';
import { jobDir } from './lib/usage.mjs';

// a whole small sound: a cut or wrong answer is not filed
const SOUND = new Uint8Array([73, 68, 51, 3, 0, 0, 0, 0, 0, 0, 255, 251]);
const GUIDE = 'docs/benchmarks/makers/sound-elevenlabs.md';

test('5aw: the film music prompt is written and judged', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'music-'));
  const held = process.env.ELEVENLABS_API_KEY;
  process.env.ELEVENLABS_API_KEY = 'stand-in';
  const calls = [], sent = [];
  // the real port carries the segments in the message, not as a list
  const seat = fakeModel({ review: (c) => {
    const ids = [...String(c.carried ?? '').matchAll(/## segment (\S+)/g)]
      .map((m) => m[1]);
    return JSON.stringify({ adjustments: [{ what: 'shorter',
      where: 'line 1', rule: ids[0] }], checked: ids.map((segment) =>
      ({ segment, reason: 'read' })) });
  } }, calls);
  // the seat stands in for claudeAsk, which leaves this usage line: the
  // paid call that follows names it as its plan (4tz)
  const ask = async (c) => {
    const at = jobDir(dir, 'film-music');
    fs.mkdirSync(at, { recursive: true });
    fs.appendFileSync(path.join(at, 'usage.jsonl'), `${JSON.stringify({
      outcome: 'ok', delivered: true, step: `social-film-${c.step}`,
      pool: { segments: [{ id: 'x' }] }, callId: `call-${c.step}` })}\n`);
    return seat(c);
  };
  try {
    const d = await genFilmPorts({ job: 'film-music', brief: {}, dir,
      jobsRoot: dir, via: 'loop', musicPlanInPlace: true,
      config: config(false), ask,
      http: async (r) => {
        sent.push(JSON.parse(r.body));
        return { status: 200, headers: { 'content-type': 'audio/mpeg' },
          body: SOUND };
      } });
    const got = await d.music({ prompt: 'Calm oud', seconds: 8 });
    assert.deepEqual([...got.bytes], [...SOUND]);
    assert.ok(got.costUsd > 0, 'the made music is counted');
  } finally {
    if (held === undefined) delete process.env.ELEVENLABS_API_KEY;
    else process.env.ELEVENLABS_API_KEY = held;
    fs.rmSync(dir, { recursive: true, force: true });
  }
  assert.deepEqual(calls.map((c) => c.step), ['draft', 'review', 'adjust',
    'confirm']);
  const guide = fs.readFileSync(`${ROOT}/${GUIDE}`, 'utf8').trim();
  for (const c of calls) assert.ok(c.task.includes(guide), c.step);
  assert.ok(sent.length > 0);
  for (const body of sent) {
    assert.equal(body.model_id, 'music_v2_5');
    assert.equal(body.force_instrumental, true);
    // the writer's text is what is sent, not the line written in code
    assert.notEqual(body.prompt, 'Calm oud Instrumental only, no voice.');
    assert.match(body.prompt, /Instrumental only, no voice\.$/);
  }
  const out = process.env.GUIDE_PROOF_OUT;
  if (out) {
    fs.writeFileSync(`${out}/guide-calls-film-music.txt`, [
      ...calls.map((c) => `== call: ${c.step}, ${c.task.length} characters`
        + `\nwhole ${GUIDE}: ${c.task.includes(guide) ? 'yes' : 'NO'}`),
      ...sent.map((b) => `== sent ${JSON.stringify(b)}`)].join('\n') + '\n');
  }
});
