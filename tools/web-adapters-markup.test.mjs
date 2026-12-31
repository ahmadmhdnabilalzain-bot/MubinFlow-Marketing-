// The markup and bake blocks on a page (R2B, LEDGER 4vy): each block is
// placed from data-mf-block and data-mf-props, filled with the client's
// own words from its fallback, refused in words when it has none, when a
// prop is wrong, when a file is not the order's, or when the owner's UI
// bans forbid it; and the page mounts in a real Chromium.
import test, { keep, launch } from './lib/web-browser-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { assemble, summaryOf } from './lib/web-assemble.mjs';
import { fillFaults } from './lib/web-fill.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wam-'));
const mount = (id, props, inner) => `<div data-mf-block="${id}"${props
  ? ` data-mf-props='${JSON.stringify(props)}'` : ''}>${inner}</div>`;
const OK = {
  'ui-micro-switch': '<label><input type="checkbox"> Email me</label>',
  'ui-micro-checkbox': '<label><input type="checkbox"> I accept</label>',
  'ui-micro-range': '<label>Bags <input type="range" value="5"></label>',
  'ui-micro-stepper': '<label>Seats <input type="number" value="2"></label>',
  'ui-micro-input': '<label>Mobile</label><input type="tel">',
  'ui-micro-selector': '<label>Roast</label><select><option>Light</option>'
    + '<option>Dark</option></select>',
  'ui-micro-tooltip': '<button>Why</button><span>Rest days</span>',
  'ui-micro-pagination': '<nav><a>1</a><a>2</a></nav>',
  'ui-micro-breadcrumb': '<ol><li><a href="/">Home</a></li><li>Beans</li></ol>',
  'ui-micro-accordion': '<details><summary>Q</summary>A</details>',
  'ui-micro-modal': '<button>Open</button><h2>T</h2><p>Body</p>',
};










test('the maker is told what to write under each markup block', () => {
  const s = summaryOf();
  for (const id of [...Object.keys(OK), 'text-preset', 'ui-motion-piece',
    'layer-stack', 'stylise-picture']) {
    assert.match(s, new RegExp(`- ${id}: .*FALLBACK:`), id);
  }
});

test('the fallback reader runs on the page and at build the same way',
  async () => {
    assert.deepEqual(await fillFaults('ui-micro-switch', '<p>x</p>', {}, {},
      []), []);
    assert.match((await fillFaults('ui-micro-switch', '', {}, {}, []))[0],
      /label text/);
  });


test('a Q and A of the accordion block is told as FAQPage by the layer',
  async () => {
    const { specFromPage } = await import('./lib/site-layer-spec.mjs');
    const html = '<html lang="en"><head><title>T</title></head><body><main>'
      + `${OK['ui-micro-accordion']}</main></body></html>`;
    const { spec } = specFromPage({ client: 'x' }, html,
      { origin: 'https://x.example' });
    assert.deepEqual(spec.pages[0].faq, [['Q', 'A']]);
  });

const chromeOf = async () => {
  const { findChromium } = await import(
    '../packages/site-look/src/chromium.ts');
  try { return await findChromium(); } catch { return null; }
};

