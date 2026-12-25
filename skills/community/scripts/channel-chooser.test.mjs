import test from 'node:test';
import assert from 'node:assert/strict';
import { choose, run } from './channel-chooser.mjs';

test('searchable many-to-many with ownership points to a forum', () => {
  const r = choose({ who: 'many', search: 'yes', private: 'no',
    fast: 'days', own: 'yes' });
  assert.deepEqual(r.picked, ['forum']);
  assert.ok(r.rejected.find((x) => x.name === 'discord'));
});

test('private one-to-one in minutes keeps the inbox and WhatsApp', () => {
  const r = run(['--who', 'one', '--search', 'no', '--private', 'yes',
    '--fast', 'minutes', '--own', 'no']);
  assert.deepEqual(r.picked, ['inbox', 'whatsapp']);
});

test('an unknown answer is refused', () => {
  assert.throws(() => choose({ who: 'all', search: 'no', private: 'no',
    fast: 'days', own: 'no' }), /bad --who/);
});
