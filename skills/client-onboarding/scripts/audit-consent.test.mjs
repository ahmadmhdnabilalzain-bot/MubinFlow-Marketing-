import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clean } from './dedupe-import.mjs';

const row = (o) => ({ email: '', phone: '', opt_out: '',
  consent_date: '2026-01-01', ...o });

test('an opt-out on any row removes that person', () => {
  const { kept, report } = clean([
    row({ email: 'a@x.ae', phone: '0501234567' }),
    row({ email: 'A@x.ae ', opt_out: 'yes' }),
    row({ phone: '0501234567', consent_date: '2026-02-01' }),
    row({ email: 'b@x.ae' }),
  ]);
  assert.deepEqual(kept.map((r) => r.email), ['b@x.ae']);
  assert.equal(report.kept, 1);
  assert.equal(report.optOut, 3);
});

test('an opt-out reaches a person known by two addresses', () => {
  const { kept } = clean([
    row({ phone: '0501234567', opt_out: 'yes' }),
    row({ email: 'a@x.ae', phone: '0501234567' }),
    row({ email: 'a@x.ae', phone: '0507654321' }),
  ]);
  assert.deepEqual(kept, []);
});
