// A delivered piece on file with no day is still filed, so its order can
// be handed over.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import './lib/ts-load.mjs';
import { addDelivered, socialPrint } from './lib/client-memory-hooks.mjs';

test('a piece with no day is filed as undated', () => {
  const print = socialPrint('o1', { platform: 'instagram', kind: 'post',
    caption: { en: 'Fresh bread today. Come early.' }, picture: 'loaves' },
  'p1');
  assert.equal(print.date, 'undated');
  const got = addDelivered({ pieces: [] }, [{ ...print, pictures: [] }]);
  assert.deepEqual(got.filed, ['o1/p1']);
});
