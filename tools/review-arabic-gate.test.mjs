// Review of the Arabic gate code (LEDGER 4me, 4vr): a group is gated
// only with both tiers' records; the writer's line goes to its own key;
// the seat opens the hold for the gate's own steps only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { passingGroups } from './lib/arabic-tools-gate.mjs';

register();
const REAL = new URL('../org/client-arabic', import.meta.url).pathname;

function copyOf() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ar-'));
  fs.mkdirSync(path.join(d, 'records'));
  for (const n of fs.readdirSync(path.join(REAL, 'records'))) {
    fs.copyFileSync(path.join(REAL, 'records', n),
      path.join(d, 'records', n));
  }
  return d;
}

test('both tiers: the real records pass the groups they are for',
  async () => {
    const g = await passingGroups(copyOf());
    assert.ok(g.includes('ads') && g.includes('order'));
  });

test('both tiers: a tools record in the seat file is not a seat record',
  async () => {
    const d = copyOf();
    fs.copyFileSync(path.join(d, 'records/client_ads.tools.json'),
      path.join(d, 'records/client_ads.json'));
    assert.ok(!(await passingGroups(d)).includes('ads'));
  });

test('both tiers: a seat record in the tools file is not a tools record',
  async () => {
    const d = copyOf();
    fs.copyFileSync(path.join(d, 'records/client_ads.json'),
      path.join(d, 'records/client_ads.tools.json'));
    assert.ok(!(await passingGroups(d)).includes('ads'));
  });

const { applyRecord } = await import('./lib/arabic-apply-record.mjs');
const { isCodeGroup } = await import('./lib/arabic-apply-source.mjs');

function storeCopy() {
  const d = copyOf();
  fs.copyFileSync(path.join(REAL, 'ar.json'), path.join(d, 'ar.json'));
  fs.cpSync(path.join(REAL, 'groups'), path.join(d, 'groups'),
    { recursive: true });
  return d;
}
const seatGroups = () => fs.readdirSync(path.join(REAL, 'records'))
  .filter((n) => !n.endsWith('.tools.json'))
  .map((n) => n.replace(/^client_|\.json$/g, ''));

test('apply: every real record lands on keys the store holds', () => {
  const d = storeCopy();
  // a code-held group is set in its source: see its own test below
  for (const g of seatGroups().filter((x) => !isCodeGroup(x))) {
    assert.doesNotThrow(() => applyRecord(g, d), g);
  }
});

function planted(mutate) {
  const d = storeCopy();
  const f = path.join(d, 'records/client_rounds.json');
  const rec = JSON.parse(fs.readFileSync(f, 'utf8'));
  mutate(rec);
  fs.writeFileSync(f, JSON.stringify(rec));
  return d;
}

test('apply: a line of another group is refused, nothing written', () => {
  const d = planted((r) => { r.lines[0].id = 'client.zip.line'; });
  const before = fs.readFileSync(path.join(d, 'ar.json'), 'utf8');
  assert.throws(() => applyRecord('rounds', d), /not of group/);
  assert.equal(fs.readFileSync(path.join(d, 'ar.json'), 'utf8'), before);
});

test('apply: a key the store lacks is refused, not created', () => {
  const d = planted((r) => { r.lines[0].id = 'client.rounds.nokey'; });
  assert.throws(() => applyRecord('rounds', d), /no key nokey/);
  const j = JSON.parse(fs.readFileSync(path.join(d, 'ar.json'), 'utf8'));
  assert.equal(j.rounds.nokey, undefined);
});

test('apply: a changed line is set on its own key', () => {
  const d = planted((r) => { r.lines[0].ar = 'نص جديد.'; });
  const id = JSON.parse(fs.readFileSync(path.join(d,
    'records/client_rounds.json'), 'utf8')).lines[0].id;
  assert.equal(applyRecord('rounds', d), 1);
  const j = JSON.parse(fs.readFileSync(path.join(d, 'ar.json'), 'utf8'));
  assert.equal(j.rounds[id.slice('client.rounds.'.length)], 'نص جديد.');
});

