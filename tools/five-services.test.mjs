// LEDGER 5di: the five agreed services and nothing else, over every
// tracked file. Planted faults prove each check can fail.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { ALLOWED, BANNED, catalogueProblems, fileHits, hitLines,
  listProblems, nameProblems, offeredProblems, rulesFor, ROOT, treeLines }
  from './lib/five-services.mjs';

const json = (f) => JSON.parse(
  fs.readFileSync(path.join(ROOT, f), 'utf8'));
const catalogue = json('org/services.json');
const offered = () => ({ chats: json('org/service-chats.json'),
  prices: json('org/prices.json'), packages: json('org/packages.json'),
  intakes: intakeSets() });

/** The files of org/intake/ that are a set of their own: not lines a
 * set holds under `with`, and not the every-* lines all sets share. */
function intakeSets() {
  const names = fs.readdirSync(path.join(ROOT, 'org/intake'))
    .map((f) => f.replace(/\.json$/, ''));
  const shared = new Set(names.flatMap(
    (n) => json(`org/intake/${n}.json`).with ?? []));
  return names.filter((n) => !n.startsWith('every-') && !shared.has(n));
}

test('chats, prices, packages and intakes offer only the five', () => {
  assert.deepEqual(offeredProblems(offered()), []);
});

test('planted: a chat, price, package or intake form returns', () => {
  const o = offered();
  o.chats.services.push({ id: 'ugc', intake: 'videography' });
  o.prices.items.push({ id: 'signage' });
  o.packages.packages.push({ id: 'influencer-1' });
  o.intakes.push('photography');
  assert.deepEqual(offeredProblems(o), ['chats offers ugc',
    'chat ugc opens intake videography', 'prices offers signage',
    'packages offers influencer-1', 'intakes offers photography']);
});

test('the catalogue sells the five services and no other', () => {
  assert.deepEqual(catalogueProblems(catalogue), []);
});

test('planted: a sixth service or route returns', () => {
  const more = { services: [...catalogue.services, { id: 'conversion' }],
    routes: [...catalogue.routes, { id: 'ugc' }] };
  assert.deepEqual(catalogueProblems(more),
    ['sixth service conversion', 'route ugc']);
});

test('planted: a removed document, pack or name returns', () => {
  const planted = ['ugc clip', 'an influencer', 'videography',
    'company profile', 'vehicle wrap', 'signage', 'a billboard',
    'print vendor', 'retail media', 'Mailchimp', '"proposal"',
    'skills/crm-email/SKILL.md', 'Klaviyo',
    'out-of-home', 'the CLV model', 'service-plan', 'app marketing',
    'a digital business card', 'wallet passes', 'an NFC tag',
    'card/ and vcard/', 'the digital card page'];
  for (const text of planted) {
    assert.equal(fileHits('a.md', text).length, 1, text);
  }
  assert.equal(fileHits('org/cost-model.json', '{}').length, 1);
  for (const text of ['a brochure', 'two flyers', 'a leaflet',
    'podcasts', 'press ads', 'the roll-up', 'a booklet', 'annual report',
    'packaging design', 'menu design', 'a trade show', 'newsletter']) {
    assert.equal(fileHits('a.md', text).length, 1, text);
  }
  for (const text of ['compliment slips', 'a social kit', 'cover banner',
    'social and WhatsApp kit', 'header banners']) {
    assert.equal(fileHits('a.md', text).length, 1, text);
  }
  for (const text of ['an envelope', 'the invoice slots', 'saddle stitch',
    'the spine', 'the profile and kit', 'bilingualProfile', 'a wall sign',
    'pack packaging', 'a numbered booklet']) {
    assert.notDeepEqual(fileHits('skills/business-kit/a.md', text), [], text);
  }
  assert.deepEqual(fileHits('apps/pay.ts', 'the invoice, the envelope'), []);
  assert.deepEqual(fileHits('skills/business-kit/a.md',
    'the profile picture, a colour profile, sign off, email signature'), []);
  for (const text of ['a clinic profile', 'studied UAE profiles',
    'a weak first spread', 'one loud spread', 'per page spread',
    "a real company's profile", 'the first profile.']) {
    assert.notDeepEqual(fileHits('skills/business-kit/a.md', text), [], text);
  }
  assert.deepEqual(fileHits('skills/logo-designer/a.md',
    'the spread of round one; heads spread black'), []);
  assert.equal(BANNED.length, 20);
  assert.ok(!Object.keys(treeLines(ROOT)).some((f) =>
    f.startsWith('spend/')), 'a record of money paid is history');
});

test('planted: a new mention of Pinterest', () => {
  for (const file of ['apps/a.ts', 'packages/a/src/b.ts', 'org/a.json',
    'agents/a/agent.md', 'docs/standards/a.md']) {
    assert.equal(fileHits(file, 'post it to Pinterest').length, 1, file);
  }
  assert.equal(fileHits('packages/connect-pinterest/a.ts', '').length, 1);
  assert.deepEqual(fileHits('skills/a/b.md', 'Pinterest'), []);
});

test('planted: services counted as other than five', () => {
  for (const text of ['six services', 'a six-service firm', 'sixth service',
    'seven services', '6 client services', 'ستة خدمات', 'خدمة سادسة']) {
    assert.equal(fileHits('a.md', text).length, 1, text);
  }
  assert.deepEqual(fileHits('a.md', 'the five services, one service, '
    + '2 service hours, 3 service pages, shared craft'), []);
});

