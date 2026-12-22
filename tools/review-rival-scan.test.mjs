// Review of the intake rival scan (LEDGER 4yj): the filed name is what
// the never-name-a-rival gate bans, so it must be the company's label,
// never a country or language part of the address.
import test from 'node:test';
import assert from 'node:assert/strict';
import { scanRivals } from './lib/rival-scan.mjs';

const site = { text: `# fine work\n${'detail '.repeat(300)}`,
  links: Array.from({ length: 30 }, (_, i) => `/p${i}`) };

test('a country or shop part of the address is not the name', async () => {
  const urls = ['https://uk.alpha.com', 'https://shop.beta.co.uk',
    'https://en.gamma.com.au', 'https://delta.ae'];
  const got = await scanRivals({ sector: 'retail' }, {
    search: { search: async () => urls.map((url) => ({ url,
      title: 'Home' })) },
    sites: { read: async () => site } }, new Date('2026-12-22'));
  assert.deepEqual(got.rivals.map((r) => r.name),
    ['alpha', 'beta', 'gamma', 'delta']);
});
