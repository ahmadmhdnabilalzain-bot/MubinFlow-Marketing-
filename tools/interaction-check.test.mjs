// The browser check of the interaction plan, proved on a real page in a
// real browser with planted faults (LEDGER 4kg, 4lc).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { interactionFaults } from './lib/interaction-check.mjs';

const PAGE = (on) => `<!doctype html><html lang="en" dir="ltr"><head>
<title>Scene</title><style>body{margin:0;height:2000px;background:#fff}
#s{display:block;position:sticky;top:0;border:0;width:100vw;height:80vh;
padding:0;background:#123}canvas{width:100%;height:100%}</style></head><body>
<button id="s" aria-label="open the folio"><canvas width="200" height="120">
</canvas></button><script>
const c = document.querySelector('canvas').getContext('2d');
let open = false, x = 10, sc = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const draw = () => { c.fillStyle = open ? '#f7c948' : '#123';
  c.fillRect(0, 0, 200, 120); c.fillStyle = '#fff';
  c.fillRect(x, 10 + sc, 30, 30); };
${on}
draw();
</script></body></html>`;

const GOOD = `
const s = document.querySelector('#s');
if (!still) {
  s.addEventListener('pointermove', (e) => { x = 20 + e.offsetX / 8; draw(); });
}
s.addEventListener('click', () => { open = true; draw(); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { open = false; draw(); } });
addEventListener('scroll', () => { sc = Math.min(60, scrollY / 8); draw(); });`;

const ROWS = [['p', 'pointer', 'change'], ['o', 'press', 'change'],
  ['b', 'back', 'change'], ['s', 'scroll', 'change'], ['k', 'key', 'change'],
  ['m', 'phone', 'change'], ['r', 'reduced', 'still']];
const PLAN = { plan: { weightKb: 900 }, needsModule: [], behaviours: ROWS
  .map(([id, trigger, expect]) => ({ id, trigger, target: '#s', expect })) };

function built(t, script) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ix-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, PAGE(script));
  return file;
}

test('a page that does every planned behaviour passes', async (t) => {
  assert.deepEqual(await interactionFaults(built(t, GOOD), PLAN), []);
});

test('planted: nothing answers at all', async (t) => {
  const got = (await interactionFaults(built(t, ''), PLAN)).join('\n');
  for (const words of ['no answer to the pointer', 'a press that does nothing',
    'the press before "back" does nothing', 'no answer to the scroll',
    'Enter does nothing', 'a phone tap does nothing']) {
    assert.ok(got.includes(words), words);
  }
});

test('planted: no way back, motion under reduced motion, a part nobody has',
  async (t) => {
    const trap = GOOD.replace("if (e.key === 'Escape')", 'if (false)')
      + `\nlet i = 0; setInterval(() => { x = 20 + (i += 40) % 150;
      draw(); }, 130);`;
    const got = (await interactionFaults(built(t, trap), { ...PLAN,
      needsModule: [{ what: 'a folding paper' }] })).join('\n');
    assert.match(got, /no way back/);
    assert.match(got, /moves under reduced motion/);
    assert.match(got, /no ready part does "a folding paper"/);
  });

test('a target that never stops moving is judged, not a crash',
  async (t) => {
    const drift = GOOD + `\nlet n = 0; setInterval(() => {
      document.querySelector('#s').style.marginTop = (n ^= 6) + 'px'; }, 50);`;
    const got = await interactionFaults(built(t, drift), { ...PLAN,
      behaviours: [PLAN.behaviours[1]] });
    assert.deepEqual(got, []);
  });

test('planted: a target that is not there, and a page too heavy',
  async (t) => {
    const got = await interactionFaults(built(t, GOOD), {
      plan: { weightKb: 0.1 }, needsModule: [], behaviours: [
        { id: 'x', trigger: 'press', target: '#none', expect: 'change' }] });
    assert.match(got.join('\n'), /#none is not on the page/);
    assert.match(got.join('\n'), /the plan allows/);
  });

test('planted: a hover alone is no press, no Enter, no way back', async (t) => {
  const only = GOOD.split("s.addEventListener('click'")[0];
  const got = (await interactionFaults(built(t, only), PLAN)).join('\n');
  assert.match(got, /a press that does nothing/);
  assert.match(got, /the press before "back" does nothing/);
  assert.match(got, /Enter does nothing/);
});
