// 4me: no client-facing Arabic in code bypasses the gate. Every file
// that holds Arabic letters must be a gated source, a matcher, a
// sample, or on the queued list (docs/verification/arabic-gate-queue.md)
// that only shrinks. Tests, fixtures and skills are not scanned.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { arabicFiles } from './lib/arabic-scan.mjs';
import { RULES, ruleOf } from './lib/arabic-scope.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const found = arabicFiles(ROOT);
const uncovered = (files) => files.filter((f) => ruleOf(f) === undefined);

test('4me: no client-facing Arabic in code bypasses the gate', () => {
  assert.ok(found.length > 50, 'the scan found the repository');
  assert.deepEqual(uncovered(found), [],
    'Arabic in a file the gate does not know: move it into '
    + 'org/client-arabic/ (gated) or give it a rule in '
    + 'tools/lib/arabic-scope.mjs with its reason');
});

test('4me: a planted violation is caught', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bypass-'));
  fs.mkdirSync(path.join(tmp, 'packages/x/src'), { recursive: true });
  fs.mkdirSync(path.join(tmp, 'packages/x/tests'), { recursive: true });
  const word = String.fromCharCode(0x645, 0x631, 0x62d, 0x628, 0x627);
  fs.writeFileSync(path.join(tmp, 'packages/x/src/leak.ts'),
    `export const hello = { ar: "${word}" };\n`);
  fs.writeFileSync(path.join(tmp, 'packages/x/tests/ok.test.ts'),
    `export const t = "${word}";\n`);
  const got = arabicFiles(tmp);
  assert.deepEqual(got, ['packages/x/src/leak.ts']);
  assert.deepEqual(uncovered(got), ['packages/x/src/leak.ts']);
  fs.rmSync(tmp, { recursive: true });
});

test('4me: the places moved into the gated store hold no Arabic', () => {
  for (const f of [
    'packages/contract/src/marketing-product-job.ts',
    'packages/marketing/src/marketing/services/zip-delivery-text.ts',
    'packages/marketing/src/marketing/services/client-followup.ts',
    'packages/marketing/src/marketing/services/job-delivery.ts',
    'packages/marketing/src/marketing/services/job-request-routing.ts',
    'packages/marketing/src/marketing/services/council-preflight.ts',
    'packages/site-deploy/src/live-auto.ts',
    'packages/site-deploy/src/request.ts',
    'packages/worker-service/src/order-steps.ts',
    'packages/worker-service/src/order-texts.ts',
    'packages/worker-service/src/triage.ts',
    'apps/web/src/lib/outside-order.ts',
    'tools/lib/client-lines.mjs', 'tools/lib/preview-facts.mjs',
    'org/client-lines.json',
  ]) {
    assert.ok(!found.includes(f), `${f} holds Arabic in code again`);
  }
});

test('4me: every rule covers a file, so none is left stale', () => {
  const dead = RULES.filter((r) => !found.some((f) => ruleOf(f) === r));
  assert.deepEqual(dead.map((r) => [r.at].flat().join(' | ')), []);
});

test('4me: the queued list is the one the queue document names', () => {
  const doc = fs.readFileSync(path.join(ROOT,
    'docs/verification/arabic-gate-queue.md'), 'utf8');
  const queued = found.filter((f) => ruleOf(f).kind === 'queued');
  assert.ok(queued.length > 0);
  for (const f of queued) {
    assert.ok(doc.includes(`\`${f}\``), `${f} is not in the queue document`);
  }
});

test('4me: every data file with Arabic is read through the gate', () => {
  const sets = fs.readFileSync(path.join(ROOT,
    'packages/marketing/src/marketing/services/intake-chat-sets.ts'),
  'utf8');
  assert.match(sets, /marketingGatePairs\(`data-intake-/);
  for (const n of fs.readdirSync(path.join(ROOT, 'org/intake'))) {
    assert.ok(sets.includes(`intake/${n}`), `${n} is not loaded`);
  }
  const chats = fs.readFileSync(path.join(ROOT,
    'apps/web/src/lib/service-chats.ts'), 'utf8');
  assert.match(chats, /marketingGatePairs\(\s*"data-service-chats"/);
  for (const f of ['packages/worker-service/src/social-order-lines.ts',
    'apps/web/src/server/content-zip.ts']) {
    assert.match(fs.readFileSync(path.join(ROOT, f), 'utf8'),
      /marketingGatePairs\(\s*"data-social-client-lines"/, f);
  }
  // a loader that skips the gate would show the file's Arabic
  const skipped = sets.replace(/marketingGatePairs/g, 'identity');
  assert.doesNotMatch(skipped, /marketingGatePairs\(`data-intake-/);
});

test('4me: the test-only switch that shows Arabic is set nowhere served',
  () => {
    const ok = new RegExp('(vitest\\.config\\.ts'
      + '|scripts/build(-demo|-gallery)?\\.ts'
      + '|/tests?/|\\.test\\.|marketing-arabic-in\\.ts|arabic-bypass'
      + '|client-arabic\\.mjs|arabic-test-show\\.mjs)');
    const hits = [];
    const walk = (rel) => {
      for (const e of fs.readdirSync(path.join(ROOT, rel),
        { withFileTypes: true })) {
        const r = `${rel}/${e.name}`;
        if (e.isDirectory()) {
          if (!/(node_modules|\.next|dist|\.git)$/.test(r)) walk(r);
        } else if (/\.(ts|tsx|mjs|js|json)$/.test(e.name)
          && !ok.test(r) && fs.readFileSync(path.join(ROOT, r), 'utf8')
          .includes('MARKETING_ARABIC_TEST_SHOW')) hits.push(r);
      }
    };
    ['packages', 'apps/web/src', 'tools'].forEach(walk);
    assert.deepEqual(hits, []);
  });

test('4me: a queued file missing from the document, and a rule that '
  + 'covers nothing, are each caught', () => {
  const doc = fs.readFileSync(path.join(ROOT,
    'docs/verification/arabic-gate-queue.md'), 'utf8');
  const queued = found.filter((f) => ruleOf(f).kind === 'queued');
  const missing = (d) => queued.filter((f) => !d.includes(`\`${f}\``));
  assert.deepEqual(missing(doc), []);
  const cut = doc.split(`\`${queued[0]}\``).join('x');
  assert.deepEqual(missing(cut), [queued[0]]);
  const fake = { at: 'packages/nothing-here/', kind: 'queued', group: 'x' };
  assert.equal(found.some((f) => ruleOf(f) === fake), false);
  assert.equal(ruleOf('packages/nothing-here/src/a.ts'), undefined);
});
