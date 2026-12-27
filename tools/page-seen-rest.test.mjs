// A page still moving when it is opened (work that keeps arriving for a
// moment) is pictured once it has come to rest, the same on both takes. One
// that never rests is "cannot say", never a guess.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seenOf } from './lib/page-seen.mjs';
import { build } from './lib/page-seen-testkit.mjs';

// a worker keeps its own time, as a slow machine does: it writes a new
// number every 60 ms until `until` ms are over
const moving = (until) => build({ 'about.html': null, 'ar/index.html': null,
  'index.html': '<!doctype html><meta charset="utf-8"><p id="n">0</p>'
    + '<script src="app.js"></script>',
  'app.js': 'new Worker("work.js").onmessage = (e) => {'
    + 'document.getElementById("n").textContent = e.data; };',
  'work.js': `const from = Date.now(); const t = setInterval(() => {`
    + ` const ms = Date.now() - from; if (ms > ${until}) { clearInterval(t);`
    + ` postMessage("done"); } else postMessage(String(ms)); }, 60);` });

test('a page that moves for a moment is pictured at rest', async () => {
  const got = await seenOf(moving(2500));
  assert.ok(got.mark, got.cannot);
});

test('a page that never comes to rest is cannot say', async () => {
  const got = await seenOf(moving(1e9));
  assert.match(got.cannot, /does not come to rest|differ/);
});

// steady painting must not blunt the eye: one line, one pixel over
test('a hair line moved by one pixel is still seen', async () => {
  const line = (x) => build({ 'about.html': null, 'ar/index.html': null,
    'index.html': '<!doctype html><meta charset="utf-8"><div style="'
      + `position:absolute;left:${x}px;top:40px;width:1px;height:200px;`
      + 'background:#000"></div>' });
  const [a, b] = [await seenOf(line(7)), await seenOf(line(8))];
  assert.ok(a.mark, a.cannot);
  assert.notEqual(a.mark, b.mark);
});
