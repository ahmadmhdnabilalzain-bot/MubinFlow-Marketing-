// 5co: delivery holds the eye record of exactly the files it sends, the
// whole-site review covers every page type, and the answer is compact.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { register } from 'tsx/esm/api';
import { eyeReview } from './lib/cheap-look/eye.mjs';
import { readList } from './lib/cheap-look/list.mjs';
import { pageTypes, reviewSite, siteLookFaults }
  from './lib/cheap-look/site.mjs';

register();
const ids = readList().map((l) => l.id);
const f = (path, text = '<p>x</p>') => ({ path, bytes: Buffer.from(text) });
const SITE = [f('index.html'), f('about.html'), f('team.html'),
  f('contact.html', '<form></form>'), f('404.html'),
  f('ar/index.html'), f('site.css', 'p{}')];
const ok = async () => ({ ok: true, faults: [], costUsd: 0.1 });
const compact = (over = {}) => JSON.stringify({ clear: ids.filter((i) => !(
  i in (over.broken ?? {}))), unseen: [], absent: [], broken: {}, ...over });
const shots = ['desktop', 'phone', 'movement', 'arabic'].map((view) => ({
  view, name: `${view}.jpg`, bytes: Buffer.from('x') }));

test('a compact answer passes; a repeated or missing id is refused',
  async () => {
    const run = (text) => eyeReview({ kind: 'page', pictures: shots,
      ask: async () => ({ text, costUsd: 0 }) });
    assert.equal((await run(compact())).ok, true);
    const twice = await run(compact({ absent: ['C1'] }));
    assert.match(twice.faults.join(' '), /C1 is answered twice/);
    const short = await run(JSON.stringify({ clear: ids.slice(1) }));
    assert.match(short.faults.join(" "), /1 lines skipped \(C1\)/);
    const broke = await run(compact({ broken: { C2: { where: 'the top',
      seen: 'a centred pair', how: 'nothing composed' } } }));
    assert.deepEqual(broke.broken.map((b) => b.id), ['C2']);
  });

test('the list rides in the cached system text, not the task', async () => {
  let seen;
  await eyeReview({ pictures: shots, ask: async (r) => {
    seen = r; return { text: compact(), costUsd: 0 };
  } });
  assert.match(seen.system, /stable text[\s\S]*C130\./);
  assert.doesNotMatch(seen.task, /C130\. \*\*Never/);
});

test('every page type is reviewed: first, inner, form, 404, Arabic', () => {
  assert.deepEqual(pageTypes(SITE), ['index.html', 'ar/index.html',
    'about.html', 'contact.html', '404.html']);
});

test('delivery needs the record of exactly the files it sends', async () => {
  const look = await reviewSite(SITE, { review: ok });
  assert.deepEqual(siteLookFaults(SITE, look), []);
  assert.match(siteLookFaults(SITE, null)[0], /never reviewed/);
  const edited = SITE.map((x) => x.path === 'team.html'
    ? f('team.html', '<p>changed</p>') : x);
  assert.match(siteLookFaults(edited, look)[0], /team\.html/);
  assert.match(siteLookFaults([...SITE, f('new.html')], look)[0],
    /new\.html/);
  assert.match(siteLookFaults(SITE.slice(1), look)[0], /index\.html/);
});

test('one broken page type refuses the whole site', async () => {
  const look = await reviewSite(SITE, { review: async (file) => (
    file.endsWith('404.html') ? { ok: false, faults: ['cheap look C121'],
      costUsd: 0 } : ok()) });
  assert.equal(look.ok, false);
  assert.match(siteLookFaults(SITE, look)[0], /404\.html.*C121/);
});
