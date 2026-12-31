import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkReleaseFlag } from './lib/release-flag.mjs';

const ARTS = [
  { id: 'plan', producer: 'worker' },
  { id: 'log', producer: 'worker' },
];
const tpl = (release) => ['# Template: x', '', '```', '# X (`x`)', '',
  '- Client: c', release ? '- Release: who, date, level 1' : '', '',
  '## Open items', '```'].join('\n');
const row = (o = {}) => ({ release: true, clientApproval: 'none', ...o });

function run(rows, released = { plan: true, log: false }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'flag-'));
  fs.mkdirSync(path.join(root, 'skills/worker/templates'),
    { recursive: true });
  for (const [id, r] of Object.entries(released)) {
    if (r !== null) {
      fs.writeFileSync(path.join(root, `skills/worker/templates/${id}.md`),
        tpl(r));
    }
  }
  const out = checkReleaseFlag(root, ARTS, { artifacts: rows });
  fs.rmSync(root, { recursive: true, force: true });
  return out;
}
const has = (out, needle) =>
  assert.ok(out.some((p) => p.includes(needle)), `${needle} in ${out}`);
const good = () => ({ plan: row(), log: row({ release: false }) });

test('rows that agree with their templates pass', () => {
  assert.deepEqual(run(good()), []);
});

test('a row without release fails', () => {
  const r = good();
  delete r.plan.release;
  has(run(r), 'artifact plan: release is missing');
});

test('a release that is not a boolean fails', () => {
  const r = good();
  r.plan.release = 'yes';
  has(run(r), 'artifact plan: release is missing');
});

test('true against a template without a Release line fails', () => {
  const r = good();
  r.log.release = true;
  has(run(r), 'artifact log: release is true but the template has no');
});

test('false against a template with a Release line fails', () => {
  const r = good();
  r.plan.release = false;
  has(run(r), 'artifact plan: release is false but the template has');
});

test('a Release line outside the fenced block does not count', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'flag-'));
  fs.mkdirSync(path.join(root, 'skills/worker/templates'),
    { recursive: true });
  fs.writeFileSync(path.join(root, 'skills/worker/templates/plan.md'),
    '- Release: who\n\n```\n# X\n```\n');
  fs.writeFileSync(path.join(root, 'skills/worker/templates/log.md'),
    tpl(false));
  const out = checkReleaseFlag(root, ARTS, { artifacts: {
    plan: row({ release: false }), log: row({ release: false }) } });
  fs.rmSync(root, { recursive: true, force: true });
  assert.deepEqual(out, []);
});

test('client approval with release false fails', () => {
  const r = good();
  r.log.clientApproval = 'always';
  has(run(r), 'artifact log: clientApproval "always" needs release');
  r.log.clientApproval = 'unless-standing';
  has(run(r), 'artifact log: clientApproval "unless-standing" needs');
});

test('a missing template fails', () => {
  has(run(good(), { plan: true, log: null }),
    'artifact log: template skills/worker/templates/log.md is missing');
});

test('the client-approval rule holds for every row', () => {
  const r = good();
  r.log.clientApproval = 'always';
  has(run(r), 'artifact log: clientApproval "always" needs release');
});

test('the brief is approved by the chat\'s yes, with no release', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'flag-'));
  fs.mkdirSync(path.join(root, 'skills/worker/templates'),
    { recursive: true });
  const rows = {};
  for (const id of ['client-brief', 'plan']) {
    fs.writeFileSync(path.join(root, `skills/worker/templates/${id}.md`),
      tpl(false));
    rows[id] = row({ release: false, clientApproval: 'always' });
  }
  const out = checkReleaseFlag(root, [...ARTS,
    { id: 'client-brief', producer: 'worker' }], { artifacts: rows });
  fs.rmSync(root, { recursive: true, force: true });
  assert.equal(out.length, 1);
  has(out, 'artifact plan: clientApproval "always" needs release true');
});
