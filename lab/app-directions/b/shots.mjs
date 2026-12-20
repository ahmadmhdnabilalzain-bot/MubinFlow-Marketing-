// Usage: node shots.mjs [screen ...]  (needs playwright)
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const screens = {
  signin: 'index.html?',
  home: 'home.html?',
  concepts: 'concepts.html?c=3&',
  job: 'job.html?',
  messages: 'messages.html?',
  'signin-code': 'index.html?step=code&',
  'concepts-pick': 'concepts.html?c=3&pick=1&',
  'concepts-won': 'concepts.html?c=3&pick=done&',
  'job-sent': 'job.html?demo=sent&',
  chat: 'chat.html?',
  payment: 'payment.html?',
  progress: 'progress.html?',
  approval: 'approval.html?',
  delivery: 'delivery.html?',
  support: 'support.html?',
  states: 'states.html?',
  'chat-loading': 'chat.html?state=loading&',
  'chat-error': 'chat.html?state=error&',
  'chat-offline': 'chat.html?state=offline&',
  'chat-empty': 'chat.html?state=empty&',
  'payment-error': 'payment.html?state=error&',
  'payment-success': 'payment.html?state=success&',
  'approval-one': 'approval.html?demo=one&',
  'delivery-busy': 'delivery.html?demo=busy&',
  'home-dark': 'home.html?theme=dark&',
  'chat-dark': 'chat.html?theme=dark&',
  'concepts-dark': 'concepts.html?theme=dark&c=3&',
};
const devices = {
  phone: { viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 } },
};
const want = process.argv.slice(2);
const names = want.length ? want : Object.keys(screens);
const b = await chromium.launch();
for (const [dev, opt] of Object.entries(devices)) {
  const ctx = await b.newContext({ ...opt, deviceScaleFactor: 2 });
  for (const name of names) {
    for (const lang of ['en', 'ar']) {
      const page = await ctx.newPage();
      const url = 'file://' + path.join(here, screens[name]) + 'lang=' + lang;
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1800);
      await page.screenshot({
        path: path.join(here, 'shots', `${name}-${dev}-${lang}.png`),
      });
      await page.close();
    }
  }
  await ctx.close();
}
await b.close();