test('apply: a group with its own file is written there', () => {
  const d = storeCopy();
  const f = path.join(d, 'records/client_guide-dns.json');
  const rec = JSON.parse(fs.readFileSync(f, 'utf8'));
  const id = rec.lines[0].id;
  rec.lines[0].ar = 'نص جديد.';
  fs.writeFileSync(f, JSON.stringify(rec));
  const before = fs.readFileSync(path.join(d, 'ar.json'), 'utf8');
  assert.ok(applyRecord('guide-dns', d) >= 1);
  assert.equal(applyRecord('guide-dns', d), 0);
  const j = JSON.parse(fs.readFileSync(path.join(d,
    'groups/guide-dns.json'), 'utf8'));
  assert.equal(j.ar[id.slice('client.guide-dns.'.length)], 'نص جديد.');
  assert.equal(fs.readFileSync(path.join(d, 'ar.json'), 'utf8'), before);
});

/** Copies a source file and every relative import it makes (and
 * theirs), so the copy stays whole as the source's imports change. */
function copyWithImports(rel, root, seen = new Set()) {
  if (seen.has(rel)) return;
  seen.add(rel);
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.copyFileSync(rel, path.join(root, rel));
  const text = fs.readFileSync(rel, 'utf8');
  for (const m of text.matchAll(/from\s+["'](\.{1,2}\/[^"']+)["']/g)) {
    const base = path.posix.join(path.posix.dirname(rel), m[1]);
    const hit = ['', '.ts', '/index.ts'].map((e) => base + e)
      .find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    if (hit) copyWithImports(hit, root, seen);
  }
}

test('apply: a code-held group is set in its source, slots kept',
  async () => {
    const { register } = await import('tsx/esm/api');
    register();
    const d = storeCopy();
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'src-'));
    const rel = 'packages/worker-service/src/ads-order-texts.ts';
    copyWithImports(rel, root);
    // the package's own dependencies, so its imports resolve
    fs.symlinkSync(path.resolve('packages/worker-service/node_modules'),
      path.join(root, 'packages/worker-service/node_modules'), 'dir');
    // as ES modules, so the copy's extensionless imports resolve
    fs.writeFileSync(path.join(root, 'package.json'),
      '{"type":"module"}');
    const f = path.join(d, 'records/client_ads-order.json');
    const rec = JSON.parse(fs.readFileSync(f, 'utf8'));
    const l = rec.lines.find((x) => x.id.endsWith('.launched'));
    l.ar = 'بدأت حملاتكم. المبلغ المعتمد {total} درهم، ولن يزيد.';
    fs.writeFileSync(f, JSON.stringify(rec));
    assert.ok(applyRecord('ads-order', d, root) >= 1);
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.ok(src.includes('${total} درهم، ولن يزيد.'));
    const mod = await import(`${path.join(root, rel)}?v=${Date.now()}`);
    assert.equal(mod.launched(7).ar,
      'بدأت حملاتكم. المبلغ المعتمد 7 درهم، ولن يزيد.');
    l.ar = 'مبلغ {nothere} درهم.';
    fs.writeFileSync(f, JSON.stringify(rec));
    assert.throws(() => applyRecord('ads-order', d, root), /no slot/);
  });

const { inGateScope, ARABIC_GATE_JOB } = await import('./claude-seat.mjs');

test('scope: the seat opens the hold for the gate steps of its job only',
  () => {
    const a = { job: ARABIC_GATE_JOB, step: 'gate-client-ads-1' };
    assert.equal(inGateScope(a), true);
    assert.equal(inGateScope({ ...a, job: 'INT-other' }), false);
    // the job is a flag: another task under it stays held
    assert.equal(inGateScope({ ...a, step: 'support-3' }), false);
    assert.equal(inGateScope({ ...a, step: undefined }), false);
    assert.equal(inGateScope({ ...a, work: 'reply' }), false);
  });

const { extractModule } = await import('./arabic-extract-groups.mjs');

test('extract: a message that cannot be read is listed, never "undefined"',
  () => {
    const mod = {
      ok: (n) => ({ en: `Hi ${n}`, ar: `أهلاً ${n}` }),
      destructured: ({ n }) => ({ en: `Hi ${n}`, ar: `أهلاً ${n}` }),
      throws: (n) => ({ en: n.toFixed(2), ar: 'x' }) };
    const r = extractModule(mod);
    assert.deepEqual(Object.keys(r.file.en), ['ok']);
    assert.deepEqual(r.skipped.sort(), ['destructured', 'throws']);
    assert.ok(!JSON.stringify(r.file).includes('undefined'));
  });
