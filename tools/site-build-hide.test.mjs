// A seat's CSS that hides words is refused by name (22 December: a home
// page was lost because the seat was never told which rule was wrong).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hiddenWords } from './lib/site-build/css-hide.mjs';
import { seatDesign } from './lib/site-build/seat-run.mjs';

test('the rule that hides words is named', () => {
  for (const [css, name] of [
    ['.x-a{color:red}.x-b{display:none}', /x-b\{display:none\}/],
    ['@media (min-width:9px){.x-c{opacity:0}}', /\.x-c\{opacity:0\}/],
    ['.x-d{color:transparent;margin:0}', /\.x-d\{color:transparent\}/],
    ['@keyframes a{from{opacity:1}to{opacity:0}}', /to\{opacity:0\}/],
  ]) assert.match(hiddenWords(css).join(), name);
});

test('an entrance, an ornament and a hairline hide nothing', () => {
  for (const css of ['@keyframes a{from{opacity:0}to{opacity:1}}',
    '.x-a::before{display:none}', '.x-a{border-color:transparent}',
    '.x-a{opacity:0.6}', '.x-a{background-color:transparent}']) {
    assert.deepEqual(hiddenWords(css), []);
  }
});

const cache = () => { const notes = {};
  return { notes, read: () => ({}), write() {}, drop() {},
    note: (k, v) => { notes[k] = v; } }; };

test('a refused seat sees its own answer and has two repairs; what stays '
  + 'refused is kept to read', async () => {
  const tasks = [];
  const run = (right, store) => seatDesign({ unit: 'page-home', task: 'T',
    check: (j) => (j.ok ? [] : ['css: it may not hide words: .x{}']) },
  { cache: store, ask: async ({ task }) => { tasks.push(task);
    return { content: JSON.stringify({ ok: tasks.length === right,
      n: tasks.length }) }; } });
  const good = await run(3, cache());
  assert.deepEqual(good.faults, []);
  assert.match(tasks[1], /hide words: \.x\{\}[\s\S]*Your answer was:\n\{/);
  tasks.length = 0;
  const store = cache();
  const bad = await run(9, store);
  assert.equal(bad.faults.length, 1);
  assert.equal(store.notes['refused-page-home'].length, 3);
});
