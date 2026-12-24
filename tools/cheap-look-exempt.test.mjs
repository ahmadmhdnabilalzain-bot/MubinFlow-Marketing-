// The loosened lines of list 097266228: what a line says is free is not
// stopped by its [code] check.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { page } from './lib/cheap-look/fixtures-page.mjs';
import { launchLook, lookFaults } from './lib/cheap-look/page.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'free-'));
let browser;
before(async () => { browser = await launchLook(); });
after(async () => {
  await browser.close();
  fs.rmSync(dir, { recursive: true, force: true });
});
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const AR = 'نرمم أفنية البيوت القديمة';
const CARD = '.g{display:flex;gap:16px;margin:40px;padding:0}.c{flex:1;'
  + 'padding:24px;background:#fff8;border-radius:12px;height:140px;'
  + 'list-style:none}';
const PANE = '.f{backdrop-filter:blur(8px);width:300px;height:100px;'
  + 'margin:20px}body{background-image:linear-gradient(#f4f1ea,#3a5a48)}';

const FREE = {
  C6: page('<h1>Stone</h1><p style="font-size:13px">Scroll</p>'),
  C10: page(`<ol class="g">${many(3, () => '<li class="c">A step</li>')}</ol>`,
    CARD),
  C23: page('<h1 style="font-size:120px;width:200px">Stone by hand</h1>'),
  C28: page('<h1 style="font-size:120px;width:600px">Stone made<br>new</h1>'),
  C30: page('<h1 style="font-size:120px;-webkit-text-stroke:2px #14211c">'
    + 'M</h1>'),
  C38: page(many(3, () => '<div class="f">Pane</div>'), PANE),
  C73: page('<div class="o">x</div>', '.o{width:100px;animation:float 3.5s '
    + 'infinite}@keyframes float{50%{transform:translateY(8px) rotate(2deg);'
    + 'rotate:4deg}}'),
  C84: page(`<div role="group">${many(7, () => '<span class="p">Villa</span>')
  }</div>`, '.p{display:inline-block;border:1px solid #777;border-radius:99px;'
    + 'padding:2px 12px;margin:4px;height:24px}'),
  C92: page('<h2 style="font-size:96px">Build. Keep. Mend.</h2>'),
  C103: page(`<h1 style="line-height:1.45">${AR}</h1>`, '',
    'lang="ar" dir="rtl"'),
  C127: page('<h1>Stone courtyards</h1><div style="opacity:0"><p style="margin'
    + '-top:-90px">A hidden layer that sits on the headline</p></div>'),
};

for (const [id, html] of Object.entries(FREE)) {
  test(`${id}: what the line calls free is not stopped`, async () => {
    const file = path.join(dir, `${id}.html`);
    fs.writeFileSync(file, html);
    const found = await lookFaults(file, { browser, widths: [1440] });
    assert.deepEqual(found.filter((x) => x.includes(` ${id} at `)), []);
  });
}

test('C103: a marked Arabic headline under 1.75 is stopped', async () => {
  const file = path.join(dir, 'marks.html');
  fs.writeFileSync(file, page('<h1 style="line-height:1.7">نَرْمِمُ '
    + 'البُيُوتَ</h1>', '', 'lang="ar" dir="rtl"'));
  const found = await lookFaults(file, { browser, widths: [1440] });
  assert.ok(found.some((x) => x.includes(' C103 at ')), found.join('\n'));
});
