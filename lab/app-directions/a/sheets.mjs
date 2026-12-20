// node sheets.mjs   (run after shoot.mjs)
// Writes shots/states/<screen>-<lang>.png (every state at 390 px) and
// shots/sheet-home-chat.png (our own home and chat, same size, side by side).
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
let pw;
try { pw = await import('playwright'); } catch {
  const g = execSync('npm root -g').toString().trim();
  pw = await import(`${g}/playwright/index.mjs`);
}
const { chromium } = pw.default ?? pw;
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'shots');
fs.mkdirSync(path.join(out, 'states'), { recursive: true });
const SCREENS = ['signin', 'home', 'messages', 'concepts', 'payment',
  'progress', 'approvals', 'job', 'delivery', 'support'];
const browser = await chromium.launch();
const only = process.argv.includes('--sheet-only');
for (const lang of only ? [] : ['en', 'ar']) {
  for (const s of SCREENS) {
    const page = await browser.newPage({
      viewport: { width: 1500, height: 2400 } });
    await page.goto(`file://${here}/states.html?lang=${lang}` +
      `&theme=dark&screen=${s}`);
    await page.waitForTimeout(6000);
    await page.screenshot({ path: path.join(out, 'states',
      `${s === 'messages' ? 'chat' : s}-${lang}.png`), fullPage: true });
    await page.close();
  }
}
const imgs = ['home', 'chat'].flatMap((n) => ['phone', 'desktop'].flatMap(
  (d) => ['en', 'ar'].map((l) => ({ n, d, l,
    src: `${out}/${n}-${d}-${l}.png` }))));
const html = `<body style="margin:0;background:#0a0a0b;color:#aaa;
  font:14px system-ui"><div style="padding:24px;display:grid;gap:24px">
  ${['phone', 'desktop'].map((d) => `<div><p>${d}</p>
  <div style="display:grid;grid-template-columns:repeat(${d === 'phone' ? 4 : 2},${d === 'phone' ?
  195 : 700}px);gap:16px">${imgs.filter((i) => i.d === d).map((i) =>
  `<figure style="margin:0"><img style="width:100%;display:block;
  border-radius:12px" src="file://${i.src}"><figcaption>${i.n} ${i.l}
  </figcaption></figure>`).join('')}</div></div>`).join('')}</div></body>`;
const tmp = path.join(here, '.sheet.html');
fs.writeFileSync(tmp, html);
const page = await browser.newPage({ viewport: { width: 1600, height: 900 },
  deviceScaleFactor: 1 });
await page.goto(`file://${tmp}`);
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(out, 'sheet-home-chat.png'),
  fullPage: true });
fs.unlinkSync(tmp);
await browser.close();
