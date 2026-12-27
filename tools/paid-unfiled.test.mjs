// Every ask that left is counted, whatever comes back: nothing, dots, an
// error, another model, a cut stream, a refusal. Two tries, then the clock,
// one row; a release buys exactly one. One table over every kind.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';
import { answeredMedia, command, hasFile } from './lib/paid-answers.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const dir = tempDir('paid-unfiled-');
const calls = path.join(dir, 'calls');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(calls, '');
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/usr/bin/env node
const fs = require("fs");
const a = process.argv.slice(2);
process.stdin.resume();
process.stdin.on("end", () => {
  fs.appendFileSync(${JSON.stringify(calls)}, "x");
  const kind = process.env.KIND;
  if (kind === "cut") { console.log('{"type":"assistant"'); process.exit(1); }
  const model = a[a.indexOf("--model") + 1];
  console.log(JSON.stringify({ type: "result", total_cost_usd: 0.01,
    is_error: kind === "error" || kind === "refused",
    result: kind === "empty" ? "" : kind === "dots" ? "..."
      : kind === "refused" ? "API Error: 400" : "a name",
    session_id: "s", usage: {},
    modelUsage: { [kind === "model" ? "claude-haiku-1" : model]: {} } }));
});
`, { mode: 0o755 });
process.env.PATH = `${path.join(dir, 'bin')}${path.delimiter}${
  process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_WARM_FILE = path.join(dir, 'warm.json');
const folder = path.join(dir, 'jobs', 'internal', 'INT-unfiled');
writeCap(folder, 100);
const orderFile = path.join(folder, 'order.json');

const at = (step) => ({ job: 'INT-unfiled', step, role: 'logo-designer',
  service: 'logo-and-identity' });
let rendered = 0;
const render = (step, pay) => () => withUsage(at(step), () => answeredMedia(
  { prompt: step }, async () => { rendered += 1; return pay(); }, hasFile));
const seat = (step) => () => {
  process.env.KIND = step;
  return withUsage(at(step), () => claudeAsk({ model: 'claude-sonnet-5-6',
    system: 'You answer.', task: 'Name one bakery.', work: 'draft' }));
};
const KINDS = { empty: seat('empty'), dots: seat('dots'),
  error: seat('error'), model: seat('model'), cut: seat('cut'),
  refused: seat('refused'),
  'no file': render('no file', () => ({ ok: true, files: [] })),
  'render refused': render('render refused', () => ({ ok: false })),
  'no connection': render('no connection', () => {
    throw new TypeError('fetch failed');
  }) };
const bought = () => fs.readFileSync(calls, 'utf8').length + rendered;
const runs = async (fn, n) => {
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const was = bought();
    await command(fn).catch(() => {});
    out.push(bought() - was);
  }
  return out;
};
const rowsOf = (step) => openRows(orderFile, 'INT-unfiled')
  .filter((r) => r.matter.startsWith(`answer ${step} `));

for (const [kind, one] of Object.entries(KINDS)) {
  test(`${kind}: fresh, after a release, after the clock`, async () => {
    assert.deepEqual(await runs(one, 4), [1, 1, 0, 0], 'fresh');
    assert.equal(rowsOf(kind).length, 1, 'fresh');
    await releaseRow(orderFile, 'INT-unfiled', { matter:
      rowsOf(kind)[0].matter, words: 'Ask now.', by: 'x' });
    assert.deepEqual(await runs(one, 3), [1, 0, 0], 'released');
    assert.equal(rowsOf(kind).length, 1, 'released');
    const Real = Date.now;
    Date.now = () => Real() + 7 * 3_600_000;
    try {
      assert.deepEqual(await runs(one, 3), [1, 0, 0], 'clock');
    } finally { Date.now = Real; }
    assert.equal(rowsOf(kind).length, 1, 'clock');
  });
}

test('an ask that was never made is not counted', async () => {
  const one = render('held', () => {
    throw Object.assign(new Error('gone'), { held: true });
  });
  // a held run is nobody's purchase: it is asked again each time
  assert.deepEqual(await runs(one, 3), [1, 1, 1]);
});
