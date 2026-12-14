import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, normalisePhone, normaliseEmail, clean }
  from './dedupe-import.mjs';

test('normalises UAE phones and emails; keeps the consented row', () => {
  assert.equal(normalisePhone('050 123 4567'), '+971501234567');
  assert.equal(normalisePhone('00971501234567'), '+971501234567');
  assert.equal(normalisePhone('+971 4 123 4567'), '');
  assert.equal(normaliseEmail(' Ali@Shop.AE '), 'ali@shop.ae');
  const rows = parseCsv('name,email,phone,consent_date,opt_out\n' +
    'Ali,ALI@shop.ae,0501234567,2025-03-01,\n' +
    'Ali K,ali@shop.ae,,2026-01-10,\n');
  const { kept, report } = clean(rows);
  assert.equal(report.kept, 1);
  assert.equal(report.duplicates, 1);
  assert.equal(kept[0].consent_date, '2026-01-10');
  assert.equal(kept[0].phone, '+971501234567');
});

test('edge: no consent, opt-out, bad rows and quoted commas', () => {
  const rows = parseCsv('name,email,phone,consent_date,opt_out\n' +
    '"Noor, Z",noor@x.ae,,,\n' +
    'Sam,sam@x.ae,0551112222,2026-02-01,yes\n' +
    'Lin,not-an-email,12345,2026-02-01,\n' +
    'Mia,mia@x.ae,0561112222,2026-02-30x,\n');
  assert.equal(rows[0].name, 'Noor, Z');
  const { kept, report } = clean(rows);
  assert.equal(kept.length, 0);
  assert.equal(report.noConsent, 2 + 0);
  assert.equal(report.optOut, 1);
  assert.equal(report.badEmail, 1);
  assert.equal(report.badPhone, 1);
});

test('duplicate found by phone when emails differ', () => {
  const { report } = clean(parseCsv(
    'email,phone,consent_date,opt_out\n' +
    'a@x.ae,0501112222,2026-01-01,\nb@x.ae,+971501112222,2026-01-02,\n'));
  assert.equal(report.kept, 1);
  assert.equal(report.duplicates, 1);
});
