// An agent has one model everywhere, the one org/runtime.json gives it
// (owner, 5dh). The one exception is the generation loop's steps, by 4ty:
// every agent's draft is made on Sonnet and reviewed on Opus
// (org/gen-loop.json), which is the owner's own rule and stays.
//
// So a model is chosen nowhere else: not by writing its id, not by taking
// the two names, not by a setting, not by overriding a session. The few
// places that may are named, with reasons, in lib/model-places.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sheetAsk } from './lib/document-read.mjs';
import { BILLED_NOT_SPOKEN, USES_THE_PAIR, WRITES_AN_ID }
  from './lib/model-places.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const IDS = Object.keys(JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/runtime.json'), 'utf8')).models);
const AGENT = new RegExp(`['"](?:${IDS.join('|')})['"]`);
const ID = /claude-(?:opus|sonnet|haiku|fable)-\d/g;
const PAIR = new RegExp('import\\s*\\{[^}]*\\b(?:SONNET|OPUS|PAIR)\\b[^}]*\\}'
  + '\\s*from\\s*[\'"][^\'"]*claude-pair\\.mjs[\'"]');
const NAMED = /\bmodel:\s*(?:SONNET|OPUS)\b/;
const SETTING =
  /env(?:\.|\[\s*["'])MARKETING_(?!MATTE_)[A-Z_]*_MODEL(?![A-Z_])/;
const OVERRIDE = /doorSession\([^;]{0,80}?\{\s*model\b(?!:\s*marketingModelOf)/;
const SKIP = /\.test\.|\/tests\/|testkit|test-kit|-kit\.|fixture|demo|standin/;

const listed = (file) => WRITES_AN_ID.find((p) => (p.file
  ? p.file === file : file.includes(p.dir)));

/** What is wrong with one file, road by road. */
export function faults(file, text) {
  const out = [];
  const ids = text.match(ID) ?? [];
  const place = listed(file);
  if (ids.length && !place) out.push('writes a model id');
  if (place?.ids && ids.length > place.ids) out.push('more ids than named');
  if (PAIR.test(text) && !USES_THE_PAIR[file]) out.push('takes the pair');
  if (SETTING.test(text)) out.push('a setting names a model');
  if (OVERRIDE.test(text)) out.push('overrides an agent\'s model');
  const lines = text.split('\n');
  if (!BILLED_NOT_SPOKEN[file] && lines.some((l, i) => NAMED.test(l)
    && AGENT.test(lines.slice(Math.max(0, i - 2), i + 3).join('\n')))) {
    out.push('gives a named agent a fixed model');
  }
  return out;
}

const sources = () => execFileSync('git', ['ls-files', 'tools', 'packages',
  'apps', 'engines', 'org/gen-loop.json'], { cwd: ROOT, maxBuffer: 1 << 28 })
  .toString().split('\n').filter((f) => /\.(mjs|mts|ts|tsx|js|json|py)$/
    .test(f) && !SKIP.test(f));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('no code chooses a model outside org/runtime.json', () => {
  const bad = sources().flatMap((f) => faults(f, read(f))
    .map((why) => `${f}: ${why}`));
  assert.deepEqual(bad, []);
});

test('every named place is real and still needed', () => {
  const files = sources();
  for (const p of WRITES_AN_ID) {
    assert.ok(p.why && files.some((f) => listed(f) === p
      && (read(f).match(ID) ?? []).length), p.file ?? p.dir);
  }
  for (const [f, why] of Object.entries(USES_THE_PAIR)) {
    assert.ok(why && fs.existsSync(path.join(ROOT, f))
      && PAIR.test(read(f)), f);
  }
});

const planted = (text, why, file = 'tools/x.mjs') =>
  assert.ok(faults(file, text).includes(why), `${why}: ${text}`);

test('planted: each road to another model is found', () => {
  planted("const m = 'claude-opus-5-6';", 'writes a model id');
  planted('v: "anthropic:claude-sonnet-5-6"', 'writes a model id');
  planted('claude-opus-5-6 claude-opus-5-6 claude-opus-5-6',
    'more ids than named', 'org/gen-loop.json');
  planted("import { SONNET } from './lib/claude-pair.mjs';",
    'takes the pair');
  planted('const m = env.MARKETING_CHAT_MODEL;', 'a setting names a model');
  planted('process.env["MARKETING_SOCIAL_MODEL"]', 'a setting names a model');
  planted('doorSession(s, { model, estimateUsd: 1 })',
    'overrides an agent\'s model');
  planted("seat({ agent: 'web-developer',\n  model: OPUS })",
    'gives a named agent a fixed model', 'tools/lib/rich-ask.mjs');
  assert.deepEqual(faults('tools/x.mjs',
    'const on = env.MARKETING_CHAT === "on";\nenv.MARKETING_MODEL_FOLDER'),
  []);
});

test('the fact sheet\'s writer and checker ask on their own models', () => {
  const on = (role) => sheetAsk({ role, system: 's', task: 't' },
    (q) => q.model);
  assert.equal(on('client-onboarding'), 'claude-opus-5-6');
  assert.equal(on('account-manager'), 'claude-sonnet-5-6');
});