// The reach: every tracked file, except the guards and the history
// folders of five-services.mjs. docs/standards is not history. Of the
// history, docs/briefs and docs/ledger are read for the count alone.
test('the reach: standards in full, briefs and ledger for the count', () => {
  const names = (f) => rulesFor(f).map((b) => b.name);
  assert.equal(names('docs/standards/a.md').length, BANNED.length);
  for (const f of ['docs/briefs/a.md', 'docs/ledger/a.md']) {
    assert.deepEqual(names(f), ['a count of services other than five']);
  }
  assert.deepEqual(names('docs/verification/a.txt'), []);
  assert.deepEqual(names('LEDGER.md'), []);
});

test('ad measurement and the agency-only job are not hits', () => {
  assert.deepEqual(fileHits('a.ts', 'conversions, conversion rate, '
    + 'job: "agency-only", attribution, a proposal to the client, '
    + 'the client\'s own photo shoot, product photography, a press '
    + 'quote, a car showroom vehicle, outdoor seating'), []);
});

// The owner removes such work; keeping it under a label is not removal.
const LABEL = /not\s+a\s+service\s+we\s+sell|advice[\s-]+only/i;
const labelled = (texts) => texts.filter(([, text]) => LABEL.test(text))
  .map(([file]) => file);

test('planted: a file kept under a label', () => {
  assert.deepEqual(labelled([['a.md', 'Advice only for CRM.'],
    ['b.md', 'not a\nservice we sell'], ['c.md', 'We sell no shoots.']]),
  ['a.md', 'b.md']);
});

test('no pack keeps removed work under a label', () => {
  const tracked = execFileSync('git', ['ls-files', 'skills'],
    { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((f) =>
    f.endsWith('.md') && fs.existsSync(path.join(ROOT, f)));
  assert.deepEqual(labelled(tracked.map((f) =>
    [f, fs.readFileSync(path.join(ROOT, f), 'utf8')])), []);
});

test('planted: a changed or new line cannot take a kept one\'s place',
  () => {
    const list = { reasons: { r: 'why it stays' }, files: {
      'a.md': [['r', 'the client\'s ', 'brochure']] } };
    const at = (text) => ({ 'a.md': hitLines('a.md', text) });
    const kept = '  the client\'s brochure  \nplain\n';
    assert.deepEqual(listProblems(at(kept), list), []);
    assert.deepEqual(listProblems(at('we lay out a brochure'), list),
      ['a.md: not listed: we lay out a brochure',
        'a.md: listed, gone: the client\'s brochure']);
    assert.deepEqual(listProblems(at(kept + kept), list),
      ['a.md: not listed: the client\'s brochure']);
  });

test('planted: a row with no reason fails', () => assert.deepEqual(
  listProblems({ 'a.md': ['a flyer'] },
    { reasons: {}, files: { 'a.md': [['r', 'a flyer']] } }),
  ['a.md: no reason: a flyer']));

test('every line naming a removed thing is listed with its reason', () => {
  const found = listProblems(treeLines(), ALLOWED);
  const files = new Set(found.map((p) => p.split(': ')[0]));
  assert.deepEqual([...files], [], `${found.length} lines in ${files.size} `
    + `files:\n${found.slice(0, 40).join('\n')}`);
});

test('a key ending in * stands for the one file it starts', () => {
  const found = { 'org/notes/abcdef.json': ['a flyer'] };
  const list = (key) => ({ reasons: { r: 'a note' },
    files: { [key]: [['r', 'a flyer']] } });
  assert.deepEqual(listProblems(found, list('org/notes/abc*')), []);
  const two = { ...found, 'org/notes/abczzz.json': ['a flyer'] };
  assert.match(listProblems(two, list('org/notes/abc*')).join(),
    /org\/notes\/abc\*: stands for 2 files/);
  assert.match(listProblems(found, list('org/notes/zzz*')).join(),
    /org\/notes\/zzz\*: stands for 0 files/);
});

test('the catalogue counts five services, named as the chats name them',
  () => {
    assert.deepEqual(nameProblems(catalogue, offered()), []);
  });

test('planted: an old name, a sixth counted row or a package name', () => {
  const o = offered();
  const rows = structuredClone(catalogue.services);
  rows.find((s) => s.id === 'paid').name = 'Paid media';
  delete rows.find((s) => s.id === 'paid-search').kind;
  o.packages.services[0].name = 'Social media content and scheduling';
  const found = nameProblems({ ...catalogue, services: rows }, o)
    .join('; ');
  assert.match(found, /paid is named "Paid media"/);
  assert.match(found, /6 rows are services, not five/);
  assert.match(found, /package service is named/);
});

test('the form a chat opens is named as that chat', () => {
  // website and logo keep their own form names (LEDGER 4dz)
  for (const c of offered().chats.services
    .filter((x) => !['website', 'logo'].includes(x.id))) {
    assert.equal(json(`org/intake/${c.intake}.json`).name.en, c.name.en,
      c.intake);
  }
  const web = json('apps/web/src/messages/en.json');
  assert.doesNotMatch(JSON.stringify(web), /Paid media|Organic social/);
});
