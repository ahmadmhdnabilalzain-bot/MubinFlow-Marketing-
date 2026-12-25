// Ledger build-out, unit U09 (LEDGER 4mx): 4ge, 4gn, 4gb, 4gs, 4ht, 4hu,
// 4hw. The rules of 4gq, 4gr, 4hb, 4hn, 4hr and 4go sit in the tests of
// their own packages and landed-* files, named in org/ledger-map/.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = (p) => fs.readFileSync(p, 'utf8');
const flat = (s) => s.replace(/\s+/g, ' ').toLowerCase();
function walk(dir, ok, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, ok, out);
    else if (ok(p)) out.push(p);
  }
  return out;
}

// ---- 4ge: no Opus sub-sessions, never the fast mode -------------------
const WHO = '(workers?|sub-?sessions?|writers?|repairers?|candidates?'
  + '|subagents?)';
const OPUS = new RegExp(`\\b${WHO}\\b[^.\\n]{0,40}\\b(runs?|running|on|uses?`
  + `|using|sits?|is|are|=|:)\\s+(claude )?(opus|fable)`
  + `|\\b(opus|fable)\\b[^.\\n]{0,20}\\b${WHO}\\b`
  + `|\\bfast mode\\b`, 'i');
const NEGATED = /\b(no|never|not|none|without)\b/i;

/** Lines of a brief that give a worker Opus, or the fast mode. */
export function briefModelFaults(text) {
  return text.split('\n').map((l, i) => [i + 1, l])
    .filter(([, l]) => OPUS.test(l) && !NEGATED.test(l))
    .map(([n, l]) => `line ${n}: ${l.trim()}`);
}

test('4ge: the linter flags a worker given Opus or the fast mode', () => {
  assert.equal(briefModelFaults('Every worker runs Opus 5.5.').length, 1);
  assert.equal(briefModelFaults('The worker sits on Opus.').length, 1);
  assert.equal(briefModelFaults('Use fast mode for the sub-session.')
    .length, 1);
  assert.equal(briefModelFaults('Opus writers draft the prompts.').length, 1);
  assert.deepEqual(briefModelFaults('Every worker runs Sonnet 5.5.'), []);
  assert.deepEqual(briefModelFaults('No worker runs Opus. Never fast mode.'),
    []);
});

test('4ge: no brief gives a worker Opus or the fast mode', () => {
  const faults = [];
  for (const f of walk('docs/briefs', (p) => p.endsWith('.md'))) {
    for (const m of briefModelFaults(read(f))) faults.push(`${f} ${m}`);
  }
  assert.deepEqual(faults, []);
});

test('4ge: a brief names no model for a worker but Sonnet or Haiku', () => {
  const bad = [];
  for (const f of walk('docs/briefs', (p) => p.endsWith('.md'))) {
    for (const [i, l] of read(f).split('\n').entries()) {
      if (!/\bworkers?\b/i.test(l) || NEGATED.test(l)) continue;
      if (/\bclaude-opus|\bopus\b/i.test(l) && /\b(model|runs?)\b/i.test(l)
        && !/seat|agent|runtime|council|judge/i.test(l)) {
        bad.push(`${f}:${i + 1}`);
      }
    }
  }
  assert.deepEqual(bad, []);
});

test('4ge: CLAUDE.md still says only the lead runs Opus', () => {
  const t = flat(read('CLAUDE.md'));
  assert.match(t, /no sub-session runs opus/);
  assert.match(t, /every worker, writer and candidate is sonnet or haiku/);
  assert.match(t, /never the fast mode/);
});

// ---- 4gs: no practical is set to prove a skill ------------------------
const PRACTICAL = new RegExp('hands-on (test|task|exam|practical)'
  + '|practical (task|test|exam|assessment)'
  + '|^(render|export|produce|film|shoot|record|run|build) '
  + '(a|the|your|one) [^?]{0,60}\\b(clip|video|scene|file|animation|render'
  + '|script)\\b[^?]*$', 'i');

