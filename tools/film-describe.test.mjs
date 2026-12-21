// FIX-FILM-DESCRIBE: the film's written description and the film step.
// A relay refusal is said in plain words (never read as a bad JSON), a
// cut-off answer is asked again tighter, the speaker picture must be
// one face before any voice is made, and a host without the sync
// libraries says which ones. Fake doors; nothing is sent.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { answered, describeVideo, OutputCut, REDOS, relayProblem }
  from './lib/motion-gemini.mjs';
import { ONE_FACE } from './lib/social-genfilm-plan.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { measureLibsProblem, missingMeasureLibs }
  from './lib/genfilm-needs.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'fd-'));
const reply = (status, body) => new Response(body, { status });

test('a 401 from the relay names the missing key and the setting',
  async () => {
    await assert.rejects(answered(reply(401, 'no key')), (e) => {
      assert.match(e.message, /no Google key reaches it/);
      assert.match(e.message, /mf-gemini-relay/);
      assert.match(e.message, /NODE_USE_ENV_PROXY=1/);
      assert.doesNotMatch(e.message, /not the JSON/);
      return true;
    });
    assert.match(relayProblem(500, 'boom'), /^gemini 500: boom/);
  });

test('an answer that stopped at the output limit is its own error',
  async () => {
    const body = JSON.stringify({ candidates: [{ finishReason:
      'MAX_TOKENS', content: { parts: [{ text: '{"timeline":[' }] } }],
    usageMetadata: { candidatesTokenCount: 16384, thoughtsTokenCount: 9000 } });
    await assert.rejects(answered(reply(200, body)), (e) => {
      assert.ok(e instanceof OutputCut);
      assert.match(e.message, /9000 of them thinking/);
      return true;
    });
  });

const clip = () => {
  const f = path.join(tmp(), 'c.mp4');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
    'testsrc=size=160x120:rate=10', '-t', '2', '-pix_fmt', 'yuv420p', f]);
  return f;
};

test('a cut answer is asked again tighter, then reported as cut',
  async () => {
    const prompts = [];
    const askFn = async (_b, _m, prompt) => {
      prompts.push(prompt);
      throw new OutputCut('the answer stopped at the output limit (1)');
    };
    const r = await describeVideo(clip(), { usage: {}, date: 'd',
      root: tmp(), askFn, withVoice: false });
    assert.equal(r.note, null);
    assert.equal(prompts.length, REDOS + 1);
    assert.match(prompts[1], /Write it again, tighter\./);
    assert.match(r.problems.join(' '), /output limit/);
  });

test('a relay refusal is thrown, not asked again as a bad JSON',
  async () => {
    let n = 0;
    const askFn = async () => { n++; throw new Error(relayProblem(401,
      'no key')); };
    await assert.rejects(describeVideo(clip(), { usage: {}, date: 'd',
      root: tmp(), askFn, withVoice: false }), /no Google key/);
    assert.equal(n, 1);
  });

test('the speaker picture is asked to be one face', () => {
  assert.match(ONE_FACE, /exactly one face/);
});

test('a speaker picture with two faces stops the film before any '
  + 'voice is made', async () => {
  const log = [];
  const d = { ...fakePorts(log), faces: async () => 2 };
  const r = await makeGenFilm({ w: { film: SPOKEN }, plate: Buffer.from(
    'plate'), id: 'p9', dir: tmp(), d });
  assert.match(r.error, /shows 2 faces; exactly one is needed/);
  const made = log.map((l) => l.name);
  assert.ok(made.includes('portrait'));
  assert.ok(!made.includes('speech') && !made.includes('shot'));
});

test('a host without the sync libraries is told which ones', () => {
  const ld = (text) => () => text;
  assert.deepEqual(missingMeasureLibs(ld('libEGL.so.1 libGLESv2.so.2')),
    []);
  assert.equal(measureLibsProblem(ld('libEGL.so.1 libGLESv2.so.2')), null);
  assert.deepEqual(missingMeasureLibs(ld('nothing')), ['libegl1',
    'libgles2']);
  assert.match(measureLibsProblem(ld('libEGL.so.1')),
    /lacks libgles2; install them \(apt-get install -y libgles2\)/);
  assert.deepEqual(missingMeasureLibs(() => { throw new Error('x'); }),
    []);
});
