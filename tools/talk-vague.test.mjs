// LEDGER 5df, 5dp: "make it more luxurious" is no change, however it is
// padded; a true instruction never goes back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { hollow, hollowAt, said } from './lib/talk-hollow.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const VAGUE = ['make it more luxurious', 'make the design more luxurious',
  'make it look more high-end', 'give it a richer feel',
  'make it feel expensive', 'needs more wow', 'tbd', 'fix it',
  'as discussed', 'Make the page look more premium, please.',
  'the design', 'make it bolder',
  'أكثر فخامة', 'اجعله أفخم', 'اجعل التصميم أكثر فخامة',
  'أكثرُ فخـامةً', 'اجعلها اكثر اناقه', 'خليه أرقى',
  'redo it', 'try again', 'do better', 'tweak it', 'change it',
  'something different', 'make it beautiful',
  "I don't like it", 'عدله', 'غيره', 'ضبطه', 'سوه أحسن', 'مو عاجبني',
  'محتاج تعديل', 'حاول مرة ثانية', 'a7san'];
const TRUE = ['make the header blue', 'move the price above the button',
  'the second line of the headline', 'at the end', 'the whole page',
  'write "Open daily" under the map', '48px', 'remove the logo',
  'from 10px to 16px', 'the footer', 'fix the broken phone link',
  'bold', 'make it bold', '"Premium"', '"Better"', '«أفضل»', '"فخم"',
  "'Premium'", '‘Better’', '„أفضل“', 'make it "Premium"',
  // vague, yet for the one who receives it to ask about, not for code
  'make it more exciting',
  'change the logo', 'try the blue one', 'غير اللون', 'عدل السعر',
  'اجعل العنوان باللون الأزرق', 'احذف السطر الثاني', 'تحت الخريطة'];

test('a vague wish says nothing, however it is padded', () => {
  assert.deepEqual(VAGUE.filter((v) => !hollow(v)), []);
});

test('a true instruction never goes back', () => {
  assert.deepEqual(TRUE.filter((v) => hollow(v)), []);
});

const KEY = /["']?\b(where|wrong|becomes|how)["']?\s*:\s*/.source;
const POINT = new RegExp(`${KEY}(["'\`])((?:(?!\\2)[^\\\\\\n]|\\\\.)+)\\2`,
  'g');
// these tests hand in vague words on purpose
const PLANTS = /tools\/talk-vague\.test|wish|vague|hollow/i;

test('a place may be the whole piece by its bare name', () => {
  for (const v of ['the page', 'the post', 'the design', 'التصميم',
    'this page']) {
    assert.equal(hollowAt('where', v), false, v);
    for (const part of ['wrong', 'becomes', 'how']) {
      assert.equal(hollowAt(part, v), true, `${part}: ${v}`);
    }
  }
  for (const v of ['make it more luxurious', 'more luxurious', 'أكثر فخامة',
    'make the design more luxurious', 'it', 'tbd']) {
    assert.equal(hollowAt('where', v), true, v);
  }
});

test('no change point in the repository is refused as a wish', () => {
  const files = execFileSync('git', ['ls-files', '-z', 'packages', 'apps',
    'tools', 'org'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 })
    .split('\0').filter((f) => /\.(m?js|tsx?|jsonl?)$/.test(f)
      && !PLANTS.test(f));
  const bad = [];
  let n = 0;
  for (const f of files) {
    if (!fs.existsSync(path.join(ROOT, f))) continue;
    const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const m of text.matchAll(POINT)) {
      // a change point: what it becomes is written beside it
      const near = text.slice(Math.max(0, m.index - 600), m.index + 600);
      if (!/\bbecomes["']?\s*:/.test(near)) continue;
      // the empty stand-ins were never a point
      if (!said(m[3]) || !/[\p{L}\p{N}]/u.test(m[3])) continue;
      n += 1;
      if (hollowAt(m[1], m[3])) bad.push(`${f}: ${m[1]}: ${m[3]}`);
    }
  }
  console.log(`read ${n} change points`);
  assert.ok(n > 200, `only ${n} change points read`);
  assert.deepEqual(bad, []);
});

test('a change is refused when any of its points is only a wish', async () => {
  const { MarketingChange } = await import(
    '../packages/contract/src/index.ts');
  const good = { where: 'the header', wrong: 'the header text is small',
    becomes: 'the header text at 48px', how: 'set the header size to 48px',
    stays: 'the colour' };
  assert.equal(MarketingChange.safeParse(good).success, true);
  const page = { ...good, where: 'the page',
    becomes: 'background #FFFFFF' };
  assert.equal(MarketingChange.safeParse(page).success, true);
  for (const part of ['where', 'wrong', 'becomes', 'how']) {
    const got = MarketingChange.safeParse({ ...good,
      [part]: 'make the design more luxurious' });
    assert.equal(got.success, false, part);
    assert.deepEqual(got.error.issues.map((i) => i.path[0]), [part]);
  }
});
