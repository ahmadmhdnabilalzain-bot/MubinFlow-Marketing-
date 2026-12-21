// Review round 2 (w-review web): a link inside a tear ticket or a peel
// sticker still gets its click, and a real drag still tears and peels.
// Real Chromium; the effect code is bundled from the package.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const req = createRequire(path.join(root, 'packages/site-runtime/'
  + 'package.json'));
const { build } = req('esbuild');
const { chromium } = req('playwright');
const pw = '/opt/pw-browsers/chromium';
const exe = fs.existsSync(pw) ? { executablePath: pw } : {};
const SRC = `${root}/packages/site-runtime/src`;
const code = (await build({ stdin: { loader: 'ts', resolveDir: root,
  contents: `import {detectEnv} from "${SRC}/capabilities";
import {mountTear} from "${SRC}/fx/paper-fx/tear";
import {mountPeel} from "${SRC}/fx/paper-fx/peel";
(window as any).mount = (id: string, kind: string) => {
  const el = document.getElementById(id)!; const env = detectEnv();
  return (window as any).h = kind === 'tear'
    ? mountTear(el, env, { container: el.parentElement! })
    : mountPeel(el, env); };` }, bundle: true, write: false,
format: 'iife' })).outputFiles[0].text;
const card = (id, link) => `<div style="padding:40px"><div id="${id}" `
  + 'style="width:300px;height:120px;background:#ccc"><a id="'
  + `${link}" href="#${link}" style="display:inline-block;padding:20px `
  + '60px">Book</a></div></div>';

async function open(kind) {
  const b = await chromium.launch({ ...exe, args: ['--no-sandbox'] });
  const p = await b.newPage();
  await p.setContent(card('c', 'link'));
  await p.addScriptTag({ content: code });
  await p.evaluate((k) => window.mount('c', k), kind);
  return { b, p };
}

for (const kind of ['tear', 'peel']) {
  test(`a link inside a ${kind} card is clicked, not the card`,
    async () => {
      const { b, p } = await open(kind);
      try {
        await p.locator('#link').click();
        assert.equal(await p.evaluate(() => location.hash), '#link');
      } finally { await b.close(); }
    });
}

test('a real drag still tears the ticket and peels the sticker',
  async () => {
    for (const kind of ['tear', 'peel']) {
      const { b, p } = await open(kind);
      try {
        const box = await p.locator('#c').boundingBox();
        await p.mouse.move(box.x + 10, box.y + 10);
        await p.mouse.down();
        await p.mouse.move(box.x + 110, box.y + 100, { steps: 8 });
        await p.mouse.move(box.x + 120, box.y + 118, { steps: 4 });
        const mid = await p.evaluate(() => window.h.fold?.()
          ?? window.h.progress());
        await p.mouse.up();
        assert.ok(mid > 0, `${kind} moved while dragged`);
      } finally { await b.close(); }
    }
  });
