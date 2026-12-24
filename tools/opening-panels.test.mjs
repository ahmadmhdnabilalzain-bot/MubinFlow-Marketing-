// 5cb: each panel of an entered opening leads to that thing's own full
// page, on the same picture. Our three products, and a client whose
// opening leads to services.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openingPanelFaults } from './lib/opening-panels.mjs';
import { hookFaults, hookNote } from './lib/interaction-media.mjs';

const OURS = ['insurance-brokers', 'marketing', 'projects'];
const SERVICES = ['deep-cleaning', 'move-in', 'upkeep'];

const page = (name) => `<img src="../media/${name}.webp" alt="">`
  + `<h1>${name}</h1><h2>What it does</h2><a href="index.html">Back</a>`;

function site(names, change = {}) {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'op-')), 'en');
  fs.mkdirSync(dir);
  const panels = names.map((n) => `<a data-mf-panel href="${n}.html">`
    + `<img src="../media/${n}.webp" alt="${n}"></a>`).join('');
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, `<div data-mf-opening>${panels}</div>`);
  for (const n of names) {
    const html = n in change ? change[n] : page(n);
    if (html !== null) fs.writeFileSync(path.join(dir, `${n}.html`), html);
  }
  return file;
}

for (const [who, names] of [['our three products', OURS],
  ['a client of services, not apps', SERVICES]]) {
  test(`${who}: every panel reaches its own page`, () => {
    assert.deepEqual(openingPanelFaults(site(names)), []);
    assert.deepEqual(hookFaults(site(names), { needsModule: ['m'] }), []);
  });
}

test('planted: a panel with no built page is refused', () => {
  const file = site(OURS, { projects: null });
  assert.match(openingPanelFaults(file).join(), /projects.html.*not built/);
  assert.match(hookFaults(file, { needsModule: ['m'] }).join(), /5cb/);
});

test('planted: another first picture is refused', () => {
  const file = site(OURS, { marketing: page('projects') });
  assert.match(openingPanelFaults(file).join(), /does not open on/);
});

test('planted: a bare page, or one with no way back, is refused', () => {
  const file = site(OURS, {
    projects: '<img src="../media/projects.webp"><h1>Projects</h1>' });
  const out = openingPanelFaults(file).join();
  assert.match(out, /no heading and sections/);
  assert.match(out, /no way back/);
});

test('planted: an anchor is not a page of its own', () => {
  const file = site(OURS);
  fs.writeFileSync(file, '<div data-mf-opening><a data-mf-panel '
    + 'href="#projects"><img src="a.webp"></a></div>');
  assert.match(openingPanelFaults(file).join(), /leads to no page/);
});

test('the builder is told how a panel is written', () => {
  assert.match(hookNote({ needsModule: ['m'] }), /data-mf-panel/);
});

test('as the builder writes pages: root links, logo first, resized copies',
  () => {
    const file = site(['projects']);
    const root = path.dirname(path.dirname(file));
    fs.writeFileSync(file, '<div data-mf-opening><a data-mf-panel '
      + 'href="/en/projects.html"><img src="/img/projects.810c20fa-480.webp">'
      + '</a></div>');
    fs.writeFileSync(path.join(root, 'en', 'projects.html'),
      '<header><img src="/assets/wordmark.svg"><a href="/en/">Home</a>'
      + '</header><main><img src="/assets/projects.png"><h1>Projects</h1>'
      + '<h2>What it does</h2></main>');
    assert.deepEqual(openingPanelFaults(file), []);
  });
