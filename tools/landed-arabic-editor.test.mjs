// Proves the E1R3 arabic-editor fixes landed and cannot recur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'skills/arabic-editor';
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const sc = (n) => import(`../${ROOT}/scripts/${n}.mjs`);

function allMd(dir = ROOT, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) {
      if (f !== 'evals') allMd(p, out);
    } else if (p.endsWith('.md')) out.push(p);
  }
  return out;
}

const FIXES = [
  { id: 'F1', file: 'frameworks/machine-and-translated-arabic.md',
    phrase: 'Fresh-write test', client: 'Marsa Bakehouse',
    playbook: 'playbooks/review-written-copy.md', step: '2a.',
    also: 'playbooks/review-transcreated-advert.md',
    router: 'fluent but translated' },
  { id: 'F2', file: 'frameworks/punctuation-and-marks.md',
    phrase: 'Joining and stretching', client: 'Nujoom Rewards',
    also: 'frameworks/transliteration-of-names.md',
    playbook: 'playbooks/review-titles-and-graphics.md',
    router: 'kashida' },
  { id: 'F3', file: 'frameworks/mixed-direction-lines.md',
    phrase: 'Marks beside a Latin code', client: 'Hanin Parcels',
    playbook: 'playbooks/review-written-copy.md',
    router: 'Arabic query sign' },
  { id: 'F4', file: 'frameworks/religious-and-cultural-phrases.md',
    phrase: 'Who decides the tone', client: 'Qalam Tutoring',
    playbook: 'playbooks/review-written-copy.md',
    router: 'blessing beside a price' },
  { id: 'F5', file: 'playbooks/review-bilingual-equivalence.md',
    phrase: 'Re-checks run', client: 'Wafra Savings',
    playbook: 'playbooks/review-bilingual-equivalence.md',
    also: 'checklists/review-bilingual.md', router: 'a rate in two' },
  { id: 'F6', file: 'frameworks/mixed-direction-lines.md',
    phrase: 'client text may carry isolates', client: 'Zaytoon Meals',
    also: 'tools.md', playbook: 'playbooks/review-written-copy.md',
    router: 'isolate' },
  { id: 'F7', file: 'playbooks/review-written-copy.md',
    phrase: 'Estimate words', client: 'Jisr Courier',
    playbook: 'playbooks/review-written-copy.md',
    also: 'checklists/review-written-copy.md',
    router: 'app strings, estimates' },
  { id: 'F8', file: 'frameworks/diacritics.md',
    phrase: 'Strip only the named set', client: 'Mizan Library',
    playbook: 'frameworks/diacritics.md', router: 'normalise' },
];

for (const f of FIXES) {
  test(`${f.id}: method, example and Router line landed`, () => {
    const t = read(f.file);
    assert.ok(t.includes(f.phrase),
      `${f.file} lacks the phrase "${f.phrase}"`);
    assert.ok(t.includes(f.client),
      `${f.file} lacks the worked example for ${f.client}`);
    if (f.step) {
      assert.ok(read(f.playbook).includes(f.step + ' **'),
        `${f.playbook} lacks step ${f.step}`);
    }
    if (f.also) {
      const key = f.id === 'F5' ? 'yearly' : f.phrase;
      const t2 = read(f.also).toLowerCase();
      assert.ok(t2.includes(key.toLowerCase())
        || t2.includes(f.phrase.toLowerCase()),
      `${f.also} lacks the pointer for ${f.id}`);
    }
    const router = read('SKILL.md').split('## Router')[1];
    assert.ok(router.includes(f.router),
      `SKILL.md Router lacks "${f.router}" for ${f.id}`);
  });
}

test('Router names the playbook before the framework (F1, F7)', () => {
  const r = read('SKILL.md').split('## Router')[1];
  const block = r.split('- [Bilingual]')[0];
  const i = block.indexOf('step 2a');
  assert.ok(i > block.indexOf('review-written-copy.md'),
    'Written copy Router line must name step 2a after the playbook');
  assert.ok(block.indexOf('step 7a') > 0,
    'Written copy Router line lacks step 7a');
});

