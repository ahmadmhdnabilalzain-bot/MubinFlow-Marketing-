import test from 'node:test';
import assert from 'node:assert/strict';
import { check, checkAlt, LIMITS } from './caption-check.mjs';

test('short Instagram caption passes with no flags', () => {
  const r = check({ platform: 'instagram', text: 'Fresh bread at 6am.' });
  assert.equal(r.length, 19);
  assert.deepEqual(r.flags, []);
  assert.equal(r.hashtags, 0);
});

test('edge: cut falls inside a word on LinkedIn', () => {
  const text = 'a'.repeat(209) + 'bc ' + 'x'.repeat(50);
  const r = check({ platform: 'linkedin', text });
  assert.equal(r.visible.length, LIMITS.linkedin.cut);
  assert.ok(r.flags.includes('cut-mid-word'));
});

test('X over 280 characters is flagged', () => {
  const r = check({ platform: 'x', text: 'y'.repeat(281) });
  assert.ok(r.flags.includes('over-limit'));
});

test('edge: Arabic block with a Latin word is flagged, split blocks are not',
  () => {
    const mixed = check({ platform: 'instagram',
      text: 'عرض خاص على Croissant اليوم' });
    assert.ok(mixed.flags.includes('mixed-script-block'));
    const split = check({ platform: 'instagram',
      text: 'عرض خاص اليوم\n\nToday only' });
    assert.equal(split.mixedBlocks, 0);
  });

test('six hashtags and a leading emoji are flagged; unknown throws', () => {
  const r = check({ platform: 'tiktok',
    text: '🔥 Hot #a #b #c #d #e #f' });
  assert.ok(r.flags.includes('too-many-hashtags'));
  assert.ok(r.flags.includes('emoji-in-first-3-words'));
  assert.throws(() => check({ platform: 'myspace', text: 'x' }));
});

test('alt text: good passes; empty, long and "Image of" are flagged', () => {
  assert.deepEqual(checkAlt('A baker lifts a tray of loaves').flags, []);
  assert.deepEqual(checkAlt('  ').flags, ['empty']);
  assert.ok(checkAlt('Image of a tray').flags.includes('starts-with-image-of'));
  assert.ok(checkAlt('w '.repeat(70)).flags.includes('over-125'));
});
