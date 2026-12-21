// Minutes from payment to the first deliverable, from the jobs table.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import {
  extractTables, firstDeliverable, line, perService, readFile, timeJob,
  timeTable,
} from './order-timing.mjs';

const ev = (kind, at) => ({ kind, at, what: kind });
const job = (kind, paidAt, history, extra = {}) => ({ job: `J-${kind}`,
  kind, paidAt, history, ...extra });

test('minutes run from payment to the first deliverable event', () => {
  const r = timeJob(job('logo', '2026-12-20T09:00:00.000Z', [
    ev('opened', '2026-12-20T09:00:30.000Z'),
    ev('delivered', '2026-12-20T09:20:00.000Z'),
    ev('version-saved', '2026-12-20T09:12:30.000Z')]));
  assert.equal(r.minutes, 12.5);
  assert.equal(r.via, 'version-saved');
});

test('no payment stamp is said, not guessed from the opening', () => {
  const r = timeJob(job('website', undefined, [
    ev('opened', '2026-12-20T09:00:00.000Z'),
    ev('delivered', '2026-12-20T09:10:00.000Z')]));
  assert.equal(r.minutes, null);
  assert.equal(r.status, 'no-payment-stamp');
});

test('the paid stamp is read from the order when the job has none', () => {
  const t = { paid: { o1: '2026-12-20T10:00:00.000Z' },
    jobs: [{ job: 'a', kind: 'seo', order: 'o1',
      history: [ev('delivered', '2026-12-20T10:05:00.000Z')] }] };
  assert.equal(timeTable(t)[0].minutes, 5);
});

test('no deliverable, a bad stamp and an early one are each said', () => {
  const p = '2026-12-20T09:00:00.000Z';
  assert.equal(timeJob(job('a', p, [ev('opened', p)])).status,
    'no-deliverable-stamp');
  assert.equal(timeJob(job('a', 'soon', [ev('delivered', p)])).status,
    'bad-payment-stamp');
  assert.equal(timeJob(job('a', p, [ev('delivered', 'later')])).status,
    'bad-deliverable-stamp');
  assert.equal(timeJob(job('a', p,
    [ev('delivered', '2026-12-20T08:00:00.000Z')])).status,
  'deliverable-before-payment');
  assert.equal(firstDeliverable([]), null);
});

test('a service line gives the median and names what is missing', () => {
  const p = '2026-12-20T09:00:00.000Z';
  const at = (m) => new Date(Date.parse(p) + m * 60000).toISOString();
  const g = perService([
    ...[10, 20, 40].map((m) => timeJob(job('logo', p,
      [ev('delivered', at(m))]))),
    timeJob(job('logo', undefined, [])),
    timeJob(job('seo', p, [ev('delivered', at(3))], { standIn: true }))]);
  assert.equal(line(g[0]),
    'logo: 4 job(s), median 20 min (10 to 40) from 3'
    + '; not measured: 1 no-payment-stamp');
  assert.match(line(g[1]), /\[stand-in time\]$/);
});

test('a service with no measured job says so', () => {
  const g = perService([timeJob(job('ads', undefined, []))]);
  assert.match(line(g[0]), /no time measured; not measured: 1 no-pay/);
});

test('tables are found inside a filed run, strings with brackets ok', () => {
  const text = 'x\n{"orders": [{"job":"a","kind":"logo","history":'
    + '[{"kind":"delivered","at":"t","what":"a ] b"}]}]}\n tail';
  const t = extractTables(text);
  assert.equal(t.length, 1);
  assert.equal(t[0].orders[0].history[0].what, 'a ] b');
  assert.deepEqual(extractTables('nothing here'), []);
});

test('a top-level JSON array of jobs is a table', () => {
  const t = [{ job: 'a', kind: 'logo', paidAt: '2026-12-20T09:00:00.000Z',
    history: [ev('delivered', '2026-12-20T09:05:00.000Z')] }];
  assert.equal(timeTable(t)[0].minutes, 5);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ot-'));
  const f = path.join(dir, 'jobs.json');
  fs.writeFileSync(f, JSON.stringify(t));
  assert.equal(readFile(f).flatMap(timeTable)[0].minutes, 5);
});

test('an unreadable file is a named fault; the others are still read',
  () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ot-'));
    const good = path.join(dir, 'jobs.json');
    fs.writeFileSync(good, JSON.stringify([{ job: 'a', kind: 'logo',
      paidAt: '2026-12-20T09:00:00.000Z',
      history: [ev('delivered', '2026-12-20T09:05:00.000Z')] }]));
    const gone = path.join(dir, 'missing.json');
    assert.match(readFile(gone)[0].fault, /missing\.json: unreadable/);
    const r = spawnSync('node', ['tools/order-timing.mjs', gone, good]);
    assert.equal(r.status, 1);
    assert.match(String(r.stderr), /fault: .*missing\.json: unreadable/);
    assert.match(String(r.stdout), /logo: 1 job\(s\), median 5 min/);
    assert.doesNotMatch(String(r.stderr), /at .*\.mjs:\d+/);
  });
