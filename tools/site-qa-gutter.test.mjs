// On a wide screen no words and no rule stand at the edge of the window:
// every client's page keeps the margin of its own grid.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readEdges } from './lib/site-qa-read.mjs';
import { gutterFaults } from './lib/site-qa.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');

const page = (body) => `<!doctype html><body style="margin:0">${body}`;
const GRID = '<div class="wrap" '
  + 'style="width:min(100% - 2.5rem,76rem);margin:auto">'
  + '<h1>Heading</h1><hr></div>';
const AWAY = '<a style="position:absolute;top:-99px;left:16px">Skip</a>';

async function faultsOf(body, width) {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const p = await browser.newPage({ viewport: { width, height: 900 } });
    await p.setContent(page(body));
    return gutterFaults(await p.evaluate(readEdges), width);
  } finally { await browser.close(); }
}

test('the grid’s own margin passes, a skip link off screen too', async () => {
  assert.deepEqual(await faultsOf(GRID + AWAY, 1440), []);
  // and while a keyboard holds it on the page
  assert.deepEqual(await faultsOf(`${GRID}<a class="skip" style="position:`
    + 'absolute;top:16px;left:32px">Skip</a>', 1440), []);
});

test('beside a grid, a heading at 20 px and a rule from 0 are refused',
  async () => {
    const faults = await faultsOf('<div class="wrap" style="width:76rem;'
      + 'margin:auto"><p>w</p></div>'
      + '<h2 style="margin-left:20px">Heading</h2><hr style="margin:0">',
    1440);
    assert.equal(faults.length, 2);
    assert.match(faults[0], /20 px from the edge/);
  });

test('a phone keeps its narrow margin', async () => {
  assert.deepEqual(await faultsOf('<p style="margin:0 20px">w</p>', 390),
    []);
});
