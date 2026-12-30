// Ledger debt, worker 2 (LEDGER 4mx): 4sp, MubinFlow serves UAE
// businesses of every size; no page, brief or pack for our own brand
// narrows it to small or mid-sized. Amendment 3 stands on the site
// order, and the text made for our own site is scanned for the narrowing.
import { FROZEN } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const tracked = (dir) => execFileSync('git', ['ls-files', '-z', dir],
  { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0')
  .filter((f) => f && fs.existsSync(path.join(ROOT, f)));
const SITE = FROZEN;

const SMALL = new RegExp('small[- ]and[- ](mid|medium)|small(,| or) mid'
  + '|small[- ]to[- ]mid|\\bSMEs?\\b|small[- ]business|mid[- ]sized only',
'i');
// A line that says the opposite is not a narrowing.
const WIDE = new RegExp('every size|all sizes?|and large|small, mid and big'
  + '|\\bnever\\b|\\bno\\b|\\bnot\\b|avoid|\\bban|wrong|-only wording'
  + '|voice of a small|wording that narrows', 'i');

/** The lines of `text` that narrow the audience to small or mid-sized. */
export function narrowing(text) {
  return text.split(/\n|(?<=\.)\s+/)
    .filter((l) => SMALL.test(l) && !WIDE.test(l));
}

/** Whether the read of the order has not seen every amendment: the
 * flow refuses to use such a read and makes it again (make-rules). */
const staleRead = (o) => (o.amendments ?? []).length
  > (o.businessRead?.amendmentsSeen ?? 0);

test('4sp: amendment 3 stands on the site order, in the owner\'s words',
  () => {
    const o = JSON.parse(read(`${SITE}/order.json`));
    const a = o.amendments.find((x) => /small, mid and big/.test(x.said));
    assert.ok(a, 'the owner\'s words are on the order');
    assert.match(JSON.stringify(a.changes), /every size/);
    assert.match(JSON.stringify(a.changes), /No line narrows/);
  });

test('4sp: the text made for our own site never narrows the audience',
  () => {
    const o = JSON.parse(read(`${SITE}/order.json`));
    const files = tracked(`${SITE}/docs`).filter((f) =>
      /\.(md|json)$/.test(f) && !(staleRead(o)
        && f.endsWith('/business-read.md')));
    assert.ok(files.length > 5);
    const bad = files.flatMap((f) => narrowing(read(f)).map((l) =>
      `${f}: ${l.slice(0, 70)}`));
    assert.deepEqual(bad, []);
  });

test('4sp: no pack or brief names our own audience small',
  () => {
    const own = new RegExp('MubinFlow[^.\\n]{0,80}'
      + '(for|serves?|audience)[^.\\n]{0,30}'
      + '(small|SMEs?|mid-sized)', 'i');
    const files = [...tracked('skills'), ...tracked('docs/briefs'),
      ...tracked('docs/standards'), ...tracked('org')]
      .filter((f) => /\.(md|json)$/.test(f));
    const bad = files.filter((f) => read(f).split('\n').some((l) =>
      own.test(l) && !WIDE.test(l)));
    assert.deepEqual(bad, []);
  });

test('4sp: planted: a line that narrows the audience is caught', () => {
  for (const t of ['Audience: owners of small and mid-sized UAE businesses.',
    'We help SMEs grow.', 'MubinFlow is a tool for small business.',
    'built for small or mid-sized firms']) {
    assert.equal(narrowing(t).length, 1, t);
  }
  for (const t of ['UAE businesses of every size: small, mid-sized and '
    + 'large.', 'never a small-business tool',
  'No line narrows the audience to small or mid-sized businesses.']) {
    assert.deepEqual(narrowing(t), [], t);
  }
});

// ---- 4tf: Insurance Brokers is live; its facts come from its repo ----
test('4tf: the site order files the product repository as a source, '
  + 'and the read-back then needs the source fact', async () => {
  const { sourceFacts } = await import('./lib/read-back-facts.mjs');
  const o = JSON.parse(read(`${SITE}/order.json`));
  const own = o.materials.filter((m) => m.scope === 'insurance-brokers'
    && m.ledger === '4tf');
  assert.ok(own.length >= 1);
  for (const m of own) {
    assert.match(m.repo, /github\.com\/[^/]+\/MubinFlow$/);
    assert.match(m.commit, /^[0-9a-f]{40}$/);
    assert.match(m.sha256, /^[0-9a-f]{64}$/);
  }
  const [f] = sourceFacts(own);
  assert.equal(f.id, 'source-insurance-brokers');
  assert.ok(f.en('MubinFlow - Insurance Brokers: Live, from its product '
    + 'repository.'));
  assert.ok(!f.en('MubinFlow - Insurance Brokers: Live.'));
  assert.ok(!f.en('MubinFlow - Insurance Brokers: Coming soon, from its '
    + 'product repository.'));
});
