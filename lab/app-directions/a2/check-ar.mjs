// node check-ar.mjs [port]: lists Latin text on every Arabic screen.
import { execSync } from 'node:child_process';
let pw;
try { pw = await import('playwright'); } catch {
  const g = execSync("npm root -g").toString().trim();
  pw = await import(`${g}/playwright/index.mjs`);
}
const { chromium } = pw.default ?? pw;
const port = process.argv[2] || 8099;
const b = await chromium.launch();
const p = await b.newPage();
let bad = 0;
for (const r of ['signin', 'home', 'chat', 'concepts', 'payment',
  'progress', 'approvals', 'delivery', 'support']) {
  await p.goto(`http://localhost:${port}/index.html?lang=ar#/${r}`);
  await p.waitForTimeout(500);
  const t = await p.evaluate(() => [...document.querySelectorAll('body *')]
    .filter((e) => !e.children.length && !e.closest('[lang=en]'))
    .map((e) => e.textContent.trim()).filter((x) => /[A-Za-z]/.test(x)));
  if (t.length) { bad++; console.log(r, JSON.stringify(t)); }
}
await b.close();
console.log(bad ? 'LATIN FOUND' : 'ok: no Latin on Arabic screens');
