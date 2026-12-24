// The design step of the social order (LEDGER 4vy, cap map group
// social-static): a post the writer asked to have designed reaches the
// social-templates families, the picture look, the overlay, the other
// sizes, the variant matrix, a character kept across a set, and the
// winners step; a family on the floor's hold is refused to a client.
// The order cases run under tsx in a child (the seams import TS).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const r = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/social-design-cases.mjs'], { cwd: root, encoding: 'utf8',
  maxBuffer: 1 << 26 });
const got = r.status === 0 ? JSON.parse(r.stdout.trim().split('\n')
  .at(-1)) : null;
const copy = { en: { headline: 'Fresh **karak** every ==morning==' },
  ar: { headline: 'كرك طازج كل صباح' } };

test('the order cases ran', () => { assert.equal(r.status, 0, r.stderr); });

test('the order reaches the families: a designed post is laid, in '
  + 'English and Arabic, with the look, sizes and variants', () => {
  const p = got.full.piece;
  assert.equal(p.design.family, 'poster');
  assert.ok(p.files.includes('p1.png') && p.files.includes('p1-ar.png'));
  assert.equal(p.design.look, 'halftone-generator');
  assert.equal(p.design.overlay, undefined); // no drawn mark (5bd)
  assert.deepEqual(p.design.sizes.map((s) => `${s.lang}${s.w}x${s.h}`),
    ['en1200x628', 'ar1200x628']);
  assert.equal(p.design.variants.length, 4);
  assert.ok(p.files.includes('p1-variants.json'));
  assert.equal(p.design.seed, 2);
  // the finished post is not the raw picture: the picture is kept apart
  assert.ok(got.full.files.includes('p1-art.png'));
});

test('variants carry trait labels a report can read back', () => {
  const v = got.full.piece.design.variants;
  assert.deepEqual(Object.keys(v[0]).sort(), ['cta', 'family', 'file',
    'hook', 'id', 'picture']);
  assert.equal(new Set(v.map((x) => x.id)).size, 4);
});

test('planted: a held family is refused to a client; the post stays a '
  + 'plain picture and says why, after two tries with the writer', () => {
  assert.equal(got.held.repairs, 2);
  assert.deepEqual(got.held.piece.files, ['p1.png']);
  assert.match(got.held.piece.design.skipped[0], /held/);
});

test('a post with no design is exactly what it was', () => {
  assert.deepEqual(got.plain.files, ['p1.png']);
  assert.equal(got.plain.design, undefined);
});

test('planted: a headline that spills goes back to the writer before '
  + 'any picture is made', () => {
  assert.equal(got.spill.repairs, 1);
  assert.match(got.spill.why[0], /^design: copy\.en\.headline is 80/);
  assert.equal(got.spill.design, 'poster');
});

test('the trend layouts are laid: a caption and a reaction grid, in '
  + 'English and Arabic', () => {
  assert.deepEqual(got.trend.designs, ['caption', 'grid']);
  got.trend.files.forEach((f, i) => assert.deepEqual(f.slice(0, 2),
    [`p${i + 1}.png`, `p${i + 1}-ar.png`]));
});

test('people: one character across the set, one make and one edit '
  + 'from the first frame', () => {
  assert.deepEqual(got.people.calls, { make: 1, edit: 1, refs: [1] });
  assert.equal(new Set(got.people.pieces).size, 1);
  assert.match(got.people.pieces[0], /^char-/);
});

test('winners: the earlier posts seed the writer and are filed', () => {
  assert.equal(got.winners.arg.length, 2);
  assert.match(got.winners.arg[0], /^Seed 1: keep/);
  assert.equal(got.winners.file, true);
});

test('the spec: a good design passes, each fault is named', () => {
  const u = got.unit;
  assert.deepEqual(u.good, []);
  assert.equal(u.bad.length, 4);
  assert.ok(u.bad.some((x) => /overlay: the x is drawn by code/.test(x)));
  assert.match(u.held[0], /held/);
  assert.match(u.trend.join(), /trend post is its own layout/);
  assert.doesNotMatch(u.many.join(), /variants; at most/);
  assert.match(u.dress.join(), /dress is one of/);
});

test('a trend post never names a real person; a place in allowNames '
  + 'is let through', () => {
  assert.match(got.unit.person.join(), /real person/);
  assert.deepEqual(got.unit.place, []);
});

test('every word of a design is read by the owner terms gate', () => {
  const t = got.unit.texts;
  assert.ok(t.includes('Order today') && t.includes('H') && t.includes('C'));
  assert.ok(t.includes('كرك طازج كل صباح'));
});

test('a line given in both languages is drawn in English and gated in '
  + 'both', () => {
  assert.deepEqual(got.unit.norm.loop, { line: 'Order',
    accentWords: ['Order'] });
  assert.deepEqual(got.unit.norm.variants, { hooks: ['h', 'g'],
    ctas: ['c'] });
  for (const t of ['Order', 'اطلب', 'h', 'ه']) {
    assert.ok(got.unit.bothTexts.includes(t), t);
  }
});

test('winners: traits only, a thin ad is held, empty is null', () => {
  assert.equal(got.unit.none, null);
  assert.equal(got.unit.thin.held, 1);
  assert.equal(got.unit.thin.leaked, false);
  assert.ok(got.unit.thin.lines > 0);
});

test('a brand is made for a business with no kit, the same each time',
  () => {
    const [a, b] = got.unit.brand;
    assert.deepEqual(a, b);
    assert.match(a.colours.accent, /^#[0-9a-f]{6}$/);
  });
