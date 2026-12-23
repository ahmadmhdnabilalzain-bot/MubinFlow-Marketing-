process.env.MF_USAGE_SERVICE ??= 'website';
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
    'packages/engine/src/marketing/gulf-calendar-data.ts',
    'packages/business-kit/src/labels.ts',
    'packages/business-kit/src/forms-labels.ts',
    'packages/business-kit/src/forms-letter.ts',
    'packages/business-kit/src/forms-commercial.ts',
    'packages/brand-kit/src/guide-ar.ts',
    'packages/signup/src/invoice.ts',
    'packages/email-build/src/footer.ts',
    'org/packages.json', 'tools/lib/logo-guide.mjs',
    'apps/web/src/app/client/finish/[job]/page.tsx',
    'apps/web/src/app/client/orders/page.tsx',
    'apps/web/src/app/client/setup/page.tsx',
    'apps/web/src/app/client/study/page.tsx',
    'apps/web/src/app/start/ads/page.tsx',
    'apps/web/src/app/start/social/page.tsx',
    'apps/web/src/lib/pwa.ts',
    'packages/notify/src/words.ts',
    'packages/site-deploy/src/scheduler-words.ts',
    'packages/worker-service/src/ads-roi.ts',
    'packages/worker-service/src/logo-watch.ts',
    'packages/worker-service/src/schedule-order-texts.ts',
    'packages/worker-service/src/ads-close.ts',
    'packages/worker-service/src/ads-commerce.ts',
    'packages/worker-service/src/ads-core.ts',
    'packages/worker-service/src/ads-crisis.ts',
    'packages/worker-service/src/ads-listen.ts',
    'packages/worker-service/src/ads-order-texts.ts',
    'packages/worker-service/src/ads-preflight.ts',
    'packages/worker-service/src/ads-preview.ts',
    'packages/worker-service/src/ads-replies.ts',
    'packages/worker-service/src/ads-report.ts',
    'packages/worker-service/src/ads-run.ts',
    'packages/worker-service/src/logo-readme.ts',
    'packages/worker-service/src/social-report-roi.ts',
    'packages/contract/src/marketing-ads-form.ts',
    'packages/finish-editor/src/controls.ts',
    'packages/host-prod/src/ads-replies-door.ts',
    'packages/marketing/src/marketing/services/scene-chat.ts',
    'packages/marketing/src/marketing/services/support-answer.ts',
    'packages/marketing/src/marketing/services/support-decide.ts',
    'packages/marketing/src/marketing/services/support-entry.ts',
    'tools/lib/client-questions.mjs', 'tools/lib/watermark.mjs',
    'tools/lib/client-lines.mjs', 'tools/lib/preview-facts.mjs',
    'packages/site-blog/src/render.ts',
    'packages/site-booking/src/confirm.ts',
    'packages/site-forms/src/block.ts',
    'packages/site-forms/src/consent.ts',
    'packages/site-forms/src/notices.ts',
    'packages/site-shop/src/render.ts',
    'packages/site-runtime/src/fx/globe/uae-map.ts',
    'packages/site-runtime/src/fx/micro-tactile/copy.ts',
    'packages/site-runtime/src/fx/webcam-grid/texts.ts',
  ]) {
    // a renamed file would pass the next line having read nothing
    assert.ok(fs.existsSync(path.join(ROOT, f)), `${f} is gone`);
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
  const queued = found.filter((f) => ruleOf(f)?.kind === 'queued');
  for (const f of queued) {
    assert.ok(doc.includes(`\`${f}\``), `${f} is not in the queue document`);
  }
  if (queued.length === 0) {
    const at = doc.indexOf('## C. Still written in code');
    assert.ok(at >= 0, 'the queue document has no section C');
    const rest = doc.slice(at).split('\n').slice(1).join('\n');
    assert.ok(!/^###? |`[^`]+\/[^`]+`/m.test(rest),
      'nothing is queued, so section C must list no group or file');
  }
});

test('FIX-GREEN-2: the generated block catalogue holds one sample word',
  () => {
    const file = path.join(ROOT, 'org/web-blocks.json');
    const letters = fs.readFileSync(file, 'utf8')
      .match(/[\u0600-\u06FF]+/g) ?? [];
    assert.deepEqual(letters, [String.fromCharCode(0x62f, 0x628, 0x64a)],
      'org/web-blocks.json may hold only the particle sample word');
    assert.equal(ruleOf('org/web-blocks.json').kind, 'sample');
  });

test('4me: the pages with Arabic in code are not seen by a client', () => {
  const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const gallery = read('apps/web/src/app/gallery/page.tsx');
  assert.match(gallery, /NODE_ENV === "production"\) notFound\(\)/,
    'the gallery is a 404 in a production build');
  const owner = read('apps/web/src/app/owner/layout.tsx');
  assert.match(owner, /await requireOwner\(\)/,
    'every owner page sits behind requireOwner');
  for (const f of found.filter((x) => x.startsWith('apps/web/src/app/'))) {
    assert.ok(/^apps\/web\/src\/app\/(gallery|owner)\//.test(f),
      `${f}: an app page holds Arabic in code`);
  }
  assert.equal(ruleOf('apps/web/src/components/lang-switch.tsx').kind,
    'fixed');
});
