import test from 'node:test';
import assert from 'node:assert/strict';
import { scan } from './text-hygiene.mjs';

const codes = (t) => scan(t).map((f) => f.code);

test('clean Arabic line with a Latin brand has no findings', () => {
  assert.deepEqual(scan('مرحبا بكم في Daleel Home Care، اتصلوا بنا؟'), []);
});

test('mixed digit sets flag the minority set with positions', () => {
  const f = scan('٣ غرف و٤ حمامات و 5 مواقف').filter(
    (x) => x.code === 'MIXED-DIGITS');
  assert.equal(f.length, 1);
  assert.equal(f[0].text, '5');
  assert.equal(f[0].line, 1);
});

test('digits inside Latin tokens do not count', () => {
  assert.deepEqual(codes('خدمة Q4 و COVID-19 في ٣ أيام'), []);
});

test('Persian digits and Persian letters are errors', () => {
  assert.ok(codes('عدد ۳').includes('EXT-DIGITS'));
  const p = scan('مدینه كبيرة');
  assert.equal(p[0].code, 'PERSIAN-LETTER');
  assert.ok(codes('کتاب').includes('PERSIAN-LETTER'));
});

test('Latin punctuation in Arabic runs, thousands comma left alone', () => {
  assert.ok(codes('هل تريد?').includes('LATIN-PUNCT'));
  assert.ok(codes('نعم, لا').includes('LATIN-PUNCT'));
  assert.ok(codes('Hello, مرحبا').length === 0);
  assert.deepEqual(codes('السعر 1,200 درهم'), []);
});

test('bidi marks: overrides error, isolates warn', () => {
  const o = scan('نص ‮معكوس');
  assert.equal(o[0].severity, 'error');
  const w = scan('نص ‏آخر');
  assert.equal(w[0].severity, 'warn');
  assert.equal(w[0].index, 3);
});

test('tatweel: misuse is an error, decorative one a warning', () => {
  assert.equal(scan('الـــسلام')[0].severity, 'error');
  assert.equal(scan('ـكتاب')[0].severity, 'error');
  assert.equal(scan('اـب')[0].severity, 'error');
  const ok = scan('كـتاب');
  assert.equal(ok[0].severity, 'warn');
});

test('ya and alef maqsura swaps, with the article prefix', () => {
  assert.ok(codes('هذا فى البيت').includes('MAQSURA-YA'));
  assert.ok(codes('والذى جاء').includes('MAQSURA-YA'));
  assert.ok(codes('الى المنزل').length === 0);
  assert.ok(codes('إلي المنزل').includes('MAQSURA-YA'));
  assert.deepEqual(codes('في البيت على الطاولة إلى الأبد'), []);
  assert.equal(scan('علي')[0].severity, 'warn');
});

test('doubled spaces and positions on a second line', () => {
  const f = scan('سطر أول\nشكرا  لكم');
  assert.equal(f[0].code, 'DOUBLE-SPACE');
  assert.equal(f[0].line, 2);
  assert.equal(f[0].col, 5);
});

test('empty text is clean', () => {
  assert.deepEqual(scan(''), []);
});