test('F5: yearly simple and compounded figures, step 8 and checklist', () => {
  const p = read('playbooks/review-bilingual-equivalence.md');
  assert.ok(/8\. \*\*Re-checks run/.test(p), 'bilingual lacks step 8');
  assert.ok(p.includes('compounded') && p.includes('simple'),
    'bilingual step 4a lacks both yearly figures');
  assert.ok(read('checklists/review-bilingual.md').includes('compounded'),
    'bilingual checklist lacks the yearly figures item');
});

test('F7: written-copy checklist item on estimate words', () => {
  assert.ok(read('checklists/review-written-copy.md').includes('"up to"'),
    'written-copy checklist lacks the estimate item');
});

test('F6 corrected lines: isolates barred in stored agency docs only', () => {
  const tools = read('tools.md');
  const mixed = read('frameworks/mixed-direction-lines.md');
  for (const [name, t] of [['tools.md', tools], ['mixed', mixed]]) {
    assert.ok(t.includes('stored agency documents'),
      `${name} must say the bar is for stored agency documents only`);
  }
  assert.ok(!mixed.includes('the copy carries only [LRM] or [ALM]'),
    'mixed-direction still bars isolates in client text');
  assert.ok(!mixed.includes('so isolates are the\n   designer'),
    'mixed rule 8 still bars isolates everywhere');
  assert.ok(!tools.includes('refused in stored text, so direction'),
    'tools.md still bars isolates everywhere');
});

test('stale phrases are gone from every .md in the pack', () => {
  const stale = [/escalate to the owner/i, /the operator decides/i,
    /silence is not approval/i, /revision fee/i, /add us as a partner/i,
    /share your login/i, /invite [^.\n]* as admin/i];
  for (const p of allMd()) {
    const t = readFileSync(p, 'utf8');
    for (const re of stale) {
      assert.ok(!re.test(t), `${p} still has stale phrase ${re}`);
    }
  }
});

test('translated-tells: counts and lines on fresh text', async () => {
  const { scan } = await sc('translated-tells');
  const r = scan('يتم توصيل طلبك بشكل سريع\nنحن فخورون جداً بخبزنا');
  assert.deepEqual(r.hits.map((h) => h.id).sort(),
    ['bi-shakl', 'intensifier', 'yatimm'].sort());
  assert.equal(scan('').count, 0);
});

test('joining-scan: positions, and a clean string', async () => {
  const { scanString } = await sc('joining-scan');
  const r = scanString('نـجوم‏');
  assert.deepEqual(r.found.map((x) => [x.cp, x.at]),
    [['U+0640', 1], ['U+200F', 5]]);
  assert.equal(scanString('نجوم').found.length, 0);
});

test('bidi-class: query sign is AL, never neutral', async () => {
  const { classOf } = await sc('bidi-class');
  assert.equal(classOf('؟'), 'AL');
  assert.equal(classOf('٪'), 'ET');
  assert.equal(classOf('‎'), 'L');
  assert.equal(classOf('#'), 'ET');
});

test('rate-periods: monthly to yearly, and quarterly edge', async () => {
  const { yearly } = await sc('rate-periods');
  const m = yearly(0.25, 'month', 'flat');
  assert.equal(m.simple, 3);
  assert.equal(m.compounded, 3.04);
  const q = yearly(1, 'quarter');
  assert.equal(q.simple, 4);
  assert.match(q.balance, /ask/);
});

test('strip-marks: keeps hamza marks, reports changes', async () => {
  const { strip, report } = await sc('strip-marks');
  assert.equal(strip('أَحْمَد'),
    'أحمد');
  assert.equal(strip('مَاء'), 'ماء');
  const r = report(['مَّ']);
  assert.equal(r[0].marksRemoved, 2);
});
