import test from 'node:test';
import assert from 'node:assert/strict';
import { checkSpf, checkDmarc, report } from './dns-auth-check.mjs';

const levels = (rows) => rows.map((r) => r.level);

test('a clean SPF and a monitoring DMARC raise no error', () => {
  const rows = report(
    ['v=spf1 include:_spf.google.com include:mail.news.ae ~all'],
    'v=DMARC1; p=none; rua=mailto:dmarc@client.ae');
  assert.ok(!levels(rows).includes('ERROR'));
  assert.ok(rows.some((r) => r.msg.includes('p=none')));
});

test('edge: two SPF records, eleven includes, and +all are errors', () => {
  const two = checkSpf(['v=spf1 include:a.ae ~all',
    'v=spf1 include:b.ae ~all']);
  assert.ok(two.some((r) => r.msg.includes('2 SPF records')));
  const inc = Array.from({ length: 11 }, (_, i) => `include:s${i}.ae`)
    .join(' ');
  const many = checkSpf([`v=spf1 ${inc} -all`]);
  assert.ok(many.some((r) => r.level === 'ERROR' && r.msg.includes('limit')));
  const open = checkSpf(['v=spf1 include:a.ae +all']);
  assert.ok(open.some((r) => r.level === 'ERROR'));
});

test('DMARC: missing record, bad pct and missing rua', () => {
  assert.equal(checkDmarc('')[0].level, 'ERROR');
  const bad = checkDmarc('v=DMARC1; p=quarantine; pct=150; rua=mailto:a@b.ae');
  assert.ok(bad.some((r) => r.msg.includes('pct=150')));
  const noRua = checkDmarc('v=DMARC1; p=reject');
  assert.ok(noRua.some((r) => r.level === 'WARN'));
});
