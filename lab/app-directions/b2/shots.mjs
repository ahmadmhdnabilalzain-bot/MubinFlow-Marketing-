// node shots.mjs [screen ...] -> shots/<screen>-<device>-<lang>.jpg
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const S = {
  signin: '#/signin', 'signin-code': '?step=code#/signin', home: '#/home',
  chat: '#/chat', concepts: '?c=3#/concepts', 'concepts-pick':
  '?c=3&pick=1#/concepts', payment: '#/payment', progress: '#/progress',
  approval: '#/approval', delivery: '#/delivery', support: '#/support',
  'home-loading': '?state=loading#/home', 'home-empty': '?state=empty#/home',
  'home-error': '?state=error#/home', 'home-offline': '?state=offline#/home',
  'chat-loading': '?state=loading#/chat', 'chat-empty': '?state=empty#/chat',
  'chat-error': '?state=error#/chat', 'chat-offline': '?state=offline#/chat',
  'progress-loading': '?state=loading#/progress',
  'progress-empty': '?state=empty#/progress',
  'progress-offline': '?state=offline#/progress',
  'payment-success': '?state=success#/payment',
  'payment-error': '?state=error#/payment',
  'approval-sent': '?demo=sent#/approval',
};
const D = { phone: { viewport: { width: 390, height: 844 }, isMobile: true,
  hasTouch: true }, desktop: { viewport: { width: 1440, height: 900 } } };
const names = process.argv.slice(2).length ? process.argv.slice(2)
  : Object.keys(S);
const b = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [dev, o] of Object.entries(D)) {
  const ctx = await b.newContext({ ...o, deviceScaleFactor: 2 });
  for (const n of names) for (const lang of ['en', 'ar']) {
    const p = await ctx.newPage();
    const [q, h] = S[n].split('#');
    const url = 'file://' + path.join(here, 'index.html') + (q || '?')
      + (q ? '&' : '') + 'quality=fixed&lang=' + lang + '#' + h;
    await p.goto(url);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1600);
    await p.screenshot({ path: path.join(here, 'shots',
      `${n}-${dev}-${lang}.jpg`), type: 'jpeg', quality: 92 });
    await p.close();
  }
  await ctx.close();
}
await b.close();
