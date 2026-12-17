import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jobs, namedFiles, shaLines } from './visual-recapture.mjs';

const ev = { entries: [
  { id: 'a', pages: [{ kind: 'home', url: 'https://a.test',
    pictures: ['lab/w-visual-evidence/shots/a/home-desktop-first.webp'] },
  { kind: 'case', url: 'https://a.test/c',
    pictures: ['lab/owner-captures/x.webp'] }],
  aspects: { motion: { pictures: [], video: 'lab/w-visual-evidence/v.mp4' } } },
  { id: 'b', notSeen: { reason: 'wall' }, pages: [] },
] };

test('4mg recapture lists a job per own page only', () => {
  const j = jobs(ev);
  assert.equal(j.length, 1);
  assert.deepEqual([j[0].id, j[0].kind], ['a', 'home']);
  assert.equal(jobs(ev, 'b').length, 0);
});

test('4mg the sha256 list has the "<hex>  <path>" form', () => {
  const l = shaLines(['f.webp'], () => Buffer.from('x'));
  assert.match(l[0], /^[0-9a-f]{64} {2}f\.webp$/);
});

test('4mg named files are the ones that exist', () => {
  const f = namedFiles(ev, (p) => p.endsWith('.mp4'));
  assert.deepEqual(f, ['lab/w-visual-evidence/v.mp4']);
});

import { pngName, place, salvage, missing, videoJobs }
  from './visual-recapture.mjs';

test('4mg short codes and long names map to the capture files', () => {
  assert.equal(pngName('a/s/x/home-d1.webp'), 'desktop-first');
  assert.equal(pngName('a/s/x/home-df.webp'), 'desktop-full');
  assert.equal(pngName('a/s/x/home-p1.webp'), 'phone-first');
  assert.equal(pngName('a/s/x/home-pf.webp'), 'phone-full');
  assert.equal(pngName('a/x/home-desktop-first.webp'), 'desktop-first');
  assert.equal(pngName('a/s/x/home-mdc.webp'), null);
});

test('4mg place converts each picture the folder holds', () => {
  const got = [];
  const j = { pics: ['o/home-d1.webp', 'o/home-pf.webp', 'o/home-p1.webp'] };
  const n = place(j, '/t', (src, dest) => { got.push([src, dest]); return 1; },
    (f) => !f.endsWith('phone-first.png'));
  assert.equal(n, 2);
  assert.deepEqual(got, [['/t/desktop-first.png', 'o/home-d1.webp'],
    ['/t/phone-full.png', 'o/home-pf.webp']]);
});

test('4mg salvage matches a folder to its job by address', () => {
  const js = [{ url: 'https://a.test/x/', pics: [] },
    { url: 'https://b.test', pics: [] }];
  const seen = [];
  const n = salvage(js, ['/t1', '/t2'], (d) => (d === '/t1'
    ? { url: 'https://a.test/x' } : (() => { throw new Error('no'); })()),
  (j, d) => { seen.push([j.url, d]); return 4; });
  assert.equal(n, 4);
  assert.deepEqual(seen, [['https://a.test/x/', '/t1']]);
});

test('4mg missing jobs and clips are the ones not on disk', () => {
  const js = [{ pics: ['p/a-d1.webp'] }, { pics: ['p/b-d1.webp'] }];
  assert.equal(missing(js, (f) => f === 'p/a-d1.webp').length, 1);
  const v = videoJobs(ev, () => false);
  assert.deepEqual(v.map((x) => [x.id, x.url]), [['a', 'https://a.test']]);
});

test('4mg an address with no scheme is read as https', async () => {
  const { withScheme } = await import('./visual-recapture.mjs');
  assert.equal(withScheme('a.test/x'), 'https://a.test/x');
  assert.equal(withScheme('http://a.test'), 'http://a.test');
});
