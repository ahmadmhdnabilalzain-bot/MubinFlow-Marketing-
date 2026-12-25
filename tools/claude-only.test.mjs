// LEDGER 4na, 4nb, 4nc: Claude for all reasoning, for good; Haiku only
// on mechanical seats. Fails when org/runtime.json names a model that
// is not Claude, when a source file outside the picture, film,
// speech-to-text and ai-visibility routes calls the Gemini relay or a
// Google text endpoint, when the gateway lets a Google text call
// through for any role but ai-visibility, or when Haiku sits on a seat
// that is not plainly mechanical.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runtimeProblems } from './lib/claude-only.mjs';
import { geminiRefusal } from './lib/gemini-role.mjs';
import {
  callSiteProblems, doorProblems, GOOGLE_ROUTES,
} from './lib/no-gemini-arabic.mjs';
import { gatedFetch, UsageRefusal, withUsage, writeCap } from
  './lib/usage.mjs';

const runtime = () => JSON.parse(fs.readFileSync('org/runtime.json'));
const OPUS = 'claude-opus-5-6';

test('org/runtime.json names only Claude models, the director on Opus',
  () => {
    const r = runtime();
    assert.deepEqual(runtimeProblems(r), []);
    assert.equal(r.models['creative-director'], OPUS);
    assert.match(fs.readFileSync('agents/creative-director/agent.md',
      'utf8'), new RegExp(`^model: ${OPUS}$`, 'm'));
  });

test('a model that is not Claude fails, in any seat (planted)', () => {
  for (const m of ['gemini-4-neon', 'gpt-5', 'neon']) {
    const r = runtime();
    r.models['copywriter'] = m;
    assert.match(runtimeProblems(r)[0], /every seat is Claude/);
    const s = runtime();
    s.seats = { 'floor-judge': m };
    assert.match(runtimeProblems(s)[0], /floor-judge.*every seat/);
  }
});

test('no source calls a Gemini text route outside the allowed list', () => {
  assert.deepEqual(callSiteProblems(), []);
  assert.deepEqual(doorProblems(), []);
  for (const f of GOOGLE_ROUTES) {
    assert.doesNotMatch(f, /council|floor|review|judge|viewer-av|ig-study/,
      `${f} is a seat, not a route`);
  }
});

test('a source that calls the relay fails until listed (planted)', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'co-'));
  fs.mkdirSync(`${root}/packages/x/src`, { recursive: true });
  fs.mkdirSync(`${root}/tools`);
  for (const [i, text] of ['const r = "mf-gemini-relay";',
    'fetch("https://generativelanguage.googleapis.com/v1beta/x")',
    'const r = geminiRelay();', 'await geminiReview(a, b);',
    'const m = new GeminiSession();'].entries()) {
    fs.writeFileSync(`${root}/packages/x/src/c${i}.ts`, text);
  }
  assert.equal(callSiteProblems(root, GOOGLE_ROUTES).length, 5);
});

test('the gateway refuses a Google text call for any role but '
  + 'ai-visibility', async () => {
  const text = { provider: 'google', model: 'gemini-4-neon' };
  for (const role of ['creative-director', 'seo-specialist', 'copywriter',
    'quality-reviewer', 'managing-director', 'floor-judge', undefined]) {
    assert.match(geminiRefusal({ ...text, role }),
      /ai-visibility measurement only/, String(role));
  }
  assert.equal(geminiRefusal({ ...text, role: 'marketing-analyst',
    use: 'engine-measure'
    }), null);
  // And through the real gate: nothing is sent.
  const real = globalThis.fetch;
  let sent = 0;
  globalThis.fetch = async () => { sent++; return new Response('{}'); };
  try {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'co-'));
    const dir = path.join(root, 'internal', 'INT-co');
    fs.mkdirSync(dir, { recursive: true });
    writeCap(dir, 1);
    const url = 'https://mf-gemini-relay.mubinflow.workers.dev/'
      + 'generativelanguage.googleapis.com/v1beta/models/'
      + 'gemini-4-neon:generateContent';
    await assert.rejects(withUsage({ job: 'INT-co', step: 's',
      role: 'creative-director', root }, () => gatedFetch(url,
      { method: 'POST', body: '{}' })), UsageRefusal);
    assert.equal(sent, 0);
  } finally { globalThis.fetch = real; }
});

test('the viewer reads with the director\'s model (4na)', () => {
  const src = fs.readFileSync('packages/viewer-av/src/claude.ts', 'utf8');
  assert.match(src,
    /VIEWER_MODEL = marketingModelOf\("creative-director"\)/);
});

test('the council sits on Claude only, the director on its model (4na)',
  () => {
    const src = fs.readFileSync('packages/runner/src/council-members.ts',
      'utf8');
    assert.doesNotMatch(src, /gemini|google|relay/i);
    assert.match(src, /"creative-director"/);
    assert.match(src, /model: modelOf\(c\.root, agent\)/);
  });

// LEDGER 4nc: Haiku, only on a plainly mechanical seat.
test('Haiku sits on no seat that is not listed as mechanical (4nc)', () => {
  const r = runtime();
  assert.ok(Array.isArray(r.mechanicalSeats));
  assert.deepEqual(r.mechanicalSeats, [], 'no step is plainly '
    + 'mechanical yet; add one with its seat and Haiku together');
  assert.deepEqual(runtimeProblems(r), []);
  const bad = runtime();
  bad.models['copywriter'] = 'claude-haiku-5-5';
  assert.match(runtimeProblems(bad)[0], /Haiku sits only on a mechanical/);
});

test('a listed mechanical seat that reasons fails (planted, 4nc)', () => {
  for (const seat of ['floor-judge', 'write-copy', 'council-draft',
    'strategy-check', 'sign-off']) {
    const r = runtime();
    r.mechanicalSeats = [seat];
    r.seats = { [seat]: 'claude-haiku-5-5' };
    assert.match(runtimeProblems(r).join(), /not mechanical/, seat);
  }
  const role = runtime();
  role.mechanicalSeats = ['copywriter'];
  role.models['copywriter'] = 'claude-haiku-5-5';
  assert.match(runtimeProblems(role).join(), /agent role, which reasons/);
  const ok = runtime();
  ok.mechanicalSeats = ['count-usage-lines'];
  ok.seats = { 'count-usage-lines': 'claude-haiku-5-5' };
  assert.deepEqual(runtimeProblems(ok), []);
  const none = runtime();
  none.mechanicalSeats = ['count-usage-lines'];
  assert.match(runtimeProblems(none).join(), /no Haiku seat/);
});

test('Haiku has its price where the Claude prices live (4nc)', () => {
  const p = JSON.parse(fs.readFileSync('tools/lib/usage-prices.json'));
  assert.equal(p.rows['anthropic/claude-haiku-5-5:in'].micros, 0.1);
  assert.equal(p.rows['anthropic/claude-haiku-5-5:out'].micros, 0.5);
});
