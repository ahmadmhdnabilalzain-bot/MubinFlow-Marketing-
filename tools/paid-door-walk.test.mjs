// Every paid call of the tools goes through the door that keeps what was
// paid: a file that sends one either keeps its answer there or is named
// here. A new sender fails this test until it does one or the other.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const SENDS = new RegExp('(?<![.\\w])(spawnClaude|gatedFetch|gatedHttp)\\(|'
  + '\\brunFalOp\\b|=\\s*gatedFetch\\b|\\.generate\\(\\{ \\.\\.\\.');
const KEEPS = /(?<![.\w])(answeredMedia|answered)\(/;
const SKIP = /testkit|standin|-scan\.mjs|\.test\.|-live\.|scenario|\.d\.mts$/;

/** Senders with no kept answer of the door, and what each one is. */
const NAMED = {
  'lib/claude-spawn.mjs': 'starts the command; its callers are scanned',
  'lib/usage.mjs': 'the gateway itself',
  'lib/gemini-door.mjs': 'the transport; motion-gemini keeps the answer',
  'lib/preview-image.mjs': 'sends through answeredMedia',
  'lib/arabic-tools-tier.mjs': 'a local checker, nothing is paid',
  'lib/host-smoke-phases.mjs': 'a local health check',
  'lib/host-smoke-world.mjs': 'a local health check',
  'lib/languagetool-server.mjs': 'a local checker, nothing is paid',
  'health-while-checking.mjs': 'a local health check',
  'usage-report.mjs': 'reads the providers\' own figures',
  'lib/scheduler-wiring.mjs': 'reads a page of the client',
  'lib/voice-cast.mjs': 'the voice library',
  'lib/visit/rent.mjs': 'rents a machine by the hour',
  'lib/visit/money.mjs': 'reads the provider\'s own figures',
  'lib/spend-fal.mjs': 'reads the provider\'s own figures',
  'lib/social-layers.mjs': 'takes free assets for a shot',
  'lib/fal-scribe.mjs': 'the speech-to-text sender',
  'lib/asset-3d/photo-model.mjs': 'the 3D sender',
  'lib/door-ab-run.mjs': 'an experiment run by hand: no road calls it',
  'claude-seat.mjs': 'a seat run as its own process',
  'social-briefing-ask.mjs': 'an experiment run by hand: no road calls it',
  'social-study-read.mjs': 'the study files its own sheet',
};

function files(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!/^(node_modules|tests|fixtures|talk-probes|live|lab)$/
        .test(e.name)) files(p, out);
    } else if (e.name.endsWith('.mjs') && !SKIP.test(e.name)) out.push(p);
  }
  return out;
}

const code = (text) => text.split('\n')
  .filter((l) => !/^\s*(\/\/|\*|\/\*|import )/.test(l)).join('\n');

const senders = () => files(import.meta.dirname)
  .filter((f) => SENDS.test(code(fs.readFileSync(f, 'utf8'))))
  .map((f) => path.relative(import.meta.dirname, f).split(path.sep)
    .join('/'));

test('a file that sends a paid call keeps its answer, or is named', () => {
  const bare = senders().filter((name) => !NAMED[name]
    && !KEEPS.test(fs.readFileSync(path.join(import.meta.dirname, name),
      'utf8')));
  assert.deepEqual(bare, []);
});

test('every name is a file that still sends', () => {
  const sending = senders();
  assert.deepEqual(Object.keys(NAMED).filter((n) => !sending.includes(n)),
    []);
});

test('the model door hands every answer it buys to the store', () => {
  const door = code(fs.readFileSync(path.join(import.meta.dirname, 'lib',
    'claude-ask.mjs'), 'utf8'));
  assert.match(door, /await answered\(/);
});

/** The hand tools that send by themselves, and all that may import them. */
const BY_HAND = { 'door-ab-run.mjs': ['door-ab.mjs'],
  'social-briefing-ask.mjs': ['social-briefing-run.mjs'],
  'door-ab.mjs': [], 'social-briefing-run.mjs': [] };

test('no order or host road calls an experiment that sends by itself', () => {
  const all = files(import.meta.dirname).map((f) => [path.basename(f),
    fs.readFileSync(f, 'utf8')]);
  for (const [tool, may] of Object.entries(BY_HAND)) {
    const by = all.filter(([, text]) => new RegExp(
      `(from|import\\()\\s*['"][^'"]*/${tool.replace('.', '\\.')}['"]`)
      .test(text)).map(([name]) => name);
    assert.deepEqual(by.filter((n) => !may.includes(n)), [], tool);
  }
});