/** Questions (the text before "Expected") that set a hands-on task. */
export function practicalQuestions(text) {
  const out = [];
  for (const b of text.split(/^### /m).slice(1)) {
    const lines = b.split('\n');
    const i = lines.findIndex((l) => /^(Expected|Key|Answer)/i.test(l));
    const q = lines.slice(1, i < 0 ? lines.length : i).join(' ').trim();
    if (PRACTICAL.test(q)) out.push(q.slice(0, 80));
  }
  return out;
}

test('4gs: the checker finds a practical and passes an interview', () => {
  const task = '### Q1\nRender a 10 second clip of the logo in Blender.\n'
    + 'Expected answer: a file';
  const ask = '### Q1\nWhy does Cycles need a denoiser?\nExpected answer: x';
  assert.equal(practicalQuestions(task).length, 1);
  assert.deepEqual(practicalQuestions(ask), []);
  assert.equal(practicalQuestions('### Q2\nA hands-on test of the camera.\n'
    + 'Expected: a').length, 1);
});

test('4gs: no exam question file sets a practical', () => {
  const files = walk('evals', (p) => /questions[^/]*\.md$/.test(p));
  assert.ok(files.length > 100, 'question files found');
  const bad = [];
  for (const f of files) {
    for (const q of practicalQuestions(read(f))) bad.push(`${f}: ${q}`);
  }
  assert.deepEqual(bad, []);
});

test('4gs: the Blender question files still say no practical is set', () => {
  for (const f of ['questions-4.md', 'questions-5.md']) {
    assert.match(read(`evals/blender/${f}`), /No practical task is set/);
  }
  assert.match(read('evals/ffmpeg/questions.md'), /No practical tasks/);
});

// ---- 4gn: a connect tool first, Meta's own approval otherwise ---------
test('4gn: the route puts a connect service first, own Meta app after',
  () => {
    const t = read('docs/plan/app-connect.md');
    const first = t.indexOf('First choice: a connect service');
    const fall = t.indexOf('Fallback: the agency');
    assert.ok(first > 0 && fall > first, 'first choice before fallback');
    assert.match(t, /Business Verification/);
    assert.ok(t.indexOf('**Zernio**') < t.indexOf('**Ayrshare**'));
    assert.match(t, /What the client sees on Meta's consent screen/);
  });

test('4gn: the Zernio pack asks for posting rights by default (4ul)', () => {
  const t = flat(read('skills/zernio/scopes-and-access.md'));
  assert.match(t, /posting rights and read-only numbers \(ledger 4ul\)/);
  assert.match(t, /scopes=posting/);
});

// ---- 4ht, 4hu, 4hw: the logo package as steps with a must-give list ---
const PKG = 'org/logo-package.json';
const MUST = new RegExp('^## What the client must give[^\\n]*\\n'
  + '([\\s\\S]*?)(?=^## |$(?![\\s\\S]))', 'm');
const KEYWORDS = { 'confirmed logo': /confirmed logo/i,
  'five details': /five details|per card person/i,
  'QR link': /qr link|its link/i,
  'trade licence copy': /trade licence/i, shape: /shape/i,
  'company details': /legal name/i, 'languages wanted': /languages/i,
  'what the business does': /services/i,
  'signature details': /name, title/i, 'mail apps': /mail apps/i };

/** What is wrong with a package file, against the playbooks and sources.
 * `files` reads a path; `price` is the package price in AED. */
export function packageFaults(pkg, files, cost, price) {
  const e = [];
  const by = Object.fromEntries(pkg.steps.map((s) => [s.id, s]));
  for (const s of pkg.steps) {
    if (s.id !== 'logo' && s.after !== 'logo') {
      e.push(`${s.id}: not after logo`);
    }
    const book = files(`skills/${s.pack}/playbooks/${s.playbook}`);
    const m = MUST.exec(book);
    if ((s.clientMustGive.length > 0) && !m) e.push(`${s.id}: no must-give`);
    for (const g of s.clientMustGive) {
      if (m && !KEYWORDS[g].test(m[1])) {
        e.push(`${s.id}: playbook lacks ${g}`);
      }
    }
    const src = files('skills/business-kit/sources.md');
    for (const id of s.sources ?? []) {
      if (!src.includes(`## ${id}\n`)) e.push(`${s.id}: no source ${id}`);
    }
  }
  if (by['business-cards'].drafts !== 3) e.push('cards: not three drafts');
  if (!by['business-cards'].excluded.includes('printing')) e.push('printing');
  if (!by.stamp.needsLicence) e.push('stamp: no licence needed');
  if (by.stamp.versions.join() !== 'blue,black') e.push('stamp: versions');
  if (!by.stamp.takenFromLicence.includes('emirate')) e.push('stamp: emirate');
  // a price of 0 is not set (5ca): no share of it can be judged yet
  if (price > 0 && cost > pkg.costFlagShare * price) {
    e.push('cost over half the price');
  }
  return e;
}

const files = (p) => read(p);
// The costing file shows cost only, in USD (pricing is parked, 4qq);
// the price is the owner's row in org/prices.json, in AED.
const USD = Number(/3 Logo package \| - \(-\) \| - \(-\) \| ([\d.]+)/
  .exec(read('skills/costing/frameworks/service-costs.md'))[1]);
const COST = Math.round(USD * 3.6725);
const PRICES = JSON.parse(read('org/prices.json'));
const PRICE = (PRICES.items ?? PRICES.prices ?? PRICES)
  .find((p) => p.id === 'logo-identity').price;

test('4ht/4hu/4hw: the real logo package passes its checks', () => {
  const pkg = JSON.parse(read(PKG));
  assert.deepEqual(packageFaults(pkg, files, COST, PRICE), []);
  const prices = JSON.parse(read('org/prices.json'));
  const row = (prices.items ?? prices.prices ?? prices)
    .find((p) => p.id === pkg.price);
  assert.equal(row.price, PRICE, 'the costing table uses the owner price');
});

test('4ht/4hu/4hw: the checker fails each broken package', () => {
  const good = () => JSON.parse(read(PKG));
  assert.deepEqual(packageFaults(good(), files, COST, 1),
    ['cost over half the price'], 'a set price is still judged');
  const step = (p, id) => p.steps.find((s) => s.id === id);
  const faults = [
    (p) => { step(p, 'stamp').after = null; },
    (p) => { step(p, 'business-cards').drafts = 2; },
    (p) => { step(p, 'business-cards').excluded = []; },
    (p) => { step(p, 'stamp').needsLicence = false; },
    (p) => { step(p, 'stamp').versions = ['blue']; },
    (p) => { step(p, 'stamp').clientMustGive = ['QR link']; },
    (p) => { step(p, 'stamp').sources = ['S0']; },
  ];
  for (const plant of faults) {
    const p = good();
    plant(p);
    assert.notDeepEqual(packageFaults(p, files, COST, PRICE), [],
      plant.toString());
  }
  assert.ok(packageFaults(good(), files, 800, 1500).length > 0, 'cost');
});

test('4hw: no must-give section, no deliverable (stamp playbook)', () => {
  const book = (p) => p === 'skills/business-kit/playbooks/'
    + 'make-the-stamp-artwork.md' ? '## Steps\nnone\n' : read(p);
  const e = packageFaults(JSON.parse(read(PKG)), book, COST, PRICE);
  assert.ok(e.includes('stamp: no must-give'), e.join());
});

// LEDGER 5dj: letterhead and presentation are steps of the logo service
test('5dj: letterhead and presentation are logo steps', () => {
  const pkg = JSON.parse(read(PKG));
  const by = Object.fromEntries(pkg.steps.map((s) => [s.id, s]));
  for (const [id, out, book] of [
    ['letterhead', 'Word and print-ready PDF', 'make-the-stationery.md'],
    ['presentation', 'PowerPoint', 'make-the-deck.md']]) {
    assert.ok(by[id], `no step ${id}`);
    assert.equal(by[id].owner, 'logo-designer', id);
    assert.equal(by[id].after, 'logo', id);
    assert.equal(by[id].deliverable, out, id);
    assert.equal(by[id].playbook, book, id);
    assert.ok(by[id].clientMustGive.length >= 3, id);
  }
});

test('5dj: the service name lists letterhead and presentation', () => {
  const s = JSON.parse(read('org/service-chats.json')).services
    .find((x) => x.id === 'logo');
  for (const w of [/letterhead/, /presentation/]) {
    assert.match(s.name.en, w);
  }
  assert.doesNotMatch(s.name.en, /profile/i);
  const held = JSON.parse(read('org/client-arabic/held.json')).lines;
  const flatOf = (v) => [v].flat().join('');
  assert.equal(flatOf(held['service-chats']['name.logo']), s.name.en);
  assert.match(flatOf(held.logo['msg.delivery']),
    /letterhead.*presentation/);
});

test('4ht/4hu: the logo hand-over passes the job on after confirmation',
  () => {
    const t = flat(read('skills/logo-designer/playbooks/hand-over.md'));
    assert.match(t, /once the client confirms the logo/);
    assert.match(t, /business kit/);
    assert.match(t, /three business card drafts/);
    assert.match(t, /printing and making the physical stamp are not/);
    const stamp = flat(read('skills/business-kit/playbooks/'
      + 'make-the-stamp-artwork.md'));
    assert.match(stamp, /no licence, no stamp/);
    assert.match(stamp, /two versions, a blue and a black/);
  });
