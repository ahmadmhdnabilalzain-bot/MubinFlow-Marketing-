// The Arabic check (LEDGER 4vi): an Arabic error planted in a client
// string fails the check; the real strings pass.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkText, checkLines, spell, allowed, ALLOW_FILE, isCleared }
  from './arabic-check.mjs';
import { clientLines } from './arabic-check-strings.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rules = (t) => checkText(t, { spell: false }).findings
  .map((f) => f.rule);
const hasSpell = spell([{ id: 'x', ar: 'كتاب' }]).ran;
// CI installs hunspell-ar; there a missing dictionary is a failure.
const spellTest = (name, fn) => (hasSpell || process.env.CI
  ? test(name, fn) : test(name, { skip: 'no hunspell-ar here' }, fn));

test('good Arabic passes', () => {
  assert.deepEqual(rules('أضف السجل، ثم احفظ الصفحة.'), []);
  assert.deepEqual(rules('ادفع عبر WhatsApp أو {name} أو «Save»'), []);
});

test('planted punctuation faults are found', () => {
  assert.ok(rules('أضف السجل, ثم احفظ.').includes('latin-comma'));
  assert.ok(rules('هل تم الحفظ?').includes('latin-question'));
  assert.ok(rules('اضغط على "حفظ" الآن').includes('straight-quotes'));
  assert.ok(rules('هل تم الحفظ ؟').includes('space-before-mark'));
  assert.ok(rules('حفظ،ثم خروج').includes('no-space-after-mark'));
});

test('planted other-country and spoken words are found', () => {
  assert.ok(rules('دلوقتي احفظ الملف').includes('other-country-word'));
  assert.ok(rules('بدي أضيف صفحة جديدة').includes('other-country-word'));
  assert.ok(rules('أبغى أضيف صفحة').includes('other-country-word'));
  assert.ok(rules('اشوف الصفحة الآن').includes('spoken-word'));
});

test('planted brand spellings and broken mixed script are found', () => {
  assert.ok(rules('مرحباً بك في موبين فلو').includes('brand-in-arabic'));
  assert.ok(rules('أرسل عبر واتساب').includes('brand-in-arabic'));
  assert.ok(rules('اكتب في الصفحةMubinFlow الآن').includes('glued-script'));
  assert.ok(rules('اكتب \u202Eنصاً').includes('bidi-control'));
  assert.ok(rules('هذا هذا خطأ').includes('repeated-word'));
  assert.ok(rules('السعر ١٢ درهماً و 15 يوماً').includes('mixed-digits'));
});

test('a word that stands for itself is not a brand slip', () => {
  assert.deepEqual(rules('أماكنك محفوظة'), []);
  assert.deepEqual(rules('مبين فلو - التسويق'), []);
  assert.deepEqual(rules('بنداً بنداً'), []);
});

spellTest('a planted misspelling is found by the dictionary', () => {
  const f = checkText('اضغط على الزر ضضضضضضض الآن').findings;
  assert.ok(f.some((x) => x.source === 'hunspell'
    && x.excerpt === 'ضضضضضضض'));
});

spellTest('the real client strings pass, every one', () => {
  const lines = clientLines(ROOT);
  assert.ok(lines.length > 1500, `only ${lines.length} lines found`);
  const r = checkLines(lines);
  assert.ok(r.spell.ran);
  assert.deepEqual(r.findings.map((f) => `${f.line} ${f.excerpt}`), []);
});

spellTest('a fault planted in a client file fails the scan', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arabic-'));
  const dir = path.join(tmp, 'org/client-arabic');
  fs.mkdirSync(dir, { recursive: true });
  const src = JSON.parse(fs.readFileSync(
    path.join(ROOT, 'org/client-arabic/ar.json'), 'utf8'));
  src.rounds.included = 'تشمل خدمتك جولتين من التعديلات, شكراً.';
  fs.writeFileSync(path.join(dir, 'ar.json'), JSON.stringify(src));
  const r = checkLines(clientLines(tmp));
  assert.ok(r.findings.some((f) => f.rule === 'latin-comma'
    && f.line.endsWith('#rounds.included')));
});

test('the allow list gives a reason for every word', () => {
  const j = JSON.parse(fs.readFileSync(ALLOW_FILE, 'utf8'));
  for (const [w, why] of Object.entries(j.words)) {
    assert.ok(why.length > 8, `${w} has no reason`);
  }
  assert.ok(isCleared(allowed(), 'والنطاقات'));
  assert.ok(!isCleared(allowed(), 'ضضضضضضض'));
});

test('the command exits 1 on a fault and 0 on clean text', () => {
  const run = (t) => spawnSync('node', [path.join(ROOT,
    'tools/arabic-check.mjs'), '--no-spell', '--text', t],
  { encoding: 'utf8' });
  assert.equal(run('أضف السجل، ثم احفظ.').status, 0);
  const bad = run('أضف السجل, ثم احفظ.');
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /latin-comma/);
});
