// The web app imports this module: the bundler reads
// `new URL('<folder>', import.meta.url)` as a file to bundle and the app
// then fails to compile, so the root is found with node:path.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

test('the web app can bundle the motion notes', () => {
  const code = fs.readFileSync(new URL('./lib/motion-notes.mjs',
    import.meta.url), 'utf8');
  assert.doesNotMatch(code, /new URL\('[^']*\/', import\.meta\.url\)/);
});
