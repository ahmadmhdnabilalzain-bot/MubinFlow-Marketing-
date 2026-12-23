import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSpf } from './dns-auth-check.mjs';

test('lookups with a qualifier are counted', () => {
  const inc = Array.from({ length: 11 }, (_, i) => `+include:s${i}.ae`);
  const msgs = checkSpf([`v=spf1 ${inc.join(' ')} -all`])
    .map((f) => f.msg).join(' | ');
  assert.match(msgs, /11 include tags/);
  assert.match(msgs, /11 DNS lookups/);
});
